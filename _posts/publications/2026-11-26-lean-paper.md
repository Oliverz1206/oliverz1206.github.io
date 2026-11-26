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
  LEAN stops analog circuit simulations at the first failed check and uses a bounded encoding to pass partial results to existing optimizers.
---

*† These authors contributed equally.*

[Download the full paper (PDF)]({{ '/assets/files/LEAN.pdf' | relative_url }}){: download="LEAN.pdf" } [Download BibTeX]({{ '/assets/files/LEAN.bib' | relative_url }}){: .ms-3 download="LEAN.bib" }

## Abstract

Analog blocks such as amplifiers, regulators, and PLLs are in nearly every chip. Tuning them to meet every specification is slow, expert-driven work, and automating it is key to shorter design cycles. The main cost of analog sizing is simulator time. Designers save it by checking necessary conditions in a sequence of gates and running corner sweeps and long transients only for designs that pass them. Optimizers cannot do this, because they expect a complete objective vector, but a stopped evaluation gives only part of it. We cast sizing under staged verification as optimization under nested partial observability and propose LEAN, a lifted early-exit analog sizing framework. Its banded lift maps each partial observation to a bounded vector whose Pareto order ranks designs first by the gates they pass, so any optimizer runs unmodified on stopped evaluations. We prove that the lift keeps the optimal and Pareto sets of the designs that pass every gate. We also prove that, with the same lift, gating does not change the proposals of an order-independent batch-synchronous optimizer. In real Spectre sizing of five TSMC 28 nm circuits across PVT corners, LEAN needs 4.3× less simulator time than full evaluation and at least 4.0× less than the skip rules of PPAAS and VLM-CAD with adapted reward/penalty encodings (geometric mean over both). Our work will be released upon publication.

## 1. Introduction

Analog sizing tunes device sizes and biases until a circuit meets its specifications across process, voltage, and temperature (PVT) corners. Bayesian optimization (BO), evolutionary search, optimizer portfolios, reinforcement learning, and LLM-based agents all evaluate candidate designs by simulation. A DC operating-point check can take seconds, a corner sweep minutes, and a phase-locked loop (PLL) lock transient hours. Evaluation counts obscure those differences, while simulator-hours measure the work paid for in a license-bound flow.

Designers stage verification by checking necessary conditions first. They may check the operating point and stability at the nominal corner before running corner sweeps and long transients. A design that fails a necessary condition can be rejected without the remaining simulations. An optimizer, however, typically expects a complete objective. Stopping a trial at its first failing gate reveals a *partial observation*: the losses of the gates it reached.

<figure id="figure-1" class="my-4">
  <img src="/assets/img/publications/lean/early-exit.png" width="1420" height="876" alt="Three candidate designs are evaluated in full, stopped with penalty filling, or stopped and assigned to LEAN bands according to how far they pass the gates.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 1.</strong> Full evaluation, skip-on-fail with penalties, and LEAN on three candidates. A cross marks the first failed check. LEAN stops at that check and reports a banded objective to the optimizer.</figcaption>
</figure>

Filling missing losses with penalties can compress measured differences after standardization or rank a design that stopped earlier above a design that passed more gates. PPAAS uses a two-stage reward in one reinforcement-learning engine. VLM-CAD skips simulations after a failed DC check and uses a finite penalty. Other flows screen nominal or dominant corners, or use operating-point and DC-only checks, within their own engines.

LEAN makes staged verification available to unmodified scalar and vector optimizers. Its bounded **banded lift** encodes how far a design progressed and the losses observed along the way. The framework formalizes nested observations, preserves the optima and Pareto sets of designs that pass all gates, and identifies when early stopping preserves an optimizer’s proposal sequence. The evaluation tests seven optimizers on five TSMC 28 nm circuits in Spectre.

PPAAS is the closest prior design in its use of bands, with separate rewards for failing and passing nominal checks. LEAN extends the staged idea to any number of gates and to vector objectives, where the order has to hold for Pareto comparisons as well as weighted sums. Staging which variables are tuned or choosing among multiple engines can be combined with LEAN, since those techniques change how candidates are generated and LEAN changes the observation returned for each candidate.

## 2. Preliminaries

### Staged Verification

