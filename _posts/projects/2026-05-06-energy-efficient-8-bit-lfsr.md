---
title: Energy-Efficient 8-bit Fibonacci LFSR
date: 2026-05-06 00:00:00 +0800
categories: [Projects]
tags: [digital IC design, low-power circuits, HSPICE]
math: true
description: A transistor-level 8-bit LFSR evaluated in HSPICE with the 10 nm PTM FinFET model. At 0.50 V, 1 GHz, and 25 °C, it draws 1.381 fJ per cycle.
image:
  path: /assets/projects/energy-efficient-8-bit-lfsr/img/hspice-waveform.png
  alt: HSPICE waveforms for the clock and outputs Q0–Q2 at 0.50 V, a 0.5 ns clock period, and 25 °C.
---

[Download the full project report (PDF)]({{ '/assets/files/LFSR-Project-Report.pdf' | relative_url }}){: download="LFSR-Project-Report.pdf" }

## Abstract

I designed a maximal-length 8-bit Fibonacci linear feedback shift register (LFSR) and evaluated it in HSPICE using the 10 nm Predictive Technology Model (PTM) for low-power FinFETs. I compared four flip-flop topologies under a common testbench that accounted for the clock driver, feedback logic, and loaded outputs over 1,024 cycles. At 0.75 V, 1 GHz, and 25 °C, the clock-load-reduced flip-flop (CRFF) saved **15.3%** in total energy relative to the transmission-gate flip-flop (TGFF) baseline. Roughly 90% of that difference came from the clock driver. I then merged the feedback XOR tree into a four-input transmission-gate circuit and used a voltage, clock-period, and temperature sweep to select an operating point. At **0.50 V and 1 GHz**, the final design passed the sequence check at 0 °C, 25 °C, and 70 °C and drew **1.381 fJ per cycle at 25 °C**.

## 1. Design objective

The Digital Integrated Circuit Design course at Shanghai Jiao Tong University set two requirements for this project. The register had to generate a 255-state sequence at each tested temperature, and the design objective was to minimize the energy drawn by the complete circuit over 1,024 cycles. In the testbench, a two-stage fanout-of-four (FO4) clock buffer drives all eight stages, and each register output drives a capacitor equivalent to four minimum-sized inverter inputs.

Each output changes state on about half the cycles of a maximal-length sequence. The clock buffer drives the clock inputs of all eight flip-flops every cycle, and four tapped outputs also drive the XOR network. I evaluated flip-flop energy in the complete register to capture these loads under the actual sequence.

The register core, feedback XOR, and clock buffer use separate supply sources in the testbench. I integrated the power delivered by each supply and by the input clock source over the same 1,024-cycle window. The sum gives total circuit energy, which I divided by 1,024 to obtain energy per cycle. The energy required to drive the output capacitors is included in the register supply measurement.

## 2. Circuit and testbench

### Feedback and state sequence

In the delay-polynomial convention, the Fibonacci feedback polynomial is $$1 + x^4 + x^5 + x^6 + x^8$$. At each active clock edge, stages 1 through 7 take the preceding stage's output. Stage 0 takes the XOR of four tap outputs.

$$
D_0 = Q_7 \oplus Q_5 \oplus Q_4 \oplus Q_3, \qquad D_i = Q_{i-1} \quad (1 \le i \le 7).
$$

With this primitive polynomial, a nonzero seed visits all $$2^8 - 1 = 255$$ nonzero states before repeating. An all-zero seed feeds zero back into the chain and stays there. The transistor-level testbench sets an initial condition with Q0 high and the other outputs low. For the sweep, the waveform checker uses the first observed state to establish the sequence, requires that state to be nonzero, and checks the remaining samples against the recurrence.

### Establishing the output load

The minimum inverter also defines the reference load. I fixed the NMOS at one fin and swept the PMOS from one to six fins. The one-fin PMOS gave the closest high-to-low and low-to-high propagation delays, at 4.236 ps and 4.467 ps respectively. I used that one-fin NMOS and one-fin PMOS inverter as the sizing reference.

