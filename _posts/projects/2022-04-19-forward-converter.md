---
title: 50 W Forward Converter with Type III Voltage Control
date: 2022-04-19 00:00:00 +0800
categories: [Projects]
tags: [power electronics, feedback control, PCB design]
math: true
description: A 100 kHz, 50 W isolated forward converter with custom magnetics, Type III voltage regulation, and an adjustable current limit.
image:
  path: /assets/projects/forward-converter/img/converter-prototype.webp
  alt: The assembled forward converter PCB with its transformer, output inductor, and hand-wound toroidal gate-drive transformer.
---

Our group designed and built an isolated **10 V, 5 A two-switch forward converter** operating nominally at **100 kHz**. I sized the magnetics and PCB traces and derived the small-signal model for the feedback loop. We built Type I and Type III compensators and compared them on the same hardware. The Type III prototype held the output near **10 V** at both tested load endpoints.

## Power-stage design

### Following the current through the converter

Both primary MOSFETs turn on together and apply the rectified bus voltage to the isolation transformer. On the secondary, one Schottky diode passes current into the output inductor. When the MOSFETs turn off, the other Schottky diode carries the inductor current while two primary clamp diodes return the transformer's magnetizing energy to the input. The reset interval needs approximately as many volt-seconds as the on interval, which sets the ideal duty-cycle ceiling at **50%**.

### Keeping enough time for transformer reset

We developed three models in PLECS. In the ideal **36 V DC** model, I used the averaged relation $$V_o \simeq D\,V_{\mathrm{in}}(N_2/N_1)$$ to choose a **7:5** primary-to-secondary ratio at a nominal duty cycle near 40%. The nonideal DC model added **90 mΩ** MOSFET on-resistance, the secondary diodes' **0.36 V** forward offset and **60 mΩ** series resistance, winding and leakage terms, and output-capacitor ESR. In that model, holding duty fixed as the load changed from **2 Ω to 8 Ω** raised the output from about **10 V to 10.5 V**.

The AC model added a bridge rectifier, **two 1,000 µF input capacitors in parallel**, and **1.5 mH** of source inductance. The rectified bus varied from **33.74 V to 39.46 V**. The original ratio ran out of duty-cycle headroom at low line, so we changed it to **13:10**. With measured magnetics in that model, the four line and load corners required **36.1% to 46.4%** duty to reach 10 V. The worst case, **46.43%** at low line and full load, exceeded the **45%** limit we designed around for the UC3524. We moved to **12:10**, and a follow-up simulation in my logbook required roughly **30–38%** duty. The earlier fixed-duty AC step below still shifted the output by about **2 V**, which gave us a concrete reason to close the voltage loop.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/forward-converter/img/open-loop-load-step.png' | relative_url }}" width="1205" height="306" alt="Open-loop PLECS trace showing the output voltage rise at the 2-to-8-ohm load change at 0.1 seconds with fixed PWM duty.">
  <figcaption class="text-muted small mt-2">A load step at 0.1 s shifts the simulated output while the duty cycle stays at 46.43%.</figcaption>
</figure>

### Designing the output LC filter and magnetics

**Inductor.** At the **1 A** discontinuous-conduction boundary, the inductor current falls to zero and rises to twice its average, giving a **2 A peak-to-peak** target. During the off interval the ideal inductor voltage is $$-V_o$$ for $$(1-D)/f_s$$ seconds. Applying $$v_L=L\,\mathrm{d}i_L/\mathrm{d}t$$ with the ideal DC duty ratio of **0.389** gives

$$
\begin{aligned}
\Delta I_L &= \frac{V_o(1-D)}{L f_s},\\[2pt]
L &= \frac{(10\,\mathrm{V})(1-0.389)}
           {(100\,\mathrm{kHz})(2\,\mathrm{A})}\\
  &\approx 30.55\,\mu\mathrm{H}.
\end{aligned}
$$

I repeated the calculation at high line for the 13:10 AC model and obtained **33.52 µH**. That PLECS model used our measured **32.2 µH** and **60 mΩ** of inductor series resistance.