A design passes final verification when every specification holds at every required testbench and PVT corner. Gates can order checks by analysis (DC operating point, AC, then transient), by operating condition (nominal or dominant corners first), by circuit hierarchy (sub-blocks before the full circuit), or by dependency (oscillation or lock before an analysis that relies on it). A failed prerequisite can prevent a later analysis from converging. Staging treats that failure as a measured gate loss and skips the dependent simulation.

<figure id="figure-2" class="my-4">
  <img src="/assets/img/publications/lean/banded-lift.png" width="2130" height="483" alt="An illustrative LDO simulation matrix, a staged evaluation loop around an unmodified optimizer, and four bands for candidates that fail at different gates.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 2.</strong> An LDO-like example orders simulations by analysis and corner. The trial stops at its first failed gate, and the optimizer observes a lifted vector. Lower bands correspond to passing more gates.</figcaption>
</figure>

### Partial Observations and Gate Order

Each simulation task is a testbench–corner pair that yields measurements with nonnegative losses $$\ell_m(x)$$ for a design $$x$$ on the manufacturing grid. A loss is zero once its specification is met. The designer defines $$K$$ ordered gates followed by an overall stage. If $$T_k$$ contains the measurements for gate $$k$$, the gate loss and full loss are

$$
L_k(x)=\sum_{m\in T_k}\ell_m(x),\qquad L_K(x)=L_{\mathrm{full}}(x)=\sum_m\ell_m(x).
$$

Gate $$k$$ passes if $$L_k(x)\le\tau_k+\epsilon$$ for its loss budget $$\tau_k\ge 0$$. A gated evaluation stops at the first failing gate, the **level** of the design.

$$
\lambda(x)=\min\{k<K: L_k(x)>\tau_k+\epsilon\},
$$

or $$\lambda(x)=K$$ if every gate passes. The observation consists of losses through $$\lambda(x)$$ and unknown entries for the later stages. If $$c_k(x)$$ is the cost of the previously unsimulated tasks at stage $$k$$, then

$$
\begin{aligned}
\mathrm{PO}(x)&=(L_0(x),\ldots,L_{\lambda(x)}(x),?,\ldots,?),\\
C(x)&=\sum_{k\le\lambda(x)}c_k(x)\le\sum_{k\le K}c_k(x)=C_{\mathrm{full}}(x).
\end{aligned}
$$

The **gate-lexicographic order** prefers a higher level. For two designs at the same level, it compares their observed losses by Pareto dominance. This order omits the missing values, which can be physically meaningless or unavailable after an early failure. The sizing objective is to reach $$L_{\mathrm{full}}\le\epsilon$$. Before that target is reached, the method seeks the Pareto set over designs that pass every gate.

### Relation to Existing Optimization Methods

Constrained BO commonly observes each constraint, while crash-aware methods report a failure or combine it with available constraint values. Cascade BO gives stages their own inputs, multi-fidelity BO varies the accuracy of outputs, and cost-aware methods change the acquisition rule. LEAN’s input is a nested sequence of observed gate losses. Later values are outside the gate order when the design stops early.

GP-based BO and TabPFN-BO fit surrogates to standardized objectives. Multi-objective and evolutionary engines use scalarizations, hypervolume, or Pareto rankings. All can consume complete, finite vectors. Feasibility-first ordering separates feasible from infeasible designs. LEAN refines that idea by assigning a bounded band to each stage reached.

## 3. The LEAN Framework

The encoding has three requirements. It must be usable as an ordinary objective by an unmodified optimizer, prefer designs that pass more gates under positive scalarizations, and remain bounded as raw loss magnitudes change. In the running example, B passes the DC gate and fails stability, while C passes stability and fails the corner checks. C reaches a later gate even though B has the lower DC loss.

**Table 1. Two partial observations with three gates.** A question mark denotes an unobserved loss. The example uses $$\delta=0.1$$ and losses in units of $$s_j$$.

| Design | Partial observation | Penalty fill | Banded lift |
| --- | --- | --- | --- |
| B (fails at G1) | (0, 3, ?, ?) | (0, 3, M, M) | (2.00, 2.52, 2.90, 2.90) |
| C (fails at G2) | (1, 0, 2, ?) | (1, 0, 2, M) | (1.37, 1.00, 1.47, 1.90) |
{: .w-100 }

