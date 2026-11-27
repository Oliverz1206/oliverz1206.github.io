---
title: "TRACE: LLM-Orchestrated Bayesian Optimization for Analog Circuit Sizing"
date: 2026-11-26 00:00:00 +0800
slug: trace
categories: [Publications]
tags: [Analog Circuit Sizing, Bayesian Optimization, LLM]
math: true
authors: [yunfan_zhang, yanze_zhou, yangbo_wei, min_gao, junzhuo_zhou, ting_jung_lin, lei_he]
description: >-
  TRACE combines Bayesian optimization with an LLM that uses simulation diagnostics to guide analog circuit sizing.
teaser:
  path: /assets/publications/trace/img/llm-sizing-teaser.webp
  alt: An illustrative sizing trajectory shows BO samples as circles and LLM probes as stars. TRACE explores a new region and reaches the specification target. An OTA schematic with 15 sizing variables appears alongside the plot.
  card_fit: contain
---

[Download the full paper (PDF)]({{ '/assets/files/TRACE.pdf' | relative_url }}){: download="TRACE.pdf" } [Download BibTeX]({{ '/assets/files/TRACE.bib' | relative_url }}){: .ms-3 download="TRACE.bib" }

## Abstract

An analog circuit sizing task must reconcile competing specifications across testbenches and process, voltage, and temperature corners through costly circuit simulations. Bayesian optimization (BO) reuses these evaluations to guide sampling, but a stalled loss curve alone does not identify the circuit-level cause or the intervention it calls for. We introduce TRACE, an LLM-orchestrated framework that composes the sizing workflow online as simulation evidence accumulates. At each decision point, TRACE refreshes six diagnostic views of the committed results, reads them alongside device roles and circuit topology, and decides *whether, when, and at what scope* to act: continue BO, refine a local candidate, explore an unsampled region, or revise the sizing task. Each decision stays bound to the evidence available when it was made, so an episode can be replayed and its design checked against simulator records. On four circuits in a TSMC 28 nm process with Cadence Spectre, TRACE returns a fully verified design in every run and achieves the lowest mean simulation count among the compared methods. Relative to TRACE, tSS-BO requires 2.09–4.96× as many simulations and 1.62–3.96× as much wall time. Action ablations show that neither single intervention is uniformly best across the tested circuits.

## 1. Introduction

Analog circuit sizing selects device parameters for a fixed topology so that a design meets every specification across testbenches and process, voltage, and temperature (PVT) corners. Each candidate is evaluated by circuit simulation. Bayesian optimization (BO) reuses these costly evaluations to guide further sampling (Lyu et al., 2018; Touloupas et al., 2021). A parameter bound that is too tight, a trade-off between specifications, and an error in the task definition can all flatten the aggregate loss curve, while calling for different responses. A designer can distinguish these cases using device roles and the simulation record. An LLM agent can reason over the same context.

<figure id="figure-1" class="my-4">
  <img src="/assets/publications/trace/img/concept.png" width="2000" height="805" alt="Illustrative loss curves show a BO plateau and a TRACE episode that finds a new region and reaches all specifications.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 1.</strong> A stalled loss curve can have several circuit-level causes. TRACE reads simulation evidence and chooses when and how to intervene while BO samples from the shared history. The curves are illustrative.</figcaption>
</figure>

Recent methods attach LLM reasoning to specific stages of the search. ADO-LLM proposes candidates alongside BO (Yin et al., 2024). LEDRO and ASTRA refine parameter ranges or focus on influential variables (Kochar et al., 2025; Xing et al., 2025). AnaFlow and TopoSizing interpret results to guide sampling and parameter changes (Ahmadzadeh et al., 2025; Wei et al., 2025), and AutoSizer revises the search space and coordinates optimizers in an outer loop (Yu et al., 2026). The value of each intervention depends on the current search state and the cost of acting. We ask how an agent should choose the timing and type of intervention within a single sizing episode and preserve the evidence that informed each choice.

TRACE couples an LLM agent with a BO backend. The LLM configures the sizing task, provides an initial design, and then runs a decision loop alongside BO. It reads six views of the shared simulation history and chooses whether to let BO continue, refine a candidate, explore a region, or revise the task. The LLM specifies the circuit-specific arguments for its chosen operation. The sequence of operations takes shape during the episode as results accumulate.

The system makes three contributions.

