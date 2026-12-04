---
title: "EvoInfer: Agentic Self-Evolution of LLM Inference Systems"
date: 2026-11-27 00:00:00 +0800
slug: evoinfer
categories: [Publications]
tags: [LLM Inference, Coding Agents, Performance Engineering]
math: true
authors: [yangbo_wei, shaoqiang_lu, qifan_wang, zhen_huang, zhenyu_su, qiyan_fang, yunfan_zhang, chen_wu, lei_he]
author_names:
  yangbo_wei: Yangbo Wei
description: >-
  EvoInfer lets coding agents evolve an LLM inference engine, and their own knowledge, under a fitness they cannot game, reaching 1.73–1.85× the end-to-end throughput of vLLM on a hybrid MoE model after about 20 agent-hours on one GPU.
teaser:
  path: /assets/publications/evoinfer/img/overview.png
  alt: EvoInfer overview showing three levels of evolution, the engine that evolves with edits found by agents, and one lineage per deployment scenario.
  card_fit: contain
---

**Preprint, under review, 2026.** [Code and results](https://anonymous.4open.science/r/EvoInfer-4B37/)

## Abstract

The best implementation of an LLM inference system depends on the combination of model, hardware and workload, and these combinations multiply faster than engineers can hand-optimize them. We study how to let an inference system improve itself continually: coding agents propose changes, a fitness function decides which ones stay, and the survivor becomes the starting point of the next generation. In such a closed loop, selection amplifies any loophole in the fitness, so EvoInfer is built around a **fitness the agents cannot game**. It judges correctness by the logit gap to a reference along the candidate's own trajectory, measures speed against the parent re-measured on the same device, and gives its final verdict on a holdout set the agents never see. On top of it, the system and the agents' knowledge co-evolve at three levels: individual search, a population that recombines sibling changes, and a meta level that rewrites the agents' knowledge. Every deployment scenario evolves its own lineage, down to one user's hardware and workload. On Qwen3.5-35B-A3B, about 20 agent-hours on one A100 raise the decode throughput of a naive port from 17 to 297 tok/s, and end-to-end throughput reaches **1.73×** (dev) and **1.85×** (holdout) that of vLLM 0.30. Lineages for long context and for a 32 GB consumer GPU each lead vLLM by at least 1.6×, and evolved knowledge reaches the same result with about a third of the agent time.

| At a glance | |
| --- | --- |
| Task | Continually improve a whole LLM inference engine for a given model, hardware and workload |
| Approach | Coding agents propose edits; a fixed, trustworthy fitness selects; system and knowledge co-evolve |
| Model | Qwen3.5-35B-A3B: MoE, gated linear attention and multi-token prediction, on one A100 |
| Main result | Decode 17 → 297 tok/s in ~20 agent-hours; 1.73× / 1.85× vLLM 0.30 end to end (dev / holdout) |
| Scenarios | Long context: 1.60× / 1.63× vLLM; 4-bit on a 32 GB RTX 5090: 1.61× / 1.79× vLLM |
| Fitness check | Comparing with stored timings gives 27% wrong verdicts; paired measurement gives no false accept |

## 1. Introduction

The architectures implemented by vLLM grew from 4 to 272 in three years as mixture-of-experts (MoE), hybrid linear attention and multi-token prediction (MTP) went mainstream. Open-model contexts grew from 2K to 10M tokens, and inference now also runs on consumer GPUs. Each shift moves the bottleneck: a decode step is bound by weight reads in chat but by KV-cache reads at long context, and a 35B MoE model that runs in BF16 on an A100 needs a different, lower-precision implementation to fit a 32 GB card. Frameworks polish the most common combinations, but the combinations multiply while the engineers who can optimize them do not.

Coding agents can now read large codebases, profile bottlenecks and write GPU kernels, which makes inference a natural testbed for AI improving the software that runs AI. But a closed loop of agents, fitness and selection only works if the fitness is sound, and for inference neither standard kind of feedback is:

1. **Exact output matching rejects correct code.** Floating-point reductions are not associative, so a near-tied token can flip and the rest of the text drifts. In our runs, 422 of 423 correct evaluations contain such a flip, so exact matching vetoes almost every legitimate optimization, while task accuracy misses local state errors.
2. **Throughput noise exceeds the gains being selected.** On a shared GPU, the throughput of identical code varies by up to 17%, while a single late change gains only 4–8%. In a closed loop, selection systematically favors candidates whose speed happened to be overestimated.
3. **Evolution has so far targeted single functions.** LLM-driven evolutionary search has optimized one function or kernel against an evaluator assumed to be sound, and agentic kernel optimization has shown that inflated speed-ups pass until verification is hardened. Evolving a whole engine compounds every such weakness.

### Key insight: in a closed loop, the fitness is the system

Selection does not just tolerate a gap in the fitness; it searches for it. So before asking how agents should search, we ask what feedback they can be trusted to optimize. Two observations answer it. First, a legitimate numerical difference changes one token, after which the text diverges for no fault of the engine; judging each step **on the candidate's own trajectory** isolates that flip to its own position while still catching a single wrong computation. Second, noise must be measured, not assumed: comparing against the **parent re-measured moments earlier** on the same device cancels drift, and unchanged submissions provide free null experiments to calibrate the threshold. With such a fitness fixed outside the agents' reach, it becomes safe to let much more evolve on top of it, including the agents' own knowledge.

<figure id="figure-1" class="my-4">
  <img src="/assets/publications/evoinfer/img/overview.png" width="2177" height="763" alt="EvoInfer overview with three levels of evolution under a fixed fitness, the inference engine labeled with edits found by evolution, and lineages for long context, chat and edge branching from a common ancestor.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 1.</strong> (a) Three levels of evolution under a fixed fitness; blue is the evolving system, violet the agents' knowledge, black the fixed parts. (b) The engine that evolves, labeled with edits found by evolution. (c) One lineage per deployment scenario, branching from a general engine and checked by cross-evaluation.</figcaption>
</figure>

## 2. Problem Formulation

A deployment scenario $$s=(\mathcal{W}_s,\mathcal{P}_s,\theta_s,m_s,R_s)$$ fixes the workload, hardware platform, model weights, performance metric and correctness reference. The workload is split into a **dev** set the agents can see and a **holdout** set used only for acceptance. The goal is

$$
\max_S\; m_s(S)\quad \text{s.t.}\quad C(S;R_s)=1,
$$

where $$S$$ is the whole inference program, from kernels and data layouts to scheduling and new execution paths, and $$C$$ is the correctness criterion. An agent is a fixed language-model policy inside a harness of actions, feedback, knowledge $$K$$ and budget. The feedback is the only fitness signal and lies outside what agents can modify. Evolution changes both $$S$$ and $$K$$.

Because the best engine depends on the scenario, each scenario evolves its own **lineage** from a common ancestor $$S_0$$. Measuring every lineage's best system $$S^*_i$$ in every scenario, $$P_{ij}=m_j(S^*_i)$$, specialization is tested by

$$
P_{ii}>P_{ki}\ \ (\forall k\ne i),\qquad P_{ij}\ \ge\ m_j(S_0)-\varepsilon,
$$

each lineage wins its own scenario and loses nothing elsewhere.

## 3. Method

### A fitness the agents cannot game

**Correctness.** The candidate generates $$y$$ for prompt $$x$$, and the frozen reference re-scores $$(x,y)$$ in one teacher-forced pass. At every position, the gap

$$
g_t=\max_v z_t(v)-z_t(y_t)\ \ge 0
$$

measures how much lower the candidate's token scores than the reference's best choice under the same prefix. Two thresholds separate near ties, soft violations and hard violations; a candidate passes with no hard violation and small shares of the others. The thresholds are calibrated in the gap between legitimate variation and known faulty engines. When a scenario uses quantized weights, the reference loads an exact high-precision copy of them, so the judge checks that the engine faithfully implements *that* model and keeps system optimization separate from model approximation.

**Performance.** The parent is re-measured on the same device right before the candidate, and the gain is the ratio of the two. The noise of one paired measurement is estimated from submissions that did not change the system, and the acceptance threshold is about twice that noise. Near a boundary, measurement repeats only while the verdict is in doubt.

**Verdict.** A candidate is rejected for incorrectness, rejected as a regression if any metric drops beyond the threshold on either set, and accepted only if it gains on **both dev and holdout**. An accepted change must therefore generalize beyond what the agents can see.

### Three levels of evolution

- **Individual.** An agent runs a budgeted episode of measure, hypothesize, implement and verify from the current best system. Every submission records its hypothesis, change, measured effect and a suggested next step, so failed episodes still leave evidence.
- **Population.** Parallel episodes start from the same parent. The first accepted change becomes the next parent, and the other accepted **siblings**, which improved the same old parent independently, are merged into it in order of gain, by a merge agent when they conflict and re-judged each time. Changes that are correct and positive but below the noise threshold are bundled and judged together. A shared board, on which agents claim the functions they will edit, prevents duplicate and conflicting work.
- **Meta.** Every few generations, a meta-agent rewrites the agents' knowledge from all trajectories, verdicts and board entries. Every edit must cite the episodes and measurements behind it, size is capped, and the meta-agent cannot touch the fitness or the selection rule, which keeps the Goodhart problem from reappearing one level up. Each knowledge update is itself tested against the previous version in paired episodes.

## 4. Experiments

Qwen3.5-35B-A3B interleaves 30 gated DeltaNet layers with 10 gated full-attention layers, routes each token to 8 of 256 experts, and drafts tokens with an MTP head; it runs in BF16 on one A100-80GB. The base workload is single-request greedy decoding with 0.2K–6K-token prompts (12 dev, 8 holdout). The judge's thresholds are calibrated on 220K legitimately generated tokens, and null experiments put measurement noise at 1.1–1.9%, below the 3% acceptance threshold. The main line starts from a deliberately naive port into nano-vllm: eager PyTorch, a Python loop over experts and MTP acceptance decided in Python. The external reference is vLLM 0.30 with default settings, except a maximum of 128 concurrent sequences that this hybrid model's state cache requires. Agents use GPT-6-Astra through the Codex CLI.

### From a naive port to 1.85× vLLM

About 20 agent-hours produced 15 main-line versions. Decode throughput rose from 17 to 297 tok/s and passed vLLM 0.30 (149 tok/s) at the sixth version; end-to-end throughput reached 1.73× (dev) and 1.85× (holdout) vLLM 0.30. Every version passed the judge, and **7 of the 15 came from recombination**.

<figure id="figure-2" class="my-4">
  <img src="/assets/publications/evoinfer/img/main-line.png" width="2177" height="573" alt="Decode throughput rising from 17 to 297 tokens per second over 20 agent-hours, end-to-end throughput by version, and gains pooled by kind of change.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 2.</strong> Evolution of the main line. (a) Decode throughput against cumulative agent time, by kind of change; diamonds mark recombination. (b) End-to-end throughput by version. (c) Gains pooled by kind of change. Dashed lines are vLLM 0.30.</figcaption>
</figure>

The agents found the real bottleneck first. The root launched 9,592 kernels per decode step and kept the GPU busy only 16% of the time, so the problem was the host, not the operators. The first version captured a whole speculative step in one CUDA graph and multiplied decode by 5.96; by the last version, GPU utilization reached 90%. Later versions added MoE kernels that read experts in place by index, small-kernel fusions and a cheaper draft head, and prefill work contributed 1.98× end to end.

### One lineage per scenario

Two lineages branch from the general engine. **Long context:** the general engine's lead nearly vanishes at 8K–31K prompts (1.02× / 1.05× vLLM). A long-context episode traced the cause to verification queries that made FlashAttention give up split parallelism along the KV length, and rewrote them as single-row queries; these 25 lines alone speed up decoding by 72%. After 34 changed lines, the lineage runs 2.0× the general engine at 30K tokens and leads vLLM by 1.60× / 1.63×, while staying within 4% of the general engine on short prompts. **Edge:** the BF16 model (67 GB) does not fit a 32 GB RTX 5090, so a porting episode moves the engine to 4-bit experts, judged against an exact BF16 copy of the 4-bit weights. It reaches 1.52× / 1.70× vLLM with the same weights, and two more versions bring it to 1.61× / 1.79×.

<figure id="figure-3" class="my-4 text-center">
  <img src="/assets/publications/evoinfer/img/scenarios.png" class="w-75" width="1070" height="747" alt="End-to-end throughput over vLLM for the general engine and each scenario lineage, and decode throughput against prompt length for the long-context lineage and the general engine.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 3.</strong> (a) Each lineage leads on its own scenario; arrows run from the general engine to the scenario's lineage. (b) Decode throughput against prompt length on the A100.</figcaption>
</figure>

### Does it generalize beyond one run?

The main line is a single run, so we re-evolve from a naive root under the same budget, changing one factor at a time.

| Factor | Variant | Decode gain over root |
| --- | --- | ---: |
| Repeats | GPT-6-Astra, 3 runs | 6.60–7.04× |
| Policy model | Qwen3.8-Max / GLM-5.3 / DeepSeek-V4-Pro | 6.43× / 4.31× / 1.52× |
| Seed engine | mini-sglang | 1.82× |
| Target model | OLMoE-1B-7B / Gemma 4 26B-A4B | 2.24× / 9.12× |
{: .w-100 }

Repeated runs follow the same path: a CUDA graph first, then expert-indexed MoE kernels, then fusions. On the other target models, the changes found are of the same kinds and in the same order, so these bottlenecks are not specific to Qwen3.5. Policy models differ far more than repeats, and their submission notes show why: the stronger ones profiled and found that host time far exceeded GPU time; the weakest never recorded that split and spent its budget tuning GPU code while more than 70% of the time stayed on the host.

**Is it the harness or the model?** Given the same root, task and GPU in a minimal tool loop, Qwen3.8-Max correctly identified the bottleneck at about minute 110, but never turned it into a change: it read the same model file 46 times and ran one evaluation, ending at 1.02× / 0.97× of the root. Inside EvoInfer, the same model reaches 6.43× / 6.95×. The harness, not the diagnosis, is what turns insight into working code.

### Why every component is needed

<figure id="figure-4" class="my-4 text-center">
  <img src="/assets/publications/evoinfer/img/fitness-ablation.png" class="w-75" width="1069" height="780" alt="Share of tokens above each logit gap for correct and broken engines, and repeated measurements of an unchanged engine compared with stored results and with paired measurement.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 4.</strong> Fitness ablation. (a) Logit gaps of 423 correct evaluations and three engines with corrupted state. (b) An unchanged engine re-measured against its stored result and in pairs; counts outside the ±3% band on the right.</figcaption>
</figure>

**Fitness.** Re-judging all 593 evaluations with common alternatives exposes each failure mode. Exact matching rejects almost every correct evaluation. Our own early single-threshold judge wrongly rejected 15.6% of them, which is why the judge uses two levels. Four of seven faulty engines got only a single token wrong, which task accuracy cannot see. For an unchanged engine, stored results drift from −12% to +17%; comparing against them produced 16 false accepts and 19 false regressions in 129 runs, **27% of verdicts wrong**, while paired measurement gave no false accept and one false regression in 11 runs.

<figure id="figure-5" class="my-4 text-center">
  <img src="/assets/publications/evoinfer/img/harness-levels.png" class="w-75" width="1069" height="415" alt="Decode speed-up when the harness is built up one level at a time, for the main line and four same-budget lineages.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 5.</strong> Building up the harness one level at a time. I: individual search with exact matching; F: the trustworthy fitness; P: the population level; M: the meta level.</figcaption>
</figure>

**Population and meta levels.** Under exact matching, no version would pass at all. Removing the gains of recombined steps lowers the main line from 17.1× to 11.1×, and the four same-budget lineages from 6.4×, 7.0×, 4.3× and 1.5× to 3.9×, 2.3×, 1.4× and 1.3×. To test the meta level directly, we ran eight paired episodes with the original and the evolved knowledge from the same parent: each group produced one accepted version, but the evolved knowledge used **34% of the agent time**, 37% of the output tokens and 1 instead of 20 evaluations, and finished first in all eight pairs (sign test, $$p=0.008$$).

## 5. Conclusion

EvoInfer lets an inference system improve itself continually: coding agents evolve the engine and their own knowledge, and a fitness they cannot modify or game decides what stays. Judging correctness on the candidate's own trajectory, measuring speed against a re-measured parent and accepting only what also holds on hidden data make the loop safe to run for many generations. On a hybrid MoE model and three deployment scenarios, the evolved engines reach 1.60–1.85× the end-to-end throughput of vLLM 0.30; recombination produced nearly half of the main-line versions, and evolved knowledge cut the agent time to about a third.

## Limitations and Future Work

**Limitations.** The base scenario is single-request greedy decoding on one GPU, with 12 dev and 8 holdout prompts, so the comparison with vLLM does not cover batched serving. The main line is a single run, and results depend strongly on the policy model (1.52–6.77× across models).

**Future work.**

- **Personal engines from live traffic.** A scenario can be as narrow as one user's GPU, model and requests. Deriving scenarios automatically from live traffic would let every deployment evolve and maintain its own engine.
- **Serving at scale.** Extending the search to concurrent requests, sampling and multiple GPUs, where scheduling, batching and parallelism dominate, is the next step toward production serving.
- **A broader judge.** Calibrating the correctness thresholds on more classes of faulty engines and on sampled decoding would let the fitness cover a wider range of optimizations with the same guarantees.
- **Improving the policy model.** Every evolution produces judged trajectories of hypotheses, changes and verified outcomes. Using them to train the policy model could close the gap between strong and weak models that the generality study exposes.
- **Stronger population and meta levels.** Sub-threshold bundling never succeeded on the main line, and the meta level was tested on eight paired episodes. Better ways to combine small gains, and larger controlled tests of evolved knowledge, are needed to show how far these levels scale.