### Why Penalties Fail

**Scale.** If a fraction $$\rho$$ of a target column consists of penalties $$M$$ and measured values lie in $$[a,a+r]$$ below $$M$$, the between-group variance is at least $$\rho(1-\rho)(M-a-r)^2$$. After standardization, the genuine values therefore span at most

$$
\frac{r}{\sqrt{\rho(1-\rho)}(M-a-r)}.
$$

As the penalty grows, the measured differences shrink in standardized units. With half of a column filled by penalties of $$10^{12}$$ and measured values spanning 10 units near zero, the remaining width is about $$2\times10^{-11}$$.

**Order.** Suppose observed coordinates are transformed by strictly increasing, level-independent functions and each unknown receives a finite value. With at least two gates and a positive gate-0 threshold, two designs can differ in their first coordinate in the opposite direction to their levels. A weighted sum or a weighted Chebyshev scalarization can put almost all weight on that coordinate and prefer the design that stopped earlier. In Table 1, B wins the penalty-filled weighted sum with weights $$(1,\eta,\eta,\eta)$$ when $$\eta<1/(M+1)$$. The banded lift makes the transformation depend on the level.

The counterexample takes a candidate whose gate-0 loss is at the passing threshold and which continues to level 2, and another whose gate-0 loss is zero but which fails gate 1. The first transformed coordinate favors the second candidate. Because all encoded entries are finite, sufficiently small positive weights on the other coordinates preserve that preference in a weighted sum. The same limit applies to Chebyshev after shifting the objectives to be nonnegative. Rank-based optimizers avoid the standardization issue, but the encoding still has to preserve the intended order.

### Banded Lift

The band $$b(x)=K-\lambda(x)$$ counts the gates the design did not pass. Passing one more gate lowers every coordinate by at least the gap between bands. Within a band, observed losses set the position and unobserved coordinates take the band ceiling.

$$
\Lambda_j(x)=
\begin{cases}
b(x)+(1-\delta)g(L_j(x)/s_j), & j\le\lambda(x),\\
b(x)+1-\delta, & j>\lambda(x).
\end{cases}
$$

Here $$g(u)=\log(1+u)/(1+\log(1+u))$$ maps nonnegative losses strictly increasingly into $$[0,1)$$. Each scale $$s_j$$ is positive and $$0<\delta<1/2$$ separates the bands. Scalar optimizers receive $$\phi(x)=b(x)+g(L_{\lambda(x)}(x)/s_{\lambda(x)})$$. An evaluation that fails as a whole receives $$K+1$$ in each coordinate and in the scalar lift. The experiments use $$\delta=10^{-3}$$, $$s_k=\max(\tau_k,10^{-3})$$ for gates, and $$s_K=1$$.

**Theorem 1. Order embedding.** The lifted vector lies in $$[0,K+1]^{K+1}$$ and depends only on the partial observation. Its Pareto order is exactly the gate-lexicographic order. Across levels, every coordinate of the design that passed more gates is strictly smaller. In band $$b$$, all observed coordinates are below $$b+1-\delta$$ and all unobserved coordinates are at that ceiling. The next higher band starts at $$b+1$$. Within one level, the unobserved coordinates coincide and each observed coordinate is transformed monotonically. Any coordinate-wise increasing affine normalization preserves the across-level inequalities, so positive weighted sums and augmented Chebyshev scalarizations also rank by gate depth first. A candidate dominated by one already observed adds no hypervolume.

If at least one design passes every gate, every design at a lower level is dominated by a design in band zero. Within band zero, the coordinate transformations preserve the Pareto set of the original gate and overall losses. On these designs the scalar lift is a strictly increasing transformation of the full loss, so it preserves the minimizers of that loss. These order and optimum guarantees hold for any strictly increasing map into $$[0,1)$$ and positive scales.

### Lossless Gating and Its Cost

**Theorem 2. Lossless gating.** If an optimizer uses only its seed and the multiset of completed pairs from earlier batches, and each simulation gives the same result under both evaluation policies, full and gated evaluation generate the same candidates when both report the same lift. The lift is determined by the losses through the first failing gate. With the same seed, the first batches match. Identical lifted observations from previous batches then give identical proposals for the next batch, irrespective of arrival order.

