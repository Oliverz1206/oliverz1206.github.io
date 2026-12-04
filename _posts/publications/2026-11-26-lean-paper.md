---
title: "LEAN: A Lifted Early-Exit Analog Sizing Framework That Simulates Only What Can Matter"
date: 2026-11-26 16:48:00 +0800
slug: lean
categories: [Publications]
tags: [Analog Circuit Sizing, Bayesian Optimization, Staged Evaluation]
math: true
authors: [junzhuo_zhou, yunfan_zhang, rui_ji, zhen_huang, tianshi_wang]
author_names:
  junzhuo_zhou: Junzhuo Zhou
equal_contributors: [junzhuo_zhou, yunfan_zhang]
description: >-
  LEAN stops each analog simulation at the first failed check and encodes the partial result so that any unmodified optimizer can learn from it, with proven guarantees and 4.3× less simulator time than full evaluation on five 28 nm circuits.
teaser:
  path: /assets/publications/lean/img/early-exit.png
  alt: Three candidate designs evaluated in full, stopped with penalty filling, or stopped and placed in LEAN bands by how many gates they passed.
  card_fit: contain
---

*† These authors contributed equally.* **Preprint, under review, 2026.**

[Download the full paper (PDF)]({{ '/assets/files/LEAN.pdf' | relative_url }}){: download="LEAN.pdf" } [Download BibTeX]({{ '/assets/files/LEAN.bib' | relative_url }}){: .ms-3 download="LEAN.bib" }

## Abstract

The dominant cost of analog sizing is simulator time, and most of it is wasted. Designers verify in stages, checking cheap necessary conditions first and running corner sweeps and long transients only for designs that pass them; automated optimizers cannot, because they expect a complete objective vector and a stopped evaluation provides only part of one. We cast sizing under staged verification as **optimization under nested partial observability** and propose LEAN. Its **banded lift** maps each partial observation to a bounded vector whose ordinary Pareto order ranks designs first by how many gates they passed, so any single- or multi-objective optimizer runs unmodified on stopped evaluations. We prove that the lift preserves the optimal and Pareto sets of the designs that pass every gate, and that for an order-independent batch-synchronous optimizer, gating changes the cost of the search but not its proposals. In real Spectre sizing of five TSMC 28 nm circuits across PVT corners with seven optimizers, LEAN needs **4.3× less simulator time** than full evaluation and at least **4.0× less** than the early-stopping rules of PPAAS and VLM-CAD.

| At a glance | |
| --- | --- |
| Problem | Optimizers pay for every analysis of every candidate, though most candidates fail an early check |
| Idea | Stop at the first failed gate and encode how far the design got, instead of imputing what was never simulated |
| Guarantees | Same optima and Pareto set as full evaluation; identical proposals for order-independent batch optimizers |
| Interface | No change to the optimizer; O(K) work per trial |
| Setting | Op-amp, LDO, VCO, PLL and buck converter; TSMC 28 nm, Spectre; 7 optimizers |
| Result | 4.3× less simulator time than full evaluation (95% CI 3.4–4.9×); ≥ 4.0× less than PPAAS and VLM-CAD rules |

## 1. Introduction

Every sizing engine, whether Bayesian optimization, evolutionary search, reinforcement learning or an LLM agent, evaluates designs by simulation. One analysis may take seconds for a DC operating point, minutes for a corner sweep and hours for a PLL lock transient, and license-bound flows pay for every simulator-hour. Yet optimizers still count evaluations, as if every candidate had to run every analysis. Three problems follow:

1. **Most simulator time is spent on designs already known to fail.** Designers check necessary conditions first, such as the operating point and stability at the nominal corner. For random LDO designs, 87% reach the second gate but only 0.9% the third, so a gated trial runs 5.8 simulations on average where full evaluation runs 130.
2. **Stopping early breaks the optimizer's input.** A stopped trial returns only the losses of the gates it reached. The standard fix fills the rest with a penalty, but a large penalty flattens the surrogate and a small one can rank a design that stopped early above one that went further.
3. **Existing early-stopping rules live inside one engine.** PPAAS skips corner sweeps after a nominal failure and bands its reward by stage, but for two stages and a single scalar reinforcement-learning agent. VLM-CAD stops after a failed DC check with a finite penalty. Neither gives vector or Pareto optimizers a way to use stopped evaluations.

