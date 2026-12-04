---
title: "TRACE: LLM-Orchestrated Bayesian Optimization for Analog Circuit Sizing"
date: 2026-11-26 00:00:00 +0800
slug: trace
categories: [Publications]
tags: [Analog Circuit Sizing, Bayesian Optimization, LLM]
math: true
authors: [yunfan_zhang, yanze_zhou, yangbo_wei, min_gao, junzhuo_zhou, ting_jung_lin, lei_he]
description: >-
  TRACE lets an LLM decide whether, when and at what scope to intervene in Bayesian optimization for analog sizing, using bounded diagnostic views of the simulation history, and returns a simulator-verified design with 2–5× fewer simulations than tSS-BO.
teaser:
  path: /assets/publications/trace/img/llm-sizing-teaser.webp
  alt: An illustrative sizing trajectory shows BO samples as circles and LLM probes as stars. TRACE explores a new region and reaches the specification target. An OTA schematic with 15 sizing variables appears alongside the plot.
  card_fit: contain
---

**Preprint, under review, 2026.** [Download the full paper (PDF)]({{ '/assets/files/TRACE.pdf' | relative_url }}){: download="TRACE.pdf" } [Download BibTeX]({{ '/assets/files/TRACE.bib' | relative_url }}){: .ms-3 download="TRACE.bib" }

## Abstract

Analog circuit sizing must satisfy competing specifications across testbenches and process, voltage and temperature (PVT) corners, and every candidate costs circuit simulations. Bayesian optimization (BO) reuses those simulations efficiently, but it sees the circuit only through a scalar loss: when the loss stalls, BO cannot tell a parameter range that is too tight from a trade-off between specifications or an error in the task itself, and each calls for a different response. TRACE lets an LLM agent make that call. At each decision point it reads six bounded diagnostic views of the committed simulation history alongside device roles and topology, and decides *whether, when and at what scope* to act: let BO continue, refine one candidate, explore a new region, or revise the sizing task. Every decision is bound to the evidence available when it was made, so an episode can be replayed and its final design checked against simulator records. On four circuits in a TSMC 28 nm process with Cadence Spectre, TRACE returns a fully verified design in every run with the lowest mean simulation count of all compared methods. tSS-BO, its own BO backend, needs 2.09–4.96× as many simulations and 1.62–3.96× as much wall time.

| At a glance | |
| --- | --- |
| Task | Size analog circuits to meet every specification on every testbench and PVT corner |
| Approach | An LLM orchestrates a BO backend with four operations: Hold, Refine, Explore, Revise |
| Interface | Six diagnostic views that keep each decision's evidence bounded as history grows |
| Setting | OTA, comparator, LDO and bandgap reference; TSMC 28 nm, Cadence Spectre |
| Cost | Fewest simulations on all four circuits; tSS-BO needs 2.1–5.0× more |
| Decision overhead | Views cut LLM inference time per decision by 33–45% |
| Robustness | Recovers a verified design from all four deliberately restricted setups, where BO alone finds none in five hours |

## 1. Introduction

Sizing selects device parameters for a fixed topology so that a design meets every specification across testbenches and PVT corners. Bayesian optimization is the standard way to spend the simulation budget, and recent work adds LLMs at fixed points in the search: ADO-LLM proposes candidates alongside BO, LEDRO and ASTRA narrow the parameter ranges, AnaFlow and TopoSizing interpret results to guide sampling, and AutoSizer revises the search space in an outer loop. Each method commits in advance to one kind of intervention. Three problems remain:

1. **A stalled loss has several causes.** A bound that excludes good designs, a trade-off between specifications and a defect in the task definition all flatten the same curve. A designer separates them by reading device roles and the simulation record; BO cannot.
2. **The best intervention changes with the circuit and the moment.** Probing one candidate, sampling a new region and changing the task have very different costs and payoffs, and which one pays off depends on the current state of the search.
3. **LLM decisions are hard to audit.** BO keeps committing results while the LLM deliberates, an episode can accumulate hundreds of candidates, and the task itself may change mid-episode. Without care, it becomes impossible to say what evidence a decision used or which operation produced an improvement.

### Key insight: decide the scope of intervention, not just the next point

The question is not only *what* candidate an LLM should propose, but *whether* to intervene at all, *when*, and *at what scope*, from a single candidate to a region to the task definition. The right scope follows from the cause of the stall, which can be diagnosed from the simulation record read together with circuit context. Our ablations support this framing directly: on the LDO the better single intervention is exploration, on the bandgap reference it is local refinement, and only the combination is best on both.