1. **Closed-loop sizing.** The agent intervenes at the scope the search calls for, from a single candidate to an unexplored region or the task definition itself. When the evidence is inconclusive, it can let BO continue and consider intervening after more results arrive.
2. **Diagnostic views between the optimizer and the agent.** The system distills optimizer statistics into bounded evidence that the LLM can cite. The summaries retain the same structure as the search history grows and can be computed at each decision point.
3. **Decision records for asynchronous orchestration.** TRACE records the evidence considered at each decision and links delayed simulation outcomes to the operations that requested them. The resulting record supports replay without new simulations and final design verification against simulator outputs.

Across five runs per method and circuit, TRACE has the lowest mean simulation count on all four TSMC 28 nm circuits. The experiments also examine which interventions help on each circuit, how diagnostic views affect reasoning overhead, and whether task revision recovers designs from restrictive initial configurations.

## 2. Related Work

**LLM-guided sizing.** ADO-LLM pairs Gaussian-process BO with LLM proposals conditioned on selected designs from a shared history. LEDRO alternates LLM-proposed ranges with numerical optimization and feedback. AutoSizer combines algorithm selection in an inner loop with search-space revision in an outer loop. TRACE uses one BO backend and adapts the timing and scope of LLM interventions as evidence accumulates.

**Online workflow selection.** ADAS searches agent programs, and AFlow searches code-represented workflows using execution feedback (Hu et al., 2025; Zhang et al., 2025). Dynamic algorithm configuration adapts parameters during execution (Biedenkapp et al., 2020), and BO portfolios select acquisition rules (Hoffman et al., 2011). TRACE's choices act on the circuit-sizing workflow itself, from a single probe to a revision of the task configuration.

**Evidence and memory.** AnalogAgent distills execution feedback into an evolving memory and retrieves guidance for future attempts (Bao et al., 2026). Stored experience can inform later attempts. TRACE's diagnostic views organize committed observations into a current search state from which the agent chooses operations. The views are computed deterministically at each decision point.

**Long-horizon and asynchronous agents.** ReAct interleaves reasoning and tool use, and Reflexion retains feedback for subsequent trials (Yao et al., 2023; Shinn et al., 2023). Long-task evaluations examine sustained execution (Kwa et al., 2025). Asynchronous BO handles parallel evaluations with different completion times, and delayed-feedback learning studies decisions whose outcomes arrive later (Kandasamy et al., 2018; Joulani et al., 2013). In TRACE, BO can commit results while the LLM deliberates, and the task configuration can change during an episode. Each result remains associated with its originating operation and revision so the episode can be reconstructed step by step.

## 3. Method

### Problem setting

Sizing seeks device parameters $$\mathbf{x}$$ for a fixed topology within a process design kit (PDK) domain $$\mathcal{X}$$ that satisfy all declared constraints.

$$
\text{find}\quad \mathbf{x}\in\mathcal{X}
\quad \text{subject to}\quad m_i(\mathbf{x})\geq 0,\qquad i=1,\ldots,N_c,
$$

where each specification margin $$m_i$$ is normalized to a fixed scale. BO uses the simulator-reported scalar loss to guide the search. A design is accepted only when simulator records verify every declared bound and device operating region on every required testbench and PVT corner. Evaluation proceeds in phases, starting at nominal conditions and moving to harsher corners. A candidate that fails an early screening criterion can cost fewer simulations than a full evaluation, so the cost of sizing cannot be inferred from candidate count alone.

The **working surface** is the part of the task that BO searches. It contains independent physical parameters such as width, length, and finger count, together with their ranges and matching and ratio constraints. It is drawn from a **reference surface** that holds the parameter bounds declared at configuration. The task also includes the required device operating regions and the evaluation and optimizer settings. Each configuration is a *task revision*. A candidate is a complete assignment of working-surface parameters, and its result is *committed* when it enters the shared simulation history.

### The TRACE decision loop

TRACE runs the LLM decision loop alongside BO. The two loops advance at different rates because BO may commit several results while the LLM deliberates. Each decision starts from all results already committed by either loop. The LLM receives six diagnostic views of that history along with circuit context, chooses an operation, and supplies its circuit-specific arguments. The pace of decisions depends on how long deliberation takes and which results the operation awaits.