**Output capacitor.** The area of the positive half of the triangular capacitor current is $$\Delta Q=\Delta I_L/(8 f_s)$$. With **100 mV** allotted to the capacitive ripple, I chose

$$
\begin{aligned}
C &\simeq \frac{\Delta I_L}{8 f_s\,\Delta V_C}\\
  &= \frac{2\,\mathrm{A}}{8(100\,\mathrm{kHz})(0.10\,\mathrm{V})}\\
  &= 25\,\mu\mathrm{F}.
\end{aligned}
$$

The capacitor's series resistance $$R_C$$ introduces an additional ripple component with peak-to-peak magnitude $$\Delta V_{\mathrm{ESR}}\simeq R_C\Delta I_L$$, so I retained ESR in the electrical and control models.

**Windings.** The 12:10 design put the inductor target near **34.6 µH**. I used a **1 mm** core gap and **97.1 mm²** effective core area to calculate **17 turns**. A 4–6 A triangular current at full load gave about **5.03 A RMS**. I sized the total copper from **6 A/mm²** and used parallel **0.10 mm** strands to limit skin-effect losses at 100 kHz. For the main transformer I checked magnetizing current and calculated about **0.18 T** of flux swing from worst-case volt-seconds before winding it. Measurements on the 13:10 transformer gave **436 µH** of magnetizing inductance and **0.8 µH** of leakage inductance.

## Hardware implementation and bring-up

### Laying out the power board in KiCad

I sized the primary and 5 A output traces with current and temperature-rise estimates for **1 oz copper**, using **2 mm** and **2.5 mm** widths on the respective power paths. We placed the rectifier, MOSFETs, transformer, and output LC stage on the main board and brought voltage feedback back to the control board through a separate connector. The PCB included probe connections at the rectifier output, transformer primary, and both gate channels so we could debug the power and control stages during bring-up.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/forward-converter/img/power-stage-pcb-layout.png' | relative_url }}" width="611" height="611" alt="KiCad PCB layout with the rectifier and MOSFET gate drive on the left, transformer and output inductor footprints in the middle, and load and feedback connectors on the right.">
  <figcaption class="text-muted small mt-2">Power-stage PCB layout with dedicated connections for feedback and probe signals.</figcaption>
</figure>

### Driving both MOSFETs at 100 kHz

The two MOSFETs needed simultaneous gate pulses referenced to their own source terminals. I chose **4.3 kΩ** and **1 nF** for the UC3524 oscillator near **200 kHz** because each alternating output runs at half that rate. A TC4425 drove a hand-wound **1:1:1** pulse transformer. With a **1 µF** coupling capacitor, I calculated that at least **253 µH** of magnetizing inductance would keep the resonance below **10 kHz**. The worst-case flux check brought the winding to **16 turns of 0.30 mm wire** per winding. Winding the three wires together improved their coupling. The KiCad gate circuits used **10 V Zener clamps**, **120 Ω** series gate resistors, and **10 kΩ** gate-to-source discharge resistors.

### Checking the gate drive and transformer reset

We started at fixed duty, obtaining about **10 V from a 35 V DC input** before connecting the feedback loop. The primary voltage reversed at turn-off and returned to near zero after reset. The report notes that the return took longer than the ideal model predicted and attributes that difference to diode switching. The traces from the Type III bench test show aligned gate pulses near **106 kHz**.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/forward-converter/img/mosfet-gate-drive.png' | relative_url }}" width="702" height="480" alt="Oscilloscope capture of the two MOSFET gate-to-source voltages. The yellow and cyan pulses have aligned rising and falling edges at approximately 106 kHz.">
  <figcaption class="text-muted small mt-2">Measured gate-to-source voltages at the two MOSFETs. From the group final report.</figcaption>
</figure>

## Closed-loop voltage regulation

### Balancing ripple rejection and loop stability