A second observation shapes how the agent should act. Low loss in a region partly reflects where BO *chose* to sample. Narrowing the space on that evidence can remove designs that were never tried, and an excluded region produces no further observations, so the mistake can never surface later. Restraint is therefore an action in its own right: the agent may wait while BO gathers evidence, and it must show evidence of a genuine configuration defect before changing the task.

<figure id="figure-1" class="my-4">
  <img src="/assets/publications/trace/img/concept.png" width="2000" height="805" alt="Illustrative loss curves show a BO plateau and a TRACE episode that finds a new region and reaches all specifications.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 1.</strong> A stalled loss curve can have several circuit-level causes. TRACE reads simulation evidence and chooses when and how to intervene while BO samples from the shared history. The curves are illustrative.</figcaption>
</figure>

## 2. Problem Formulation

Sizing seeks device parameters $$\mathbf{x}$$ in the process design kit's domain $$\mathcal{X}$$ that satisfy every normalized specification margin:

$$
\text{find}\quad \mathbf{x}\in\mathcal{X}
\quad \text{subject to}\quad m_i(\mathbf{x})\geq 0,\qquad i=1,\ldots,N_c .
$$

The **acceptance contract** fixes the specification bounds, testbenches, corners and required device operating regions for the whole episode, so success can never come from loosening the target. Within it, the **working surface** is what BO searches: the independent widths, lengths and finger counts, their ranges, and matching and ratio constraints. Each configuration of the working surface and evaluation settings is a *task revision*.

We cast orchestration as a sequential decision problem that runs alongside BO. Let $$\mathcal{H}_{\tau(t)}$$ be the history committed when decision $$t$$ begins. The decision state $$s_t$$ is a fixed set of diagnostic views computed from $$\mathcal{H}_{\tau(t)}$$, and the agent chooses an operation and its circuit-specific arguments:

$$
a_t \in \{\textsf{Hold},\ \textsf{Refine},\ \textsf{Explore},\ \textsf{Revise}\}.
$$

The objective is to reach a design that simulator records verify against the full contract with as few testbench–corner simulations as possible. We count simulations rather than candidates because evaluation is phased, from nominal to harsher corners, and a candidate rejected early costs far less than a complete one.

## 3. Method

<figure id="figure-2" class="my-4">
  <img src="/assets/publications/trace/img/workflow.png" width="2400" height="953" alt="TRACE initializes the task, summarizes shared simulation history into six views, selects one of four operations, and verifies the final design.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 2.</strong> TRACE composes the sizing workflow in a decision loop that runs alongside BO. The LLM reads six diagnostic views, selects an operation and supplies its circuit-specific arguments.</figcaption>
</figure>

### Task setup and initial design

The LLM reads the netlist and published material on the topology, identifies device roles, confirms matching constraints, and estimates nominal sizes from first-order design equations such as the $$g_m/I_D$$ method. It sets working ranges around those values and orders evaluation so that critical specifications are screened first. It then probes the configuration with up to four batches of five candidates, stating what each batch tests, to confirm the setup runs, give the views evidence along distinct parameter directions and warm-start BO.

### Six diagnostic views

Before every decision, TRACE recomputes six views from the committed history. Each returns bounded evidence, counterevidence and unknowns, and evaluation failures are kept apart from poor measured performance.

1. **Specification trade-offs:** the incumbent and up to eight non-dominated alternatives, with each specification's worst-corner margin.
2. **BO progress:** loss improvement and slope over the last twelve verified candidates, together with the fraction of recent candidates that nearly duplicate an earlier one, so a plateau can be told apart from a search that is still moving.
3. **Local opportunity:** distance-weighted ridge models around the best comparable candidate. A proposed direction must predict held-out neighbours and preserve protected margins; thin evidence is reported as unknown.
4. **Search-space coverage:** whether the best candidates crowd against parameter bounds more than the rest, how concentrated sampling is, and which declared degrees of freedom the working surface has left out.
5. **Setup health:** failure groups by termination mode and affected metric, to help separate configuration defects from hard regions.
6. **Feedback from earlier actions:** which previous interventions improved a region and which did not, across task revisions.