If $$\mathcal{H}_{\tau(t)}$$ denotes the history committed when decision $$t$$ begins, the decision state $$s_t$$ consists of the six views computed from $$\mathcal{H}_{\tau(t)}$$. The LLM uses that state and the circuit context as inputs to choose one of four operations $$a_t$$ and its arguments.

<figure id="figure-2" class="my-4">
  <img src="/assets/publications/trace/img/workflow.png" width="2400" height="953" alt="TRACE initializes the task, summarizes shared simulation history into six views, selects one of four operations, and verifies the final design.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 2.</strong> TRACE composes the sizing workflow in a decision loop that runs alongside BO. The LLM reads six diagnostic views, selects an operation, and supplies its circuit-specific arguments.</figcaption>
</figure>

**Algorithm 1. A TRACE sizing episode**

1. Use the topology, circuit knowledge, and acceptance contract to configure the task. Run the initial design and start BO from the resulting simulation history.
2. At each decision, snapshot the committed BO and LLM results. Compute the six views and let the LLM select an operation and specify its arguments.
3. For Hold, wait for at least three new BO results. For Refine, submit a candidate near a verified parent while BO runs. For Explore, pause BO for a batch of regional probes and resume after exploration. For Revise, reconfigure the task, rescore compatible history, and restart BO.
4. Wait for the results required by the operation. Repeat until a zero-loss candidate passes final review.

### Task setup and initial design

The LLM reads the netlist and gathers published material on the topology. It identifies device roles, confirms matching and ratio constraints, and estimates nominal values from first-order design equations such as the $$g_m/I_D$$ methodology (Silveira et al., 1996). It sets working ranges around those values and organizes evaluation into phases that screen critical specifications first. The user specification fixes the **acceptance contract** throughout the episode, including specification bounds and required testbenches, corners, and operating regions.

The LLM then probes the configuration with up to four batches of five candidates. It states what each batch tests and reads its results before proposing the next. These batches check that the configuration runs and returns required outputs, give diagnostic views evidence along distinct parameter directions, and warm-start BO. Probing ends once these goals are met or all four batches are used.

### Six diagnostic views

TRACE recomputes the views before each decision from the results admitted by a fixed intake rule. The views return bounded evidence, counterevidence, and unknowns. Evaluation failures are tracked separately from poor measured performance. The six views cover the incumbent, progress, and possible causes of a stall.

1. **Specification trade-offs.** The incumbent is the lowest-loss verified candidate with full output coverage. Up to eight non-dominated candidates show which specifications compete and offer alternative parents for refinement. Each specification carries a signed margin measured at its worst corner.
2. **BO progress.** The view checks loss improvement and slope across the last twelve verified candidates. It also counts the fraction of recent candidates close to an earlier point, so a loss plateau can be read alongside evidence of continued search. For recent candidates $$\mathcal{K}_t$$, the near-duplicate fraction is

   $$
   \nu_t=\frac{1}{|\mathcal{K}_t|}\sum_{i\in\mathcal{K}_t}\mathbf{1}\!\left[\min_{i'<i}d(i,i')\leq 0.02\right],
   $$

   where $$d$$ is the mean absolute distance over shared parameters on the normalized working surface.
3. **Local opportunity.** Distance-weighted ridge models relate specification changes to parameter changes around the best comparable candidate. The view uses up to twelve neighbours evaluated under the same configuration and coverage. A proposed direction must predict held-out neighbours, repeat consistently, and preserve protected margins. Thinner evidence yields an unknown.
4. **Search-space coverage.** The view compares how often the lowest-loss quarter hits each parameter bound with how often all comparable candidates do. It also reports sampling concentration, newly visited regions, and degrees of freedom present in the reference surface that are absent from the working surface.
5. **Setup health.** Failure groups distinguish termination modes, causes, and affected metrics. The view weighs these groups against recent verified candidates from the current revision to help identify configuration defects.
6. **Feedback from earlier actions.** Each resolved result is linked to the decision that produced it. The view spans task revisions and shows which previous interventions improved a region and which yielded little gain.

The views summarize evidence already in the history and keep the amount of information supplied to each decision bounded as the episode grows. A sizing episode can accumulate hundreds of candidates, and an LLM's use of relevant evidence can depend on where it appears in a long context (Liu et al., 2024). The views summarize the growing history from a fixed set of perspectives using bounded representative lists. A model can derive the same evidence from raw records, which provides the comparison for the reasoning-overhead experiment. The views inform the agent's judgment, and all four operations remain available at each decision.