### Key insight: encode how far a design got, not what it would have scored

The losses a stopped trial never reached are often not merely unknown but meaningless: a corner sweep of a design with the wrong operating point, or a transient that cannot converge. Imputing them, as penalty methods do, asks the wrong question. What the optimizer actually needs is the designer's own ordering: a design that passed more checks is better, and among designs that stopped at the same check, the observed losses decide. If this ordering is built into the objective itself, so that ordinary comparisons already respect it, then staged verification becomes an *interface* any optimizer can use rather than a feature each optimizer must implement.

<figure id="figure-1" class="my-4">
  <img src="/assets/publications/lean/img/early-exit.png" width="1420" height="876" alt="Three candidate designs are evaluated in full, stopped with penalty filling, or stopped and assigned to LEAN bands according to how far they pass the gates.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 1.</strong> Three candidates under full evaluation, skip-on-fail with penalties, and LEAN. A cross marks the first failed check. Full evaluation wastes simulations on rejected designs; penalties save them but distort the ranking; LEAN saves them and keeps the ranking well posed.</figcaption>
</figure>

## 2. Problem Formulation

A design $$x$$ is verified by simulation tasks, each a testbench–corner pair that yields specification losses $$\ell_m(x)\ge 0$$, zero once met. The designer splits the specifications into $$K$$ ordered gates and an overall stage:

$$
L_k(x)=\sum_{m\in T_k}\ell_m(x),\qquad L_K(x)=L_{\mathrm{full}}(x)=\sum_m\ell_m(x).
$$

Gate $$k$$ passes if $$L_k(x)\le\tau_k+\epsilon$$. Gated evaluation stops at the first failing gate, the design's **level** $$\lambda(x)$$ (or $$\lambda(x)=K$$ if all pass), and observes only

$$
\mathrm{PO}(x)=(L_0(x),\ldots,L_{\lambda(x)}(x),?,\ldots,?),\qquad
C(x)=\sum_{k\le\lambda(x)}c_k(x)\;\le\;C_{\mathrm{full}}(x).
$$

Designs are compared in **gate-lexicographic order**: a higher level wins, and at equal levels the observed losses are compared by Pareto dominance. The goal is $$L_{\mathrm{full}}\le\epsilon$$, or otherwise the Pareto set of designs that pass every gate. Any encoding of PO handed to an optimizer must meet three requirements:

- **R1 Plug-in:** an unmodified optimizer can use it as an ordinary scalar or vector objective.
- **R2 Gate-first:** under every scalarization the optimizer might apply, a design that passed more gates ranks above one that passed fewer.
- **R3 Bounded:** it stays bounded and scale-free, so surrogate targets keep a fixed range.

## 3. Method

### Why penalties cannot work

Penalty filling fails R2 or R3, and the failure is structural. **Scale:** if a fraction $$\rho$$ of a target column is a penalty $$M$$, standardization squeezes the real values into a width of at most $$r/(\sqrt{\rho(1-\rho)}(M-a-r))$$. With $$M=10^{12}$$, half the column penalized and real losses spanning 10 units, they occupy $$2\times10^{-11}$$ standardized units, far below a Gaussian surrogate's noise floor. **Order:** we prove that once there are two or more gates, *no* encoding that transforms observed losses independently of the level can be gate-first: some positive weighting always ranks a design that stopped earlier above one that went further. The encoding must depend on the level.

### The banded lift

The band $$b(x)=K-\lambda(x)$$ counts the gates a design did not pass. Within its band, observed losses set its position, and unreached coordinates take the band's ceiling:

$$
\Lambda_j(x)=
\begin{cases}
b(x)+(1-\delta)\,g\!\left(L_j(x)/s_j\right), & j\le\lambda(x),\\
b(x)+1-\delta, & j>\lambda(x),
\end{cases}
\qquad g(u)=\frac{\log(1+u)}{1+\log(1+u)}.
$$