In this comparison, full evaluation still computes the later measurements, but reports the lift formed from losses through the first failing gate. Failures later in the full evaluation do not enter the partial observation. In ordinary full-evaluation sizing, the optimizer receives the total loss, so its proposals can differ. The experiments make both comparisons separately.

The saved simulator time is precisely the sum of costs of the later stages skipped across those candidates. For a proposal distribution $$q_i$$ at step $$i$$, the expected cost is

$$
\mathbb{E}[C_i]=\sum_{k\le K}\mathbb{E}_{x\sim q_i}\!\left[c_k(x)\,\mathbf{1}\{\lambda(x)\ge k\}\right].
$$

On random LDO designs, fractions $$(1,0.87,0.009,0)$$ reach stages costing 2, 4, 40, and 84 simulations. This gives about 5.8 simulations per gated trial versus 130 under full evaluation. These savings depend on which candidates reach the expensive stages.

**Wall-clock time.** With $$W$$ workers, total simulation work $$S$$, and critical-path duration $$D$$, a work-conserving scheduler finishes a batch between $$\max(S/W,D)$$ and $$S/W+D$$. Gating reduces work and changes the critical path from the longest individual task to the longest chain of reached gates. If the saved work exceeds $$WD_g$$, with $$D_g$$ the gated critical path, gating is faster. When both settings are worker-bound, the wall-clock ratio approaches the work ratio.

The lower bound accounts for both total work and the longest dependency chain. In the upper bound, intervals with all workers busy total at most $$S/W$$, and intervals with idle workers advance a critical path for at most $$D$$. A late-reaching trial can have a longer chain under gating even though the batch uses fewer simulator-hours. A trial stopped early can skip the longest tasks entirely.

### Integrating Existing Optimizers

1. Ask the unmodified engine for a candidate when there is room among the $$P$$ trials in flight. Respect any batch barrier, and start each candidate at gate 0.
2. When a gate finishes, stop the trial if the gate fails, the evaluation crashes, or the overall stage is complete. Otherwise submit the unsimulated tasks of the next gate.
3. Report the vector lift $$\Lambda$$ or scalar lift $$\phi$$ when the trial stops. Continue until a design meets every specification or the budget runs out.

GP and TabPFN surrogates standardize bounded targets, while positive-weight multi-objective scalarizations and evolutionary Pareto rankings respect the level ordering. The lift costs $$O(K)$$ operations per trial. A failed measurement in a reached gate scores 100 and yields a failed gate in its normal band. A trial that fails as a whole, such as at netlisting, receives the dedicated crash band.

The lifted objective lies within $$[0,K+1]$$, so the standard deviation of each target column is at most $$(K+1)/2$$. Within a band, $$g$$ preserves the order of losses. qLogNParEGO uses random positive scalarizations, MORBO searches multiple trust regions, and NSGA-II ranks non-dominated fronts with crowding distance. Scalar engines minimize the failing-stage lift, which recovers the full-loss minimizers among designs that pass every gate.

All seven tested engines wait at batch barriers. TuRBO, qLogNParEGO, tSS-BO, and TabPFN-BO can depend on observation order, so their proposals are guaranteed to agree only when results are supplied in a fixed order. The main runs return results as trials finish. An asynchronous or order-dependent engine can therefore see different proposals under gating while still receiving gate-ordered observations.

## 4. Experimental Validation

### Circuits, Baselines, and Protocol

The benchmark uses Spectre 23.1 and five industrial circuits in TSMC 28 nm. The two to four gates per circuit follow a designer’s verification sequence. The nominal corner is supplemented by SS and FF at −40 °C and 125 °C (0 °C and 75 °C for the buck converter). The op-amp and PLL use only hot SS at −10% supply and cold FF at +10% supply in addition to nominal. The study uses 39–400 random designs to adjust the specifications. It relaxes bounds that very few designs meet and tightens one-sided bounds to a common quantile between 0.46 and 0.83 while one sampled design still meets all targets. The LDO bounds are only relaxed.

**Table 2. Circuit scale, run budgets, and verification stages.** The final stage completes the remaining specification checks. TT, SS, and FF are process corners.