### Four orchestration operations

The agent combines the views with circuit topology and device roles to choose an operation and its arguments. Boundary clustering can motivate exploration within the current working surface. Competing specifications can motivate refinement from an alternative parent, while setup-health evidence can justify revising the task.

- **Hold.** Allow BO to commit at least three more results before the next decision. This gives productive search time to continue and lets uncertain hypotheses accumulate evidence.
- **Refine.** Submit one candidate near a verified parent while BO keeps running. The result enters the shared history whether it supports the proposed direction or contradicts it.
- **Explore.** Pause BO and submit five candidates in a promising region. Novelty is checked before simulation, and a batch with too few new points can be redesigned once. Candidates are compared against the best verified historical loss, with one additional round allowed if none comes within the prescribed tolerance. Exploration leaves the working surface in place and lets later refinements exploit promising results.
- **Revise.** Repair an evidenced configuration defect, such as a range that excludes good designs or a matching constraint that ties the wrong devices. TRACE checks the revised configuration and restarts BO while retaining the original history and attributing each observation to its revision. The acceptance contract continues to apply. A revision has costs because the surrogate must build up observations under the revised task, so the agent requires evidence of a configuration defect before acting.

Explore uses a batch because the claim concerns a region. A single point offers limited evidence of its potential and may have little effect on a surrogate fitted to the full history. The batch is judged by whether it visits new ground and produces a competitive candidate. Once those results enter the shared history, BO and subsequent refinements can build on them.

Hold leaves a hypothesis open while BO collects evidence. A single new result may barely change the views, so the agent waits through several results before deciding again. Revision requires stronger evidence because BO has sampled where it expected improvement. Narrowing the space based on those observations can exclude untested designs, and those regions stop yielding evidence once excluded. Repeated changes also cost the surrogate observations under a common definition of the task.

### Decision records and acceptance

Each decision uses a frozen brief. TRACE records the selected operation, rationale, and evidence before execution. Delayed outcomes are attributed only to the operation that submitted their candidates. Those candidates also enter the surrogate and can influence later BO proposals, so later improvements remain observational. These records support replay one decision at a time.

An exact zero-loss candidate triggers a final review, the stage at which the LLM inspects simulated waveforms. Acceptance requires simulator evidence that the design satisfies the contract. The PDF appendix details the evidence store, replay, and reuse of observations after revision.

## 4. Experiments

### Tasks and setup

We evaluate an operational transconductance amplifier (OTA), comparator (COMP), low-dropout regulator (LDO), and bandgap reference (BGR). Acceptance requires verification of specifications and device operating constraints on every required testbench and corner. The environment uses a TSMC 28 nm PDK, Cadence Virtuoso and Spectre, four parallel Spectre instances, and GPT-6 Astra at medium reasoning effort. The diagnostic-view ablation also uses DeepSeek V4.1 Flash Max.

**Table 1. Circuit scale and full-evaluation cost.** Variables are independent sizing parameters. Grid size counts their discrete combinations, and each simulation is a distinct testbench–corner run.

| Circuit | Difficulty | Devices | Variables | Grid size | Specs | Sims / eval |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| OTA | Easy | 9 | 15 | ≈ 10<sup>29</sup> | 10 | 21 |
| COMP | Medium | 17 | 25 | ≈ 10<sup>24</sup> | 5 | 12 |
| LDO | Hard | 19 | 26 | ≈ 10<sup>48</sup> | 10 | 21 |
| BGR | Hard | 43 | 31 | ≈ 10<sup>38</sup> | 5 | 12 |
{: .w-100 }

<figure id="figure-5" class="my-4">
  <img src="/assets/publications/trace/img/circuit-topologies.png" width="1755" height="1128" alt="Transistor-level schematics for the LDO, comparator, bandgap reference, and operational transconductance amplifier.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 5 (paper appendix).</strong> Top row, LDO and comparator. Bottom row, bandgap reference and OTA.</figcaption>
</figure>

We compare tSS-BO (Gu et al., 2024), TuRBO (Eriksson et al., 2019), and adapted ADO-LLM and LEDRO. TRACE and its ablations use tSS-BO as their backend. Both BO baselines and all ablations use TRACE's phased evaluator. *Initial design + BO* disables online interventions, while *Refine only* and *Explore only* enable their respective operation. We measure testbench–corner simulations and episode wall time from initialization through verified feasibility. Simulation counts capture differences in the cost of individual candidates under phased evaluation.