The views are an interface between the optimizer and the agent. An episode can grow to hundreds of candidates, and how well an LLM uses a piece of evidence can depend on where it sits in a long context. The views keep the input to each decision bounded in size and fixed in structure, while the agent can still choose any operation.

### Four operations

- **Hold.** Let BO commit at least three more results before deciding again. A single new result barely changes the views, so waiting is how an uncertain hypothesis gathers evidence.
- **Refine.** Submit one candidate near a verified parent while BO keeps running. The result enters the shared history whether it supports the proposed direction or not.
- **Explore.** Pause BO and probe a promising region with five candidates. Novelty is checked before simulation, and the batch is judged by whether it reaches new ground and produces a competitive candidate. A batch is used because the claim concerns a region, and one point would barely move a surrogate fitted to the whole history.
- **Revise.** Repair an evidenced configuration defect, such as a range that excludes good designs or a matching constraint that ties the wrong devices, then restart BO. The full history is kept and attributed to its revision.

Hold and Revise express the same restraint from opposite ends: the agent is never obliged to act, and changing the task, which resets the search state BO has built, requires the strongest evidence.

## 4. Making Decisions Auditable

TRACE treats the agent's reasoning as something to be checked, not trusted.

- **Frozen evidence.** Each decision is made from a frozen brief. The operation, rationale and cited evidence are recorded before execution, so later results can be used to evaluate a decision but never appear as evidence it had.
- **Correct attribution under asynchrony.** BO commits results while the LLM deliberates. Each delayed result is credited only to the operation that submitted it, and stays tagged with its task revision. Because those results also feed the surrogate, later improvements are reported as observational, not causal.
- **Replay without new simulations.** These records let an episode be reconstructed and replayed one decision at a time.
- **Acceptance rests on the simulator.** An exact zero-loss candidate triggers a final review in which the LLM inspects simulated waveforms. Acceptance requires simulator evidence that every bound and operating region is met on every required testbench and corner, never an unverified LLM judgment or the scalar loss alone.
- **Revisions cannot move the goalposts.** The acceptance contract stays fixed across every revision.

## 5. Experiments

We evaluate an operational transconductance amplifier (OTA), a comparator (COMP), a low-dropout regulator (LDO) and a bandgap reference (BGR) in a TSMC 28 nm process, with Cadence Virtuoso and Spectre on four parallel simulator instances and GPT-6 Astra at medium reasoning effort.

| Circuit | Difficulty | Devices | Variables | Design space | Specs | Sims per full evaluation |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| OTA | Easy | 9 | 15 | ≈ 10<sup>29</sup> | 10 | 21 |
| COMP | Medium | 17 | 25 | ≈ 10<sup>24</sup> | 5 | 12 |
| LDO | Hard | 19 | 26 | ≈ 10<sup>48</sup> | 10 | 21 |
| BGR | Hard | 43 | 31 | ≈ 10<sup>38</sup> | 5 | 12 |
{: .w-100 }

Baselines are tSS-BO and TuRBO, and adapted versions of ADO-LLM and LEDRO. TRACE and all ablations use tSS-BO as their backend, and every method shares TRACE's phased evaluator, so differences come from orchestration rather than evaluation. Ablations remove online interventions (*Initial design + BO*) or allow only one of them (*Refine only*, *Explore only*). We measure simulations and wall time from initialization to a verified design.

### Main results

**Cost to a verified design, five runs per method and circuit.** Each cell gives simulations (top) and minutes (bottom), mean ± standard deviation; bold marks the lowest mean.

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

Every method reaches a verified design. TRACE uses the fewest simulations on all four circuits and the least wall time on three; on COMP, Refine only is faster by 0.08 minutes. ADO-LLM and LEDRO take 1.14–2.61× as long as TRACE.

The ablations show where the savings come from. A good LLM-derived initial design already beats both BO baselines, and online intervention cuts cost further. On the easier OTA and COMP, a few local refinements do most of the work, and Refine only comes close to full TRACE. The gap opens on the hard circuits, where **the better single intervention flips**: Explore only on the LDO, Refine only on the BGR. Full TRACE beats each of them by 9.8% and 15.3% in simulations and 12.6% and 8.8% in wall time, because it does not have to commit to either pattern in advance.