I averaged the transformer secondary voltage over a switching period and linearized it about the input voltage $$V_{g0}$$ and duty ratio $$D_0$$. With turns ratio $$n=N_2/N_1$$, the small-signal drive entering the output filter is $$n(V_{g0}\hat d+D_0\hat v_g)$$. I modeled the filter as a series inductor feeding the load $$R_L$$ in parallel with the capacitor and its series resistance $$R_C$$. The filter transfer function follows from the impedance divider

$$
\begin{aligned}
G_f(s) &= \frac{1+sR_CC}{1+a_1s+a_2s^2},\\[2pt]
a_1 &= \frac{L}{R_L}+R_CC,\\
a_2 &= LC\left(1+\frac{R_C}{R_L}\right).
\end{aligned}
$$

The load damps the LC poles, and the numerator gives an ESR zero at $$s=-1/(R_CC)$$. With **43 µH**, **11.3 µF**, and **13 mΩ** ESR in my logbook model, $$f_{\mathrm{LC}}\simeq 1/(2\pi\sqrt{LC})$$ was **7.22 kHz**. The final Type III switching model in PLECS used **47 µH and 11 µF**.

A **33 kΩ / 11 kΩ** divider scaled 10 V to **2.5 V**, so the sense gain was $$\alpha=0.25$$. If $$K_{\mathrm{PWM}}$$ maps control voltage to duty and $$G_c(s)$$ is the compensator, the loop gain and closed-loop line-to-output transfer function are

$$
\begin{aligned}
K_m &= \alpha K_{\mathrm{PWM}} n V_{g0},\\
T(s) &= K_m G_c(s)G_f(s),\\[2pt]
\frac{\hat v_o(s)}{\hat v_g(s)}
    &= \frac{n D_0\,G_f(s)}{1+T(s)}.
\end{aligned}
$$

At **100 Hz**, $$G_f$$ is close to unity, so $$1/(1+T)$$ explains the feedback's rejection of rectifier ripple relative to the open-loop response. Near **100 kHz**, the charge-ripple and ESR calculations explain the main switching-ripple terms.

### Turning the compensator calculations into hardware

- **Type I.** I placed the integrator crossover near **0.72 kHz**, a tenth of the LC resonance. With the input resistor fixed, I solved for the feedback capacitor from the required integrator gain. The logbook's breadboard used **2.7 kΩ and 100 nF**. The archived Type I PLECS model uses **3.6 kΩ and 56 nF**.
- **Type II.** I also modeled an integrator with one lead zero and one high-frequency pole, placing crossover near the LC resonance in the early MATLAB design. The final report and bench comparison focused on Type I and Type III.
- **Type III.** I evaluated the plant phase at the target crossover and used the K-factor method to calculate the phase boost needed for **60°** of margin. I placed two zeros below crossover and two poles above it, then fixed one resistor and solved for the rest of the op-amp network. With standard parts, the input was **330 Ω** in parallel with a series **8.2 Ω / 100 nF** branch. The feedback was **1.2 nF** in parallel with a series **750 Ω / 47 nF** branch.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/forward-converter/img/analog-compensator-circuits.png' | relative_url }}" width="862" height="666" alt="Hand-drawn Type I and Type III op-amp compensators showing the output voltage divider, input networks, and feedback component values.">
  <figcaption class="text-muted small mt-2">My bench schematics for the two compensation networks. The control-board jumper selected fixed duty, Type I, or Type III through the same PWM and gate-drive chain.</figcaption>
</figure>

An early Type III breadboard test at a crossover near ten times the LC resonance showed inductor ringing. We lowered crossover to **27.7 kHz**, about **3.83 times** the resonance. Some ringing remained on the breadboard, so we tracked down intermittent connections and reseated them before transferring the compensators to the control board. At the selected crossover, the report's model gave a **60° phase margin** and **25.4 dB gain margin**. The modeled 100 Hz loop gain rose from **7.15** with Type I to **92.41** with Type III, explaining the stronger rejection of input ripple.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/forward-converter/img/type-iii-bode.jpg' | relative_url }}" width="612" height="525" alt="Type III open-loop Bode plot with a 60 degree phase margin and a 25.4 dB gain margin.">
  <figcaption class="text-muted small mt-2">Modeled open-loop response of the selected Type III compensator. From the group final report.</figcaption>