Since $$g$$ maps $$[0,\infty)$$ into $$[0,1)$$, passing one more gate lowers a design by a full band **in every coordinate**. Scalar optimizers receive $$\phi(x)=b(x)+g(L_{\lambda(x)}/s_{\lambda(x)})$$, and an evaluation that fails as a whole simply takes band $$K+1$$, with no penalty to tune.

<figure id="figure-2" class="my-4">
  <img src="/assets/publications/lean/img/banded-lift.png" width="2130" height="483" alt="An illustrative LDO simulation matrix, a staged evaluation loop around an unmodified optimizer, and four bands for candidates that fail at different gates.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 2.</strong> (a) Gates on an LDO-like simulation table. (b) A trial stops at its first failing gate, and the unmodified optimizer observes the lift. (c) The banded lift puts a design in the band counting the gates it did not pass.</figcaption>
</figure>

### What is guaranteed

**Theorem 1 (order embedding).** The lift lies in $$[0,K+1]^{K+1}$$ and depends only on the partial observation (R3). Its Pareto order is exactly the gate-lexicographic order. A design that passed more gates is smaller in every coordinate, so every positive weighted sum, every (augmented) Chebyshev scalarization and every hypervolume criterion ranks it first (R2), which no level-independent encoding can achieve. If any design passes every gate, the Pareto set of $$\Lambda$$ equals that of the original losses over such designs, and $$\arg\min\phi=\arg\min L_{\mathrm{full}}$$: **stopping early never changes what counts as optimal.** None of this depends on the choice of $$g$$, $$s$$ or $$\delta$$.

**Theorem 2 (lossless gating).** For an optimizer that decides each batch from its seed and the multiset of earlier results, gated and full evaluation that report the same lift propose **identical candidates**, and gating saves exactly the skipped gates. The expected cost of a step is

$$
\mathbb{E}[C_i]=\sum_{k\le K}\mathbb{E}_{x\sim q_i}\!\left[c_k(x)\,\mathbf{1}\{\lambda(x)\ge k\}\right],
$$

so each gate costs only for the fraction of proposals that reach it. A further bound on wall-clock time shows when sequential gates on shared workers still finish faster.

### Integration

Each candidate starts at gate 0; when a gate finishes, the trial either stops and reports $$\Lambda$$ (or $$\phi$$), or submits the next gate's tasks. The optimizer is configured exactly as for an ungated problem, and its suggestions, batch barrier, random state and model are untouched. The lift costs $$O(K)$$ per trial. We use this unchanged with GP-based BO, TabPFN-BO, multi-objective BO, NSGA-II and CMA-ES.

## 4. Experiments

### Setup

We size five industrial circuits in TSMC 28 nm with Spectre 23.1. Their two to four gates follow a designer's verification flow, staged by analysis, corner, hierarchy and dependency.

| Circuit | Devices | Variables | Specs | Budget | Gates |
| --- | ---: | ---: | ---: | ---: | --- |
| Folded-cascode op-amp | 31 | 11 | 14 | 1 h | Nominal OP and AC → SS/FF corners → ICMR, CMRR → PSRR, power |
| LDO | 170 | 19 | 45 | 4 h | Nominal stability and DC → other corners → noise, CMRR → PSRR, start-up, … |
| Ring VCO | 78 | 8 | 12 | 2 h | Start-up → tuning range, power → supply pushing → phase noise |
| Charge-pump PLL | 674 | 14 | 12 | 6 h | Charge pump and VCO → lock at TT → lock at SS, FF |
| Buck converter | 1194 | 24 | 62 | 24 h | Bandgap → reference → loop blocks → top-level transient at TT → other corners |
{: .w-100 }

Seven optimizers run unmodified with default settings: CMA-ES, NSGA-II, TuRBO, tSS-BO, MORBO, qLogNParEGO and TabPFN-BO. Each run has eight simulator workers and stops at the first design that meets every specification. We report the **expected running time (ERT)**: total simulator-hours divided by successful runs, an estimate of the cost when failed runs are restarted. Runs that never succeed give a lower bound, marked "+".