To model the load, I matched the delay of a capacitor-loaded inverter path to that of a reference path driving a 32× inverter input. The closest match was 2.27 fF. Dividing by 32 and multiplying by four gave **0.284 fF** for the FO4-equivalent capacitor on each LFSR output. Using the same capacitor and clock buffer across the experiments made it possible to compare changes to the register and feedback circuits under a consistent load.

## 3. Circuit-level optimization

### Choosing the flip-flop

I first characterized TGFF, LiRFF, REFF, and CRFF as standalone cells, then changed only the flip-flop topology across the four baseline LFSRs. The clock driver, capacitive output loads, and balanced tree of two-input transmission-gate XORs were held fixed. In the standalone test, TGFF had the lowest total source energy at 1.502 fJ, followed by CRFF at 1.723 fJ. In the register comparison, I examined the separate supply measurements to see how Su et al.'s 23-transistor CRFF, which has three clock-controlled devices per cell, affected clock-driver energy. [Original CRFF paper](https://doi.org/10.1109/JSSC.2024.3510098)

| Flip-flop | Clock-driver energy (fJ) | Total energy (fJ) | Energy per cycle (fJ) |
| --- | ---: | ---: | ---: |
| TGFF | 1,488 | 4,081 | 3.985 |
| LiRFF | 2,604 | 14,090 | 13.76 |
| REFF | 1,088 | 3,831 | 3.741 |
| CRFF | 922.6 | **3,456** | **3.375** |
{: style="margin-inline: auto" }

*Table 1. Baseline Fibonacci LFSRs at 0.75 V, 1 GHz, and 25 °C. Clock-driver and total energies are measured over 1,024 cycles.*

The CRFF design consumed **15.3% less total energy** than the TGFF design. The two register cores drew 2,205 fJ and 2,278 fJ respectively, while their clock drivers drew 922.6 fJ and 1,488 fJ. The clock driver alone accounted for about 90% of the total difference. The waveform below shows the clock and all eight outputs of the CRFF baseline as the state propagates through the register.

<figure class="my-4">
  <img src="{{ '/assets/projects/energy-efficient-8-bit-lfsr/img/baseline-waveform.png' | relative_url }}" width="1314" height="720" alt="HSPICE traces show the clock and outputs Q0 through Q7 of the baseline CRFF Fibonacci LFSR.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 1.</strong> Simulated clock and register outputs of the CRFF-based Fibonacci baseline. Adapted from Figure 4 of the project report.</figcaption>
</figure>

### Reducing the feedback energy

The baseline XOR tree restores its intermediate pairwise XOR results before combining them. I merged the tree into a balanced four-input transmission-gate XOR, with the pairwise results kept as internal nodes and a buffer at the final output. At the same operating point, feedback energy fell from **307.9 fJ to 200.1 fJ** over 1,024 cycles, a 35% reduction. Core energy rose slightly, from 2,205 fJ to 2,223 fJ, while clock-driver energy stayed near 923 fJ. The net savings brought the complete circuit from 3,456 fJ to 3,366 fJ, a 2.6% reduction.

### Testing alternative topologies and device sizes

I built a CRFF-based Galois LFSR to see whether distributing the XOR operations along the shift path would reduce the energy of centralized feedback. The two designs had the same 255-cycle period and shared the flip-flop topology, output loads, and clock driver. The Galois circuit drew 3,463 fJ over 1,024 cycles, compared with 3,456 fJ for the original Fibonacci baseline. Its feedback logic used 310.3 fJ, compared with 307.9 fJ in the Fibonacci circuit, and the two clock drivers drew the same energy to the reported precision.