| Circuit | Devices | Vars. | Budget | Verification stages |
| --- | ---: | ---: | ---: | --- |
| Folded-cascode op-amp | 31 | 11 | 1 h | <span style="white-space: normal">G0: saturation, gain, GBW, phase margin at TT<br>G1: same checks at SS and FF<br>G2: ICMR and CMRR at three corners<br>Overall: PSRR and power transient at three corners</span> |
| LDO | 170 | 19 | 4 h | <span style="white-space: normal">G0: stability and DC output at TT<br>G1: stability at four other corners<br>G2: noise and CMRR at five corners<br>Overall: PSRR, regulation, quiescent current, start-up, and other checks</span> |
| Current-starved ring VCO | 78 | 8 | 2 h | <span style="white-space: normal">G0: start-up at five corners<br>G1: tuning range and power at five corners<br>G2: supply pushing at five corners<br>Overall: phase noise at five corners</span> |
| Charge-pump PLL | 674 | 14 | 6 h | <span style="white-space: normal">G0: charge pump and VCO at three corners<br>G1: loop lock at TT<br>Overall: loop lock at SS and FF</span> |
| Voltage-mode buck converter | 1194 | 24 | 24 h | <span style="white-space: normal">G0: bandgap and its op-amp at five corners<br>G1: reference voltage and its op-amp at five corners<br>G2: loop blocks, oscillator, and other checks at five corners<br>G3: top-level transient at TT<br>Overall: top-level transient at four other corners</span> |
{: .w-100 }

The op-amp, LDO, VCO, PLL, and converter have 14, 45, 12, 12, and 62 specifications, respectively. Representative limits include 77 dB minimum op-amp gain, 1.98–2.02 V LDO output, a 2.7–9.7 GHz VCO range, a maximum PLL lock time of 6 µs, and 1.23–1.38 V converter output.

The seven optimizers are CMA-ES, NSGA-II, TuRBO, tSS-BO, MORBO, qLogNParEGO, and TabPFN-BO with TabPFN v2. Full evaluation reports total loss (transformed by $$g$$ for scalar engines). LEAN sends $$\phi$$ to TuRBO, tSS-BO, and TabPFN-BO and $$\Lambda$$ to the other four. To compare evaluation policies, the study also adapts the PPAAS and VLM-CAD skip rules and encodings to the same two optimizers, TabPFN-BO and tSS-BO. PPAAS skips the other corners after nominal failure. VLM-CAD stops after a failed nominal DC or operating-point check and uses a penalty of 100. On VCO and PLL it evaluates fully because there is no DC check. Both encodings are also tested inside LEAN’s gates to separate the effect of the gates from that of the objective encoding.

Each run has eight simulator workers and up to eight trials in flight. A run stops after the first design meets every specification or at its time budget. The cost includes all simulations completed by that point. Charging simulations aborted at the end would reduce the overall speedup from 4.3× to an estimated 4.2×. The LDO uses five seeds and the other circuits use three. The loss rises linearly between 1% inside and 1% outside a bound, so a zero loss requires a 1% margin. The gate budget is $$10^{-3}$$ and the feasibility target is $$10^{-4}$$.

For the PPAAS reward, relative deficits are aggregated at the worst corner and clipped to $$[0,1]$$. Inside LEAN’s gates, the adapted reward distinguishes failure at the first gate, failure at a later gate, and passage of all gates. The adapted VLM-CAD penalty fills each unobserved stage with 100. The LDO experiment also pairs the PPAAS gate with the lift to isolate the gate’s contribution.

The main metric is **expected running time (ERT)** to a fully feasible design, in simulator-hours. It divides total simulator-hours across runs by the number of successful runs, estimating cost under restart. With no successful runs the ERT is infinite. Assuming one success yields a lower bound, marked with `+`. A speedup is the baseline ERT divided by the LEAN ERT.

### Savings with Unmodified Optimizers

**Table 3. ERT per optimizer in simulator-hours.** Each cell lists full / LEAN ERT, then the speedup. `n.d.` indicates no successful run in either setting. Ratios use unrounded values.

