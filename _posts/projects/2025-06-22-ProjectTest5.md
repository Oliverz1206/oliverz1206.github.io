---
title: 16-bit CMOS PWM Modulator
date: 2025-06-22 10:00:00 +0800
slug: pwm-modulator
categories: [Projects]
tags: [digital IC design, PWM, Cadence Virtuoso]
math: true
description: We designed a two-level 16-bit carry-lookahead adder, reused it for PWM period and pulse-width control, and verified the circuit in Cadence Virtuoso.
image:
  path: /assets/projects/adjustable-pwm-modulator/img/pwm-layout.png
  alt: Full physical layout of the PWM generator, showing repeated bit slices and routing across the approximately 52 by 95 micrometer core.
---

## Abstract

In Fall 2023, we designed a **16-bit pulse-width modulation (PWM) generator** for Duke University's ECE 539 CMOS VLSI Design Methodology course. We built a two-level carry-lookahead adder (CLA) in Cadence Virtuoso and reused it in the counter and both threshold comparators. We laid out and checked the circuit in Calibre, then used two transient simulation sweeps to verify the timing controls. The output ranged from **about 5% to 95% duty cycle at 10 MHz** and from **5.00 MHz down to 0.909 MHz at about 32% duty cycle**.

*Designed by Yunfan Zhang and Yi Tong.*

## 1. Controlling period and pulse width with one counter

We used one 16-bit counter as the time base for both controls. The auto-reload input `ARR` sets the number of clock ticks in a PWM period. The capture/compare input `CCR` sets the number of high ticks. Each clock cycle, the CLA computes the candidate count $$n=q+1$$. Two comparators evaluate that same value in parallel.

- **Period control.** The first comparator evaluates $$n\geq\mathrm{ARR}$$. Its result drives a 16-bit multiplexer that feeds either zero or the incremented count back to the counter register.
- **Pulse-width control.** The second comparator evaluates $$\mathrm{CCR}\geq n$$. A one-bit D flip-flop captures the result on the same clock edge that updates the counter. The PWM pin is driven by this register, so both output transitions are clocked.

With steady settings, output frequency is $$f_{\mathrm{clk}}/\mathrm{ARR}$$ and duty cycle is $$\mathrm{CCR}/\mathrm{ARR}$$. At a **1 GHz input clock**, `ARR = 100` and `CCR = 25` give a **100 ns period** and a **25 ns high pulse**. The output stays high through candidate count 25, goes low when the candidate reaches 26, and the counter wraps to zero when the candidate reaches 100. Changing `CCR` by one changes the high time by one clock tick. To change frequency at a fixed duty cycle, we scale `ARR` and `CCR` together so their ratio stays constant.

<figure class="my-4">
  <img src="{{ '/assets/projects/adjustable-pwm-modulator/img/pwm-schematic.png' | relative_url }}" width="2255" height="1082" alt="Cadence schematic of the PWM modulator. The carry-lookahead adder feeds the reload multiplexer and both threshold comparisons. The counter and PWM output are registered.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 1.</strong> In our top-level schematic, GET1 controls the reload multiplexer and GET2 feeds the PWM output register. Both receive the CLA16 sum.</figcaption>
</figure>

## 2. Designing the two-level carry-lookahead adder

The counter needs its increment and reload decision before the next clock edge. We designed the adder hierarchically so it could compute the carries within four-bit blocks and across block boundaries with two levels of lookahead.

### First level in CLA4

At each bit, an OR gate forms the carry-propagate signal $$p_i=A_i\lor B_i$$ and an AND gate forms the carry-generate signal $$g_i=A_i\land B_i$$. The carry network expands the carry equations into AND and OR terms. For example, the carry into bit 2 is

$$
c_2=g_1\lor(p_1g_0)\lor(p_1p_0c_0).
$$

We used three-input XOR gates to form each sum bit $$s_i=A_i\oplus B_i\oplus c_i$$. The block also exposes two outputs. `Pout` is the AND of all four bit propagates. `Gout` indicates whether the block generates a carry with its carry-in held at zero. These outputs let the next level compute the block's carry behavior directly from its operands.

<figure class="my-4">
  <img src="{{ '/assets/projects/adjustable-pwm-modulator/img/cla4-schematic.png' | relative_url }}" width="2446" height="1654" alt="The CLA4 schematic shows bit propagate and generate gates on the left, parallel carry logic in the center, and four sum XOR gates on the right.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 2.</strong> Our CLA4 schematic separates bit propagate and generate, carry lookahead, and sum generation.</figcaption>
</figure>

### Second level in CLA16

