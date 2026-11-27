---
title: Design for Test of PicoRV32 with Siemens Tessent
date: 2025-06-19 14:00:00 +0800
slug: project-2
categories: [Projects]
tags: [Siemens Tessent, design for test, RISC-V]
mermaid: true
description: Siemens Tessent scan insertion, ATPG, and verification for the open-source PicoRV32 core.
image:
  path: /assets/projects/picorv32-dft/img/picorv32-dft-scope.png
  alt: The open-source PicoRV32 core and AXI4-Lite adapter form the design under test. Our Tessent flow inserts scan chains, generates test patterns, and checks the simulated responses.
pin: true
---

## Abstract

We implemented and verified scan-based design for test (DFT) on the open-source `picorv32_axi` design using **Siemens EDA Tessent Shell and Tessent TestKompress**. We added on-chip clock control and Embedded Deterministic Test (EDT) hardware, stitched 60 internal scan chains, and generated stuck-at and transition patterns through automatic test pattern generation (ATPG). With two tester channels in each direction, EDT reduced the reported scan volume by **13.6× for stuck-at** and **15.2× for transition** compared with bypass mode. Tessent reported **99.53%** and **98.46%** test coverage, respectively, for the compressed runs.

## 1. RTL integration and scan insertion

The design under test was the open-source `picorv32_axi` block. The configuration we tested included the processor datapath, Pico Co-Processor Interface (PCPI), fast multiplier, divider, and the adapter that bridges the native memory interface to an AXI4-Lite master. [PicoRV32 upstream repository](https://github.com/YosysHQ/picorv32)

<figure class="my-4">
  <img src="{{ '/assets/projects/picorv32-dft/img/picorv32-architecture.png' | relative_url }}" width="1800" height="945" alt="Simplified architecture of the PicoRV32 AXI design under test, showing the core datapath, PCPI multiplier and divider, and AXI4-Lite master interface.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 1.</strong> Functional architecture of the open-source PicoRV32 AXI configuration used as the design under test.</figcaption>
</figure>

We specified the test clock, scan enable, and EDT update signals in Tessent Shell and generated the EDT and on-chip clock controller (OCC) logic at RTL. When design-rule checks (DRCs) flagged floating nets, we traced the test-control signals from their declared sources to the logic they drove. After synthesizing the instrumented design, we brought the stored DFT definitions into the gate-level scan pass, analyzed the chain configuration, and stitched the scan cells. The resulting chain report gave us the chain count and lengths used for the ATPG setup.

```mermaid
flowchart TB
    accTitle: PicoRV32 test implementation flow
    accDescr: The RTL passes through test logic insertion, synthesis and scan stitching, and ATPG. The final outputs are simulation patterns and test reports.
    rtl["Open-source PicoRV32 AXI RTL"] --> dft["Tessent DRC and EDT/OCC insertion"]
    dft --> scan["Synthesis and scan stitching"]
    scan --> atpg["Stuck-at and transition ATPG"]
    atpg --> sim["Verilog pattern simulation"]
    atpg --> reports["Coverage and scan-volume reports"]
```

## 2. Scan architecture and test compression

We configured **60 internal scan chains** behind **two tester inputs and two tester outputs**. The longest internal chain contained 51 scan cells. In compressed mode, the EDT decompressor expanded the two input streams across the chains, and the compactor combined the chain responses onto the two outputs. Bypass cascaded the same scan cells into two long paths. This gave us a comparison with the scan cells and external channel count held fixed. [Siemens EDA Tessent TestKompress](https://www.siemens.com/en-gb/products/ic/tessent/test/testkompress/)

<figure class="my-4">
  <img src="{{ '/assets/projects/picorv32-dft/img/edt-scan-paths.png' | relative_url }}" width="1800" height="900" alt="EDT mode uses two tester inputs, a decompressor, 60 short scan chains, a compactor, and two tester outputs. Bypass mode reuses the same cells in two long scan paths.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 2.</strong> Scan data paths for the PicoRV32 configuration. The EDT path is based on the architecture in <a href="https://doi.org/10.1109/TCAD.2004.826558">Rajski et al., <cite>Embedded Deterministic Test</cite>, Figure 1</a>.</figcaption>
</figure>

## 3. ATPG setup and fault coverage

We generated stuck-at and transition patterns separately in EDT and bypass modes. The stuck-at patterns captured a settled logic value. The transition patterns had to launch a change and capture the response at speed. For those runs, we enabled fast capture in the OCC setup, declared a 4 ns core clock period, and configured five PLL clock cycles in Tessent's external capture procedure. This let us use the same scan architecture for both fault models with different capture sequences.

In EDT mode, Tessent encoded each test cube through the two input channels. The decompressed stimulus had to set the scan-cell values needed to activate a modeled fault and propagate its effect to an observable point. Tessent graded the resulting pattern set with fault simulation. [Rajski et al., *Embedded Deterministic Test*](https://doi.org/10.1109/TCAD.2004.826558) · [Siemens EDA on ATPG fault simulation](https://blogs.sw.siemens.com/eda-support/2025/02/04/simulation-debug-capabilities-of-atpg-a-method-to-check-the-values-simulated/)

| Fault model | Test coverage | Fault coverage |
| --- | ---: | ---: |
| Stuck-at | 99.53% | 95.22% |
| Transition | 98.46% | 96.63% |

*Coverage reported by Tessent for the two-channel EDT configuration.*

Test coverage excludes Tessent's untestable (UT) class from the denominator. Fault coverage uses the full modeled fault population. Tessent uses the separate ATPG-untestable (AU) class for faults for which it could not generate a detecting pattern under the applied constraints.

## 4. Gate-level pattern verification

We exported parallel Verilog testbenches to check capture responses without running through each serial shift. For the serial exports, we set Tessent to sample two patterns per type so we could inspect scan loading, clock switching, capture, and unloading cycle by cycle. The testbench compared the enabled output bits with their expected fault-free values and reported mismatches by pattern, cycle, and pin.

<figure class="my-4">
  <img src="{{ '/assets/projects/picorv32-dft/img/scan-fault-detection.png' | relative_url }}" width="1800" height="810" alt="Scan test sequence showing shift in with scan enable high, capture with scan enable low, shift out with scan enable high, and comparison against the expected response. Stuck-at testing samples settled logic, while transition testing launches a change and captures at speed.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 3.</strong> Serial scan sequence used to apply the Tessent-generated patterns and check the response.</figcaption>
</figure>

When a response differed, we used the reported pattern and cycle to locate it in the waveform, then checked `scan_en`, the test clocks, and the EDT update signal to identify the active test phase. Figure 4 shows the pattern counter restarting around 4.3 µs as the sequence moves from repeated load and shift activity into launch and capture.

<figure class="my-4">
  <img src="{{ '/assets/projects/picorv32-dft/img/tessent-atpg-waveform.png' | relative_url }}" width="2879" height="1719" alt="Tessent-generated patterns in simulation, showing fast and slow clocks, scan enable, EDT clock and update signals, and the transition from shift to launch activity.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 4.</strong> Gate-level simulation of Tessent-generated patterns on PicoRV32. Select the image to inspect the signal names and timing at full size.</figcaption>
</figure>

## 5. Scan-volume results

The Tessent scan-volume reports count scan-cell loads or unloads and include chain-test patterns. We calculated each reduction factor by dividing the bypass volume by the EDT-enabled volume for the same fault model.

<figure class="my-4">
  <img src="{{ '/assets/projects/picorv32-dft/img/scan-volume-comparison.png' | relative_url }}" width="1800" height="810" alt="EDT reduces stuck-at scan volume from 1.371 million to 0.101 million and transition scan volume from 5.110 million to 0.335 million scan-cell loads or unloads.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 5.</strong> Scan data volume reported by Tessent for the two-channel EDT and bypass runs.</figcaption>
</figure>

| Fault model | Scan mode | Shift cycles per load | Scan loads | Total scan volume |
| --- | --- | ---: | ---: | ---: |
| Stuck-at | Bypass | 1,530 | 448 | 1,370,880 |
| Stuck-at | EDT | 69 | 732 | 101,016 |
| Transition | Bypass | 1,529 | 1,671 | 5,109,918 |
| Transition | EDT | 69 | 2,431 | 335,478 |

Both compressed runs required more scan loads. Their shorter shift sequence more than offset that increase, reducing scan volume by **13.6× for stuck-at** and **15.2× for transition**. For example, the compressed stuck-at run used **2 channels × 69 shift cycles × 732 loads = 101,016**.

## 6. EDT configuration sweep

We varied the EDT channel count and scan-chain length settings to see whether fewer loads or shorter shifts would reduce the total stuck-at scan volume.

| EDT channels | Shift cycles per load | Scan loads | Total scan volume |
| ---: | ---: | ---: | ---: |
| 2 | 69 | 732 | **101,016** |
| 2 | 57 | 893 | 101,802 |
| 3 | 54 | 689 | 111,618 |
| 3 | 66 | 593 | 117,414 |

The three-channel run with 54 shift cycles used fewer cycles per load and fewer loads than the best two-channel run. Its total volume was still 10.5% higher because each shift cycle moved data on a third channel. The **two-channel, 69-cycle configuration** therefore had the lowest stuck-at scan volume in the sweep and is the one we used for the bypass comparison.