| Optimizer | Op-amp | LDO | VCO | PLL | DC-DC |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| CMA-ES | 0.9 / 2.2<br>0.4× | 9.9 / 1.3<br>7.6× | 2.5 / 2.7<br>0.9× | 14.8 / 5.5<br>2.7× | 159+ / 31.3<br>≥5.1× |
| NSGA-II | 2.9 / 1.4<br>2.1× | 62.7 / 1.5<br>40.7× | 11.9+ / 9.3<br>≥1.3× | 27.8 / 6.4<br>4.3× | 119 / 134<br>0.9× |
| TuRBO | 1.0 / 0.6<br>1.5× | 5.7 / 0.8<br>7.4× | 1.6 / 0.9<br>1.8× | 34.5 / 5.2<br>6.6× | 158+ / 62.7<br>≥2.5× |
| tSS-BO | 1.4 / 0.9<br>1.5× | 7.9 / 0.8<br>10.0× | 2.5 / 1.5<br>1.7× | 16.7 / 5.1<br>3.3× | 156+ / 161+<br>n.d. |
| MORBO | 1.0 / 0.4<br>2.5× | 9.5 / 0.9<br>10.6× | 3.7 / 0.9<br>4.0× | 12.6 / 5.2<br>2.4× | 155+ / 56.3<br>≥2.8× |
| qLogNParEGO | 0.7 / 1.1<br>0.7× | 14.8 / 3.0<br>4.9× | 9.6 / 1.6<br>6.2× | 16.5 / 4.7<br>3.5× | 157+ / 40.6<br>≥3.9× |
| TabPFN-BO | 1.7 / 0.5<br>3.2× | 7.5 / 0.7<br>11.0× | 1.9 / 1.2<br>1.6× | 11.2 / 5.6<br>2.0× | 157+ / 45.5<br>≥3.4× |
| **All optimizers** | 1.4 / 1.0<br>**1.3×** | 12.6 / 1.3<br>**9.7×** | 3.7 / 1.8<br>**2.0×** | 18.4 / 5.4<br>**3.4×** | 1062 / 65.0<br>**16.4×** |
{: .w-100 }

Over all runs, LEAN reduces simulator-hours by 9.7× on the LDO, with all 35 paired seeds favoring it, and by 3.4×, 2.0×, and 1.3× on the PLL, VCO, and op-amp. On the op-amp, CMA-ES and qLogNParEGO are slower with LEAN, and CMA-ES also uses slightly more time on the VCO. For the four vector optimizers these comparisons include the change from total loss to the lifted vector. The separate replay below holds the objective fixed.

On the DC-DC converter, LEAN succeeds in 13 of 21 runs using six optimizers, compared with one success under full evaluation. Over all circuits, the geometric mean of the unrounded ratios is **4.3×**, with a 95% bootstrap confidence interval of 3.4–4.9×. The bootstrap resamples seeds within optimizer and assumes one success when a resample has none.

Among the DC-DC seed pairs with a success, twelve favor LEAN and none favors full evaluation. With tSS-BO, neither setting succeeds within the budget. Across the other four circuits, the three scalar engines see speedups from 1.5× to 11.0×. The LDO gain holds for each engine across all five paired seeds (one-sided Wilcoxon $$p=0.031$$ per optimizer).

### Where the Savings Come From

The largest savings arise when a cheap early gate stops many designs. On the LDO, 75–94% of trials stop at the second gate, and each trial averages 7–13 of 130 simulations. On the PLL, six short simulations at the first gate stop 86–98% of trials before three lock transients of 46–50 minutes each. VCO trials average 8–10 of 20 simulations. On the DC-DC converter, 34–59% stop at the first gate, reducing the median trial from 1,696 to 691 simulator-seconds. On the op-amp, the hardest checks sit at the third gate after six simulations, limiting the per-trial savings. Additional trials outweigh that benefit for two optimizers.

Wall-clock ERT falls by 1.3×, 5.0×, 1.7×, 1.4×, and 17.7× on the op-amp, LDO, VCO, PLL, and DC-DC converter, respectively. Batch barriers can leave simulators idle and reduce the gain relative to simulator-hours. On the LDO, simulator utilization is 33–47% under gating versus 85–86% under full evaluation.

### Checking Lossless Gating