We instantiated four CLA4 blocks and wired their `Pout` and `Gout` signals to a second AND–OR network. This network computes the carries into bits 4, 8, and 12, as well as the final carry-out. For example, with blocks numbered from 0 at the least significant end, the carry into bit 8 is

$$
C_8=G_1\lor(P_1G_0)\lor(P_1P_0C_{\mathrm{in}}),
$$

where $$P_j$$ and $$G_j$$ are now **block** signals. This expression gives the third block its carry input directly from the first two blocks' propagate and generate outputs. The four CLA4 blocks then supply their respective four-bit slices of the 16-bit sum.

<figure class="my-4">
  <img src="{{ '/assets/projects/adjustable-pwm-modulator/img/cla16-schematic.png' | relative_url }}" width="3004" height="1520" alt="Four CLA4 instances are wired to group lookahead logic generating C4, C8, C12, and Cout.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 3.</strong> Our CLA16 schematic routes each four-bit block's propagate and generate outputs to the group carry network below.</figcaption>
</figure>

### Reusing the adder for both threshold comparisons

The incrementer computes $$q+1$$ by tying the second operand low and setting the carry-in high. For each unsigned greater-than-or-equal comparator, we invert operand $$B$$, set the carry-in to one, and take `Cout` from $$A+\overline B+1$$. A high carry-out means there was no borrow, which implements $$A\geq B$$. The two comparator instances use opposite operand order at the top level. The reload path compares the candidate count against `ARR`, while the output path compares `CCR` against the candidate count. The same CLA16 schematic therefore implements all three arithmetic blocks in the PWM datapath.

## 3. Laying out and checking the circuit

We arranged the CLA4 layout in four rows, one per bit, and tiled the CLA16 datapath horizontally in sixteen bit columns. We also laid out the 16-bit multiplexer and D flip-flop bank as repeated bit slices. The integrated PWM block measured **52.14 µm × 95.35 µm** (about **4,972 µm²**) and contained **4,022 instances**.

<figure class="my-4">
  <img src="{{ '/assets/projects/adjustable-pwm-modulator/img/cla16-layout.webp' | relative_url }}" width="1923" height="984" alt="Physical layout of the 16-bit adder with a row of circuitry above sixteen narrow bit columns.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 4.</strong> The CLA16 layout uses one column per bit. The complete PWM layout is shown at the top of the page.</figcaption>
</figure>

In Calibre, the CLA4, CLA16, and complete PWM block each matched their schematics in layout-versus-schematic (LVS) checks. The CLA4 passed design-rule checking (DRC), and the CLA16 and full PWM layout still showed minimum-density violations.

## 4. Testing the arithmetic and PWM output

We wrote a C++ generator to create operand pairs and compute expected sums, carries, and comparison results. In Cadence ADE L, vector files drove the buses and checked outputs in defined time windows. We tested the CLA4's sum and group signals, the CLA16's sum and carry-out, the unsigned comparator, and the multiplexer/register path before integrating them into the PWM testbench.

The captured comparator check flagged one mismatch from 4 to 5 ns. The archived stimulus for that window sets both operands to `0x3333` and gives an expected output of zero. The simulated circuit returned one, which is correct for equality in a greater-than-or-equal comparison.

At the top level, we ran two sweeps with **19 measured settings each**. We extracted frequency from successive rising edges and duty cycle from the fraction of each period that the output stayed high.

| Sweep | What we changed | Simulated output |
| --- | --- | --- |
| Duty cycle | Kept `ARR` at 100 and stepped `CCR` from 5 to 95 | About 5% to 95% at 10 MHz |
| Frequency | Stepped `ARR` from 200 to 1,100 and kept `CCR / ARR` at 0.32 | 5.00 MHz down to 0.909 MHz at about 32% duty cycle |

<figure class="my-4">
  <img src="{{ '/assets/projects/adjustable-pwm-modulator/img/duty-cycle-sweep.png' | relative_url }}" width="1360" height="998" alt="Simulated PWM output with evenly spaced rising edges and progressively wider high pulses as the compare value increases.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 5.</strong> Duty-cycle sweep. The high pulse widens across successive 100 ns periods.</figcaption>
</figure>

<figure class="my-4">
  <img src="{{ '/assets/projects/adjustable-pwm-modulator/img/frequency-sweep.png' | relative_url }}" width="1360" height="998" alt="Simulated PWM output with increasing intervals between rising edges and a roughly constant high-time fraction.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 6.</strong> Frequency sweep. The high pulse and the full period lengthen together as the output frequency falls.</figcaption>
</figure>

The highest input clock we tested in simulation was **1 GHz**. At the reported 10 MHz PWM operating point, the final presentation estimated **15.12 µW** from a supply current of about 12.6 µA at 1.2 V.