### Main results

**Table 2. Complete-episode cost across five runs.** Each cell lists simulations on the first line and minutes on the second. Values are mean ± standard deviation. Bold marks the lowest mean in each circuit and metric.

| Method | OTA | COMP | LDO | BGR |
| --- | ---: | ---: | ---: | ---: |
| tSS-BO | 832 ± 41<br>70.9 ± 6.5 | 912 ± 93<br>71.7 ± 8.2 | 1446 ± 76<br>133.5 ± 5.6 | 1364 ± 82<br>106.2 ± 6.7 |
| TuRBO | 1043 ± 52<br>92.3 ± 7.9 | 936 ± 89<br>73.6 ± 9.6 | 1226 ± 70<br>123.5 ± 5.6 | 1248 ± 68<br>94.1 ± 4.7 |
| ADO-LLM | 462 ± 51<br>43.0 ± 5.2 | 336 ± 29<br>45.3 ± 3.3 | 861 ± 79<br>72.5 ± 8.6 | 554 ± 45<br>81.8 ± 5.5 |
| LEDRO | 693 ± 51<br>60.9 ± 5.5 | 504 ± 29<br>47.2 ± 4.2 | 1155 ± 66<br>99.4 ± 7.2 | 720 ± 38<br>74.9 ± 4.3 |
| Initial design + BO | 674 ± 65<br>60.2 ± 5.9 | 669 ± 84<br>53.1 ± 5.8 | 1011 ± 87<br>101.8 ± 6.6 | 894 ± 76<br>82.2 ± 6.3 |
| Refine only | 392 ± 28<br>33.3 ± 3.2 | 198 ± 26<br>**18.0** ± 1.5 | 923 ± 79<br>76.3 ± 8.3 | 582 ± 52<br>72.1 ± 5.6 |
| Explore only | 522 ± 56<br>45.0 ± 7.2 | 231 ± 34<br>23.0 ± 2.2 | 767 ± 68<br>69.1 ± 6.3 | 737 ± 62<br>87.8 ± 8.4 |
| **TRACE** | **386** ± 23<br>**32.7** ± 2.9 | **184** ± 24<br>18.1 ± 1.6 | **692** ± 56<br>**60.4** ± 8.6 | **493** ± 35<br>**65.7** ± 4.7 |
| tSS-BO / TRACE | 2.2×<br>2.2× | 5.0×<br>4.0× | 2.1×<br>2.2× | 2.8×<br>1.6× |
{: .w-100 }

All methods reach verified designs in the main comparison. TRACE uses the fewest simulations on all four circuits and has the lowest mean wall time on three. On COMP, Refine only is marginally faster (18.04 versus 18.12 minutes). tSS-BO requires 2.09–4.96× as many simulations and 1.62–3.96× as much wall time as TRACE. Among the BO baselines, TuRBO has lower costs than tSS-BO on LDO and BGR and higher costs on OTA and COMP. TRACE uses fewer simulations and less wall time than both BO baselines on all four circuits. ADO-LLM and LEDRO take 1.14–2.61× as long. On BGR, TRACE uses 11.1% fewer simulations than ADO-LLM and takes 19.6% less wall time.

Initial design + BO costs less than the BO baselines across all circuits, and online interventions reduce costs further. In one OTA run, the first batch produced a candidate suitable for warm-starting BO. The agent judged that the design was already close to feasibility, ran three further batches, and reached a verified design within 20 candidates without starting BO. On OTA and COMP, the wall times for full TRACE and Refine only are close.

On LDO, Explore only is the stronger single-action variant. On BGR, Refine only is stronger. Compared with those variants, full TRACE uses 9.8% and 15.3% fewer simulations, respectively, and takes 12.6% and 8.8% less wall time. These results may reflect different bottlenecks across the two circuits. Explore's five-point batches can also improve previously visited regions, so the experiment jointly measures the effects of search breadth and batch size.

<figure id="figure-3" class="my-4">
  <img src="/assets/publications/trace/img/bgr-episodes.png" width="2000" height="1050" alt="Two BGR episodes plot the gap to the 70 dB PSRR target by candidate index, with TRACE interventions and dashed TuRBO trajectories.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 3.</strong> Two BGR episodes track the gap to 70 dB PSRR at 1 kHz in the SS125 corner. Red steps show the best observed gap. Blue arrows connect parents to proposals, and dashed curves show TuRBO. Zero indicates that this individual target was met.</figcaption>