### Savings with unmodified optimizers

**ERT in simulator-hours: full evaluation / LEAN, and the speedup.** Ratios use unrounded values; n.d. means no run succeeded in either setting.

| Optimizer | Op-amp | LDO | VCO | PLL | Buck converter |
| --- | ---: | ---: | ---: | ---: | ---: |
| CMA-ES | 0.9 / 2.2<br>0.4× | 9.9 / 1.3<br>7.6× | 2.5 / 2.7<br>0.9× | 14.8 / 5.5<br>2.7× | 159+ / 31.3<br>≥5.1× |
| NSGA-II | 2.9 / 1.4<br>2.1× | 62.7 / 1.5<br>40.7× | 11.9+ / 9.3<br>≥1.3× | 27.8 / 6.4<br>4.3× | 119 / 134<br>0.9× |
| TuRBO | 1.0 / 0.6<br>1.5× | 5.7 / 0.8<br>7.4× | 1.6 / 0.9<br>1.8× | 34.5 / 5.2<br>6.6× | 158+ / 62.7<br>≥2.5× |
| tSS-BO | 1.4 / 0.9<br>1.5× | 7.9 / 0.8<br>10.0× | 2.5 / 1.5<br>1.7× | 16.7 / 5.1<br>3.3× | 156+ / 161+<br>n.d. |
| MORBO | 1.0 / 0.4<br>2.5× | 9.5 / 0.9<br>10.6× | 3.7 / 0.9<br>4.0× | 12.6 / 5.2<br>2.4× | 155+ / 56.3<br>≥2.8× |
| qLogNParEGO | 0.7 / 1.1<br>0.7× | 14.8 / 3.0<br>4.9× | 9.6 / 1.6<br>6.2× | 16.5 / 4.7<br>3.5× | 157+ / 40.6<br>≥3.9× |
| TabPFN-BO | 1.7 / 0.5<br>3.2× | 7.5 / 0.7<br>11.0× | 1.9 / 1.2<br>1.6× | 11.2 / 5.6<br>2.0× | 157+ / 45.5<br>≥3.4× |
| **All optimizers** | 1.4 / 1.0<br>**1.3×** | 12.6 / 1.3<br>**9.7×** | 3.7 / 1.8<br>**2.0×** | 18.4 / 5.4<br>**3.4×** | 1062 / 65.0<br>**16.4×** |
{: .w-100 }

The geometric mean over circuits is **4.3×**, with a 95% bootstrap confidence interval of 3.4–4.9×, and the interval for every circuit excludes 1×. On the LDO all 35 seed pairs favor LEAN. On the buck converter LEAN mainly brings reliability: 13 of 21 runs meet every specification within 24 hours, against one under full evaluation.

### Where the savings come from

The savings track where cheap gates sit. On the LDO, 75–94% of trials stop at the second gate and a trial averages 7–13 of 130 simulations. On the PLL, six short simulations at the first gate stop 86–98% of trials before three lock transients of 46–50 minutes each. On the op-amp, the hardest checks sit at the third gate, which caps per-trial savings at 2.6×; this is enough for five optimizers but not for CMA-ES and qLogNParEGO, which need many more trials under LEAN. Wall-clock ERT falls by 1.3–17.7× across circuits, less than simulator time where batch barriers leave workers idle.

### Checking the theory

Theorem 2 predicts that gating changes cost, not proposals. We test it directly. Replaying 1,604 recorded LDO designs, gated and full evaluation produce **exactly the same lift for every design**. With each batch's results returned in candidate order, all seven optimizers propose **the same 120 designs** for each of five seeds under both policies, at a median of 45.6–46.3 simulator-hours under full evaluation and 6.0–29.4 under gating. Random search ignores its observations, so on one seed both policies first meet every specification with the same 159th design, after 22.7 simulator-hours in full and 1.1 gated. When results instead arrive in completion order, the three order-independent optimizers still agree, and the other four diverge, as the theorem's assumptions predict.

### Against the rules of PPAAS and VLM-CAD