<figure id="figure-3" class="my-4">
  <img src="/assets/publications/trace/img/bgr-episodes.png" width="2000" height="1050" alt="Two BGR episodes plot the gap to the 70 dB PSRR target by candidate index, with TRACE interventions and dashed TuRBO trajectories.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 3.</strong> Two BGR episodes tracking the gap to 70 dB PSRR at 1 kHz in the SS125 corner. Red steps show the best observed gap, blue arrows connect parents to proposals, and dashed curves show TuRBO.</figcaption>
</figure>

Figure 3 shows the mechanism on the BGR. In both episodes, a probe of the compensation network moves the design onto a better branch, and local refinements, each citing the previous improvement, close the remaining power-supply-rejection gap. At the same number of candidates, TuRBO has not reached the target.

### Do the diagnostic views help the agent decide?

On the LDO and BGR, we compare full views against giving the agent only raw simulation records, with initial designs, BO seeds and stopping rules matched, for two LLMs.

<figure id="figure-4" class="my-4">
  <img src="/assets/publications/trace/img/diagnostic-overhead.png" width="2000" height="502" alt="Three charts compare time per decision, record queries per decision, and total episode time with raw records and full diagnostic views on LDO and BGR.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 4.</strong> Decision and episode costs with raw records or full diagnostic views, three runs per condition.</figcaption>
</figure>

Both conditions reach verified designs in every run, so the views change cost, not feasibility. They cut inference time per decision by 33–45% and record queries by 20–56%, with lower variance, and shorten whole episodes by 9–13%. The extra retrieval under raw records is consistent with the agent rebuilding the same evidence the views supply.

### Can TRACE recover from a bad setup?

We start each circuit from deliberately restrictive parameter ranges without telling the agent where the restriction is. BO alone, with Refine, Explore and Revise disabled, finds no verified design within five hours on any of the four. TRACE recovers all four.

| Circuit | Revisions | Candidates | vs. unrestricted TRACE | Time (min) | vs. unrestricted TRACE |
| --- | ---: | ---: | ---: | ---: | ---: |
| OTA | 1 | 212 | 3.37× | 73.5 | 2.25× |
| COMP | 1 | 137 | 3.19× | 33.8 | 1.86× |
| LDO | 2 | 109 | 1.30× | 51.2 | 0.85× |
| BGR | 2 | 199 | 2.62× | 78.1 | 1.19× |
{: .w-100 }

Each revision follows circuit evidence. On COMP, delay keeps improving as the input-pair length shrinks but still misses the target at the lower bound, which justifies extending that range. On the LDO, power-supply rejection collapses under heavy load, which justifies a wider sizing range for the pass device. The acceptance contract is unchanged throughout.

## 6. Conclusion

TRACE treats LLM involvement in Bayesian optimization as a sequence of scoped decisions rather than a fixed role. Reading bounded diagnostic views together with circuit context, the agent decides when to wait, refine, explore or revise the task, and every decision remains tied to the evidence it used. Across four circuits in a 28 nm process, this returns verified designs at the lowest simulation cost of all compared methods, recovers from restrictive setups that stop BO entirely, and keeps each episode replayable and checkable against simulator records.

[Download the full paper, with references and appendices (PDF)]({{ '/assets/files/TRACE.pdf' | relative_url }}){: download="TRACE.pdf" } [Download BibTeX]({{ '/assets/files/TRACE.bib' | relative_url }}){: .ms-3 download="TRACE.bib" }

## Limitations and Future Work

**Limitations.** The main comparison covers four circuits in one process with one LLM and five runs each, and because intervention results also feed the surrogate, credit for individual decisions is observational. Recovering from a restrictive setup worked in all four cases but cost up to 3.4× the candidates of an unrestricted run.

**Future work.**

- **Learning across episodes.** Each episode currently starts fresh. Decision records gathered across circuits and topologies could show when each intervention pays off, so the agent can consult earlier outcomes and orchestration improves with experience beyond the base model.
- **Earlier detection of bad setups.** Diagnostics tailored to circuit sizing, for example on device operating regions or matching structure, could spot configuration defects before BO spends its budget, lowering the cost of revision.
- **Adaptive diagnostic views.** The views' windows and limits are fixed by design. Adapting them to the circuit and the phase of the search could keep evidence bounded while losing less of it.
- **Cleaner attribution.** Separating Explore's breadth from its batch size, and running matched episodes that differ in a single decision, would turn observational credit into measured effects.
- **Broader evaluation.** More circuits, processes, LLMs and repeats, together with integration of cheaper evaluation schemes such as staged early exit, would show how far the gains generalize.