</figure>

### From PLECS to the bench

We repeated the **2 Ω to 8 Ω** load step in closed-loop PLECS simulations and checked regulation on the assembled prototype at both endpoints. Both controllers regulated near 10 V in simulation. The Type III prototype also held near **10 V** at both tested loads. The final report recorded duty cycling between approximately **32% and 39%** across its bench checks.

- **100 Hz at full load.** Type III reduced the simulated ripple from **200 mV to 18 mV** compared with Type I, about an 11-fold reduction. The Type III prototype measured approximately **30 mV**.
- **Nominal 100 kHz at full load.** Both models predicted **160 mV** of periodic switching ripple. The Type III bench estimate was approximately **165 mV**, below the **200 mV** ripple target. The scope also captured narrow spikes at switching edges.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/forward-converter/img/switching-ripple.png' | relative_url }}" width="704" height="480" alt="Oscilloscope capture with output ripple in yellow and the PWM timing signal in cyan. Narrow spikes align with switching edges.">
  <figcaption class="text-muted small mt-2">Type III switching ripple on the bench. The report's 165 mV estimate describes the ripple between switching spikes. The scope's 260 mV peak-to-peak reading includes those spikes.</figcaption>
</figure>

The report identified probe ground-loop inductance and the interaction of MOSFET capacitance with stray inductance as possible contributors to the spikes. Shorter high-current loops were a layout improvement the team identified after comparing the scope traces with the model.

## Protection, thermal analysis, and digital control

### Estimating semiconductor losses and temperature

We built an electrothermal PLECS model for the **IRF530N-series MOSFETs** and **MBRB3030CTLG Schottky diodes**. We took the conduction-loss curves from the device data and estimated MOSFET switching energy from the overlap of voltage and current, using approximately **200 ns** edges from our measurements. I modeled the MOSFET's heat path using about **2.15 °C/W** from junction to case, **0.5 °C/W** at the interface, and **4 °C/W** from heatsink to ambient. I estimated the aluminum heatsink's thermal capacitance from its volume, density, and specific heat. With a **25 °C** ambient in the thermal simulation, the logbook shows a MOSFET at about **38 °C** and the modeled semiconductor loss trace settling near **6.4 W**.

### Making the current limit tolerate switching noise

On the first attempt, switching noise interfered with the UC3524's current-limit input when we fed it directly from the **ACS712** Hall-effect sensor circuit. We rebuilt the limiter as a separate board with an op-amp and adjustable gain. Below the set current, a diode isolated that path from the voltage feedback node. Above the threshold, the diode let the current-sense signal pull up the node, so the existing voltage loop backed off the duty cycle. In a PLECS sweep, the converter held about **10 V** until the current reached the demonstration limit of roughly **1 A**. After that, the current stayed nearly constant as output voltage fell. We also demonstrated the revised limiter on the prototype.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/forward-converter/img/current-limit-load-sweep.png' | relative_url }}" width="1030" height="628" alt="Annotated PLECS load sweep showing load resistance falling, the output current leveling off near 1 amp, and the output voltage decreasing after current limiting begins.">
  <figcaption class="text-muted small mt-2">Current-limit simulation from my logbook. The middle and bottom traces show the transition from voltage regulation to current limiting.</figcaption>
</figure>

### Prototyping digital PWM control

We prototyped an **STM32** voltage controller that drove the TC4425 from a hardware PWM output. A **33 kΩ / 11 kΩ** divider and **100 nF** shunt capacitor conditioned the sensed output. **TIM2** triggered a 12-bit ADC conversion at **10 kHz**. In the conversion callback, the code calculated the error relative to the **2.5 V** sense target, applied a proportional correction around a nominal compare value of **135 counts**, and clamped the result to **0–162 counts** before writing **TIM1**. The firmware could regulate the output on the bench. Steady-state error remained with proportional control, and the final report identified integral action as the next change.