The sizing experiments targeted two parts of the CRFF. First, I doubled the fin count of the output inverter transistors M22 and M23 on either all four tapped stages or just Q3 and Q5. These stages see the extra capacitance of the XOR inputs. Second, I separately doubled the fin count of M16 and M17 on the internal data path of all eight stages. Across the four trials, total energy rose to between 3,391 and 3,498 fJ, compared with 3,366 fJ for the minimum-sized design with the merged XOR. The register core accounted for most of the increase. These measurements favored minimum sizing at the tested 1 ns period.

I also tested a hybrid in which a TGFF captured the feedback XOR result at Q0 and the other seven stages used CRFFs. The hybrid lowered feedback energy from 200.1 to 188.2 fJ, but the clock driver drew 993.6 fJ instead of 922.7 fJ. Total energy rose to 3,434 fJ. The final design therefore uses eight minimum-sized CRFFs with the merged XOR.

## 4. Voltage, frequency, and temperature sweep

The final circuit was simulated from 0.45 to 0.75 V in 0.05 V steps and at clock periods of 0.5, 0.75, 1.0, 1.25, and 1.5 ns. Each voltage and period combination was tested at 0 °C, 25 °C, and 70 °C, for 105 runs in total. HSPICE sampled the eight output voltages halfway through each cycle. The Python checker converted these samples to bits at half the supply voltage and compared the sequence with the expected state updates. A voltage and period combination qualified when it passed at all three temperatures.

### Timing at low supply voltage

At 0.45 V, the 0 °C run failed at every tested clock period. The 1 ns runs at 25 °C and 70 °C passed at the same supply, so the 25 °C result alone would have missed the cold-temperature failure. At 25 °C and a 0.5 ns period, the first sequence mismatch appeared in cycle 3. The output waveforms in Figure 2 are consistent with insufficient settling time at that operating point. Raising the supply to 0.50 V at the same temperature and clock period restored the correct sequence across the 1,024-cycle run. That run is shown in the cover waveform.

<figure class="my-4">
  <img src="{{ '/assets/projects/energy-efficient-8-bit-lfsr/img/low-voltage-failure.png' | relative_url }}" width="1314" height="720" alt="HSPICE traces of the clock and eight register outputs at 0.45 V, 25 °C, and a 0.5 ns clock period, where the LFSR failed its sequence check.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 2.</strong> The LFSR fails the sequence check at 0.45 V, 25 °C, and a 0.5 ns clock period. From Figure 6 of the project report.</figcaption>
</figure>

### Selecting the operating point

At a fixed 1 ns period and 25 °C, reducing the supply from 0.75 V to 0.50 V lowered energy per cycle from 3.288 to 1.381 fJ. At 0.50 V and 25 °C, changing the clock period across the full tested range moved energy per cycle only from 1.374 to 1.385 fJ. Average power changed much more, from 2.748 µW at 0.5 ns to 0.923 µW at 1.5 ns. This is consistent with switching energy dominating the measurement. A slower clock performs fewer state updates per second, while the energy spent on each update stays nearly constant at the same supply voltage.

At 0.50 V, both the 0.5 ns and 1 ns runs passed the sequence check at all three tested temperatures. I selected **0.50 V and a 1 ns period** as a 1 GHz operating point with more time for the outputs to settle between clock edges. At 25 °C, it drew 1.381 fJ per cycle, equivalent to 1.381 µW average power at 1 GHz.

| Temperature | Result | Energy per cycle (fJ) |
| --- | --- | ---: |
| 0 °C | Pass | 1.376 |
| 25 °C | Pass | **1.381** |
| 70 °C | Pass | 1.393 |
{: style="margin-inline: auto" }

*Table 2. HSPICE results for the selected operating point of 0.50 V and 1 GHz.*

## 5. Conclusion

Accounting for the shared clock driver reversed the energy ranking of TGFF and CRFF in this LFSR. The energy breakdown then identified the feedback XOR as a target for local optimization, while the cycle-by-cycle sequence check determined which voltage and clock-period settings qualified. Within the tested 10 nm PTM simulations, supply voltage had the largest effect on energy per cycle, and 0.50 V was the lowest tested supply that passed at all three temperatures.