</figure>

In both BGR episodes, a compensation-network probe moves the design to a better branch, followed by local refinements that close the remaining PSRR gap. Each final refinement cites the previous improvement to justify continuing in the same direction. At the same number of candidate evaluations, TuRBO has yet to reach the PSRR target.

### Diagnostic views and reasoning overhead

On LDO and BGR, we compare **Full views**, which provides all six diagnostic views, with **Raw records only**, which gives the agent access to the underlying simulation records. Initial designs, BO seeds, observation intervals, and stopping rules are matched across conditions. Each model uses the same version and inference settings across both conditions.

Inference time sums LLM request latency for choosing an action and supplying its arguments. It excludes the time spent executing retrievals, running simulations, and waiting for the optimizer. Record queries count retrieved entries from simulation history or stored records. Episode wall time includes reasoning, simulation, and waiting. In the raw-records condition, the agent can retrieve observations as needed throughout the episode.

<figure id="figure-4" class="my-4">
  <img src="/assets/publications/trace/img/diagnostic-overhead.png" width="2000" height="502" alt="Three charts compare time per decision, record queries per decision, and total episode time with raw records and full diagnostic views on LDO and BGR.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 4.</strong> Decision and episode costs with raw records or full diagnostic views. Per-decision standard deviations pool decisions across three runs per condition. Episode error bars show the standard deviation across runs.</figcaption>
</figure>

Across the four circuit–model pairs, full views reduce inference time per decision by 33–45% and record queries by 20–56%, with smaller standard deviations in both metrics. Episode wall time falls by 13% on LDO and 12% on BGR for GPT-6 Astra, and by 9% on both circuits for DeepSeek. Both conditions reach verified feasible designs in all three runs for each model and circuit.

### Recovery from restrictive setups

Four case studies start from deliberately restrictive parameter ranges, with the location of the restriction undisclosed to the agent. BO alone, with Refine, Explore, and Revise disabled, finds no verified design within five hours in any of the four setups. TRACE recovers a verified design in all four.

**Table 3. Recovery costs including all revisions.** Ratios compare recovery costs with the unrestricted TRACE mean on the same circuit.

| Circuit | Revisions | Candidates | Candidate ratio | Time (min) | Time ratio |
| --- | ---: | ---: | ---: | ---: | ---: |
| OTA | 1 | 212 | 3.37 | 73.52 | 2.25 |
| COMP | 1 | 137 | 3.19 | 33.76 | 1.86 |
| LDO | 2 | 109 | 1.30 | 51.24 | 0.85 |
| BGR | 2 | 199 | 2.62 | 78.10 | 1.19 |
{: .w-100 }

On COMP, reducing the input-pair length improves delay, and the design still misses the target at the shortest permitted length. This motivates extending the range. On LDO, PSRR degrades under heavy load, motivating an expanded sizing range for the pass device. In each case, simulation feedback guides the configuration change while the original acceptance contract remains in force. The PDF appendix traces the corresponding interventions on OTA and BGR.

## 5. Discussion and Conclusion

The experiments show where adapting interventions changes sizing cost. A few local refinements suffice on easier circuits, and the benefit of combining operations grows on LDO and BGR. The diagnostic views reduce the amount of simulation history the agent retrieves and the time it spends making decisions. Frozen decision briefs and attribution of delayed results allow individual decisions to be replayed and the final design to be verified against simulator records.

The main comparison covers four circuits and five runs per method and circuit. Broader coverage and more repeats would clarify how these results generalize. Task revision succeeds in all tested cases and requires additional candidate evaluations. Diagnostics tailored to sizing could help detect configuration defects earlier and reduce recovery costs.

Beyond individual episodes, records accumulated across circuits and topologies could help identify when particular interventions are useful and which lessons transfer to new sizing tasks. An agent could consult earlier outcomes when making later decisions. Testing that reuse would show whether orchestration improves as experience accumulates.

[Download the full manuscript, references, and appendices (PDF)]({{ '/assets/files/TRACE.pdf' | relative_url }}){: download="TRACE.pdf" } [Download BibTeX]({{ '/assets/files/TRACE.bib' | relative_url }}){: .ms-3 download="TRACE.bib" }