Latin-hypercube random search proposes the same LDO designs under both policies because it ignores observations. For seed 3 it reaches feasibility on design 159, at 22.7 simulator-hours with full evaluation and 1.1 with gating. The other four seeds require 340–703 trials, beyond the at-most 230 trials that full evaluation completes within its four-hour budget. Replaying 1,604 recorded LDO designs gives identical lifts under both evaluation policies. In fixed candidate order, all seven optimizers propose the same 120 designs for each of five seeds. Median costs range from 45.6–46.3 simulator-hours under full evaluation and 6.0–29.4 under gating. In completion order, NSGA-II, CMA-ES, and MORBO still agree, while the other four diverge within four batches in 19 of 20 runs.

### Comparing PPAAS and VLM-CAD Skip Rules

<figure id="figure-3" class="my-4">
  <img src="/assets/img/publications/lean/sizing-results.png" width="2283" height="657" alt="Across five circuits, curves show the share of runs reaching feasibility versus simulator-hours for LEAN, full evaluation, and two adapted skip rules.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 3.</strong> Fraction of TabPFN-BO and tSS-BO runs that meet every specification. Original skip rules are shown as solid curves, and their encodings inside LEAN’s gates as dashed curves. Shading gives pointwise 80% Wilson confidence intervals.</figcaption>
</figure>

**Table 4. ERT ratios for LEAN against the alternatives.** Results pool TabPFN-BO and tSS-BO runs. Ratios above one favor LEAN.

| Comparison | Op-amp | LDO | VCO | PLL | DC-DC |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full evaluation | 2.1× | 10.4× | 1.6× | 2.6× | ≥3.2× |
| PPAAS rules | 2.0× | 17.1× | 4.9× | 2.4× | ≥3.0× |
| VLM-CAD rules | 1.9× | 20.4× | 2.9× | 2.8× | ≥3.0× |
| <span style="white-space: normal">VLM-CAD penalty, LEAN gates</span> | 1.0× | 2.1× | 1.0× | 1.0× | ≥3.2× |
| <span style="white-space: normal">PPAAS reward, LEAN gates</span> | 5.3× | 2.1× | 0.7× | 1.0× | ≥3.7× |
{: .w-100 }

LEAN’s geometric-mean simulator-hours advantage over the two rules is at least 4.0× overall, with lower bounds of 4.2× over PPAAS and 3.9× over VLM-CAD. Both rules fail on all six DC-DC runs, while LEAN succeeds in three. VLM-CAD stops at most 3% of trials. PPAAS stops 12% on the LDO, 24% on the op-amp, none on the VCO, and 85% on the PLL. Its PLL screening happens after the nominal lock transient. Every PLL run succeeds from the initial design, so the difference comes from screening. On the LDO, using PPAAS’s gate with the lift still costs 9.8× more than LEAN, compared with 17.1× when using its reward.

Under the same gates, the penalty and reward take 1.04× and 1.00× LEAN’s simulator-hours in the paired median on the first four circuits. The ranking still depends on loss scale or on how reward levels map to gates. In the VCO, losses at the second gate exceed a penalty fill of 100, so the penalty prefers the design that stopped earlier in 22% of pairs stopped at different gates. The PPAAS reward puts the hardest op-amp gate in the band of the preceding gate, and two of six runs fail. Neither alternative encoding finds a feasible DC-DC design. The gates account for most of the work saved, and the banded lift provides the gate ordering across circuits and loss scales.

## 5. Conclusion

LEAN turns partial observations from staged verification into bounded objectives for existing sizing engines. Its banded lift ranks designs by how many gates they pass, preserves the optima of designs that pass every gate, and preserves proposals for order-independent batch-synchronous optimizers when both evaluation policies report the same lift. Across five TSMC 28 nm circuits, the framework reduces expected simulator-hours by a geometric mean of 4.3× against full evaluation and by at least 4.0× against the adapted PPAAS and VLM-CAD skip rules.

[Download the full manuscript, proofs, and references (PDF)]({{ '/assets/files/LEAN.pdf' | relative_url }}){: download="LEAN.pdf" } [Download BibTeX]({{ '/assets/files/LEAN.bib' | relative_url }}){: .ms-3 download="LEAN.bib" }