We run both early-stopping rules inside TabPFN-BO and tSS-BO, so only the evaluation policy differs.

<figure id="figure-3" class="my-4">
  <img src="/assets/publications/lean/img/sizing-results.png" width="2283" height="657" alt="Across five circuits, curves show the share of runs reaching feasibility versus simulator-hours for LEAN, full evaluation, and two adapted skip rules.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 3.</strong> Share of runs that meet every specification against simulator-hours. Solid curves: the original rules; dashed: their encodings inside LEAN's gates. Shading: pointwise 80% Wilson confidence intervals.</figcaption>
</figure>

| LEAN's advantage over | Op-amp | LDO | VCO | PLL | Buck converter |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full evaluation | 2.1× | 10.4× | 1.6× | 2.6× | ≥3.2× |
| PPAAS rules | 2.0× | 17.1× | 4.9× | 2.4× | ≥3.0× |
| VLM-CAD rules | 1.9× | 20.4× | 2.9× | 2.8× | ≥3.0× |
| VLM-CAD penalty inside our gates | 1.0× | 2.1× | 1.0× | 1.0× | ≥3.2× |
| PPAAS reward inside our gates | 5.3× | 2.1× | 0.7× | 1.0× | ≥3.7× |
{: .w-100 }

LEAN needs at least 4.0× fewer simulator-hours than the two rules in the geometric mean. Their skip rules stop few designs or stop them late: VLM-CAD stops at most 3% of proposals, and PPAAS stops none on the VCO. On the buck converter, LEAN succeeds in three of six runs and neither rule in any.

The last two rows separate the two halves of LEAN. Inside our gates, penalty and reward encodings cost about the same as the lift in the median (1.04× and 1.00×), so **the gates bring the speed**. But their ranking depends on the circuit and the constants: on the VCO, second-gate losses reach 1.1×10⁴, above the penalty of 100, so the penalty prefers the design that stopped earlier in 22% of mixed-gate pairs; the reward places the op-amp's hardest gate in the wrong band, and two of six runs never succeed; and neither finds a feasible buck-converter design, where the lift does in three of six. **The lift keeps the ranking correct regardless of circuit or constants**, which is what Theorem 1 guarantees.

## 5. Conclusion

Verification is staged, but sizing optimizers assume every candidate is verified in full. LEAN closes the gap with an interface rather than a new optimizer: a bounded banded lift that ranks designs by the gates they pass, provably keeps the optima of designs that pass every gate, and leaves the proposals of order-independent optimizers unchanged. On five TSMC 28 nm circuits and seven unmodified optimizers, it cuts simulator time by 4.3× against full evaluation and by at least 4.0× against existing early-stopping rules.

[Download the full paper, with proofs (PDF)]({{ '/assets/files/LEAN.pdf' | relative_url }}){: download="LEAN.pdf" } [Download BibTeX]({{ '/assets/files/LEAN.bib' | relative_url }}){: .ms-3 download="LEAN.bib" }

## Limitations and Future Work

**Limitations.** Savings depend on where the designer places the gates: when the hardest checks come late, as on the op-amp, the gain falls to 1.3×. The lossless guarantee covers order-independent, batch-synchronous optimizers, and batch barriers keep wall-clock gains below simulator-time gains.

**Future work.**

- **Designing the gates automatically.** The cost model of Theorem 2 prices each gate by the fraction of proposals that reach it. Estimating those fractions during a run could reorder or split checks so the cheapest effective filters come first, without a designer specifying them.
- **Asynchronous optimization.** On the LDO, simulators sit idle more than half the time under gating because of batch barriers. Asynchronous optimizers, with a guarantee extended to order-dependent model fitting, would convert more of the simulator-time saving into wall-clock time.
- **Combining with search-side methods.** LEAN changes what an optimizer observes, not how it proposes. Pairing it with variable staging, optimizer portfolios or LLM-orchestrated sizing should compound the savings.
- **Broader benchmarks and release.** Testing on original designer specifications, more seeds, and the full PPAAS and VLM-CAD systems would strengthen the comparison. We will release the harness, losses and normalized specifications upon publication.
