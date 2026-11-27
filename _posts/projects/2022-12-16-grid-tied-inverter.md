---
title: 2.4 kW Single-Phase Grid-Tied Inverter
date: 2022-12-16 00:00:00 +0800
categories: [Projects]
tags: [power electronics, grid-tied inverters, digital control, PLECS, MATLAB]
math: true
compact_figures: true
description: A 600 V, 2.4 kW grid-tied full bridge designed from first principles and verified in PLECS, from unipolar PWM and ripple sizing to a 10 kHz digital current loop and cascaded DC-link regulation.
image:
  path: /assets/projects/grid-tied-inverter/img/cascaded-switching-model.webp
  alt: The PLECS switching model with a four-IGBT bridge, grid filter, PWM modulator, and cascaded voltage and current loops.
  card_fit: contain
---

I designed and simulated a **2.4 kW single-phase full-bridge inverter** to interface a 600 V DC source with a 240 V RMS, 50 Hz grid. This was my individual project for Power Electronic Application and Control at the University of Nottingham Ningbo China. I sized the grid inductor and DC-link capacitor, derived both feedback plants, cross-checked the current controller in MATLAB, and built the averaged and switching models in PLECS. I then used the switching model to examine bidirectional current tracking, PWM harmonics, and the response of the DC link to changes in source current.

At rated export, the switching model showed **0.4285 A peak-to-peak current ripple** in the design-critical interval and **1.22% grid-current THD** with the continuous current controller. The 10 kHz digital controller reproduced the positive and negative power steps. With the DC-link loop closed and 4 A of source current, the converter exported approximately **2.4 kW**, and the bus had about **1.0 V peak-to-peak ripple at 100 Hz**.

| Design parameter | Value |
| --- | ---: |
| Nominal DC link | 600 V |
| AC grid | 240 V RMS, 50 Hz |
| Rated transfer | 2.4 kW |
| Rated grid current | 10 A RMS |
| PWM and sampling | 10 kHz |
| AC ripple limit | 0.5 A p-p |
| DC ripple limit | 1.0 V p-p |
| Inductor loss budget | 12 W (0.5%) |

## 1. Sizing the grid interface and checking rated power

### Sizing L and its series resistance

The unipolar full bridge switches between adjacent output levels within each half-cycle. Over an effective ripple interval of $$1/(2f_{\mathrm{sw}})$$, let $$d=\lvert\overline{v}_{\mathrm{inv}}\rvert/V_{\mathrm{dc}}$$. Holding the grid voltage and average current nearly constant over that interval gives

$$
\Delta i_{\mathrm{pp}} \simeq
\frac{V_{\mathrm{dc}}d(1-d)}{2 f_{\mathrm{sw}}L}.
$$

The maximum occurs at $$d=0.5$$, when the magnitude of the average bridge voltage passes **300 V**. Applying the 0.5 A ripple limit gives $$L=600/(8\times10{,}000\times 0.5)=15\,\mathrm{mH}$$. The rated grid current is $$2{,}400/240=10\,\mathrm{A}_{\mathrm{RMS}}$$. I translated the 12 W loss budget into an equivalent winding resistance of $$R=12/10^2=0.12\,\Omega$$.

### Establishing the inverter voltage command

I set the grid voltage as the phasor reference and chose an in-phase grid current for zero commanded reactive power. At 2.4 kW export, the resistor adds **1.2 V** in phase with the grid, and the inductor adds **47.12 V** in quadrature. The resulting inverter command is

$$
\begin{aligned}
\underline V_{\mathrm{inv}}
&=\underline V_{\mathrm{g}}+(R+j\omega_{\mathrm{g}} L)\underline I_{\mathrm{g}} \\
&=241.2+j47.12 \\
&=245.76\angle 11.05^\circ\ \mathrm{V}_{\mathrm{RMS}}.
\end{aligned}
$$

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/grid-interface-phasor.webp' | relative_url }}" width="1188" height="258" alt="Series L–R interface and phasors showing the inverter voltage leading the grid voltage.">
  <figcaption class="text-muted small mt-2">The grid-interface equivalent circuit and the rated-export phasor construction. <span>(Report fig. 1)</span></figcaption>
</figure>

I applied that command to a controlled voltage source in the averaged PLECS model. The grid absorbed **2.4 kW** after the startup transient. The current reached approximately **14.1 A peak**, with the voltage and current aligned in steady state. This provided an open-loop reference point for the later switching model.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/averaged-open-loop-power.webp' | relative_url }}" width="1057" height="428" alt="Averaged-model grid power settles at 2.4 kW.">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/averaged-grid-voltage-current.webp' | relative_url }}" width="1057" height="843" alt="Averaged grid voltage and current overlap in phase. The lower scope shows the current on its own scale.">
  <figcaption class="text-muted small mt-2">Rated open-loop operation in the averaged model. The power settles at 2.4 kW, and the current and grid voltage are in phase. <span>(Report fig. 3–4)</span></figcaption>
</figure>

## 2. Continuous current control in the averaged model

### Deriving the plant and choosing the PI gains

From $$L\,\mathrm{d}i_{\mathrm{g}}/\mathrm{d}t+Ri_{\mathrm{g}}=v_{\mathrm{inv}}-v_{\mathrm{g}}$$, the voltage-to-current plant is $$G_i(s)=1/(0.015s+0.12)$$. The PI controller $$C_i(s)=K_p+K_i/s$$ gives an open-loop gain of $$\mathcal L_i=C_iG_i$$. Closing the negative-feedback loop gives the characteristic polynomial

$$
\begin{aligned}
D_i(s)&=Ls^2+(R+K_p)s+K_i \\
      &=L\bigl(s^2+2\zeta\omega_n s+\omega_n^2\bigr).
\end{aligned}
$$

I matched coefficients for a damping ratio of $$\zeta=0.7$$ and a natural frequency of $$f_n=500\,\mathrm{Hz}$$.

$$
\begin{aligned}
K_p&=2\zeta\omega_n L-R=65.853, \\
K_i&=\omega_n^2 L=148{,}044.066.
\end{aligned}
$$

The MATLAB root-locus design gave $$65.827(s+2249)/s$$, close to the analytic $$65.853(s+2248.09)/s$$. I used the calculated gains in PLECS.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/current-loop-block-diagram.webp' | relative_url }}" width="884" height="175" alt="Current controller drives the inverter command while the grid voltage enters as a subtractive disturbance ahead of the RL plant.">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/current-loop-root-locus.webp' | relative_url }}" width="1198" height="723" alt="MATLAB root locus with the damping lines and frequency contour used to select the current-loop poles.">
  <figcaption class="text-muted small mt-2">The current-loop plant and MATLAB root locus. The marked pole pair is near the intersection of the damping-ratio and natural-frequency targets. <span>(Report fig. 6–7)</span></figcaption>
</figure>

### Checking current-loop poles and phase margin

The continuous averaged model places the poles at

$$
\begin{aligned}
s_{1,2}&=-\zeta\omega_n\pm j\omega_n\sqrt{1-\zeta^2} \\
       &\simeq -2199\pm j2244\ \mathrm{rad/s}.
\end{aligned}
$$

The transient envelope has a time constant of $$1/(\zeta\omega_n)$$, or **0.455 ms** on a 20 ms grid cycle. The PI also introduces a zero at $$-K_i/K_p\simeq-2248\,\mathrm{rad/s}$$ in the reference-to-current transfer function. This zero affects the shape of the transient.

At unity loop gain, the PI magnitude equals the magnitude of the grid-filter impedance. The loop phase at that frequency gives the phase margin.

$$
\begin{aligned}
K_p^2+\frac{K_i^2}{\omega_c^2}&=R^2+(\omega_c L)^2,\\
\phi_m&=180^\circ+\angle\mathcal L_i(j\omega_c).
\end{aligned}
$$

The crossover is approximately **770 Hz**, with **65.2° phase margin** in the continuous averaged model. This crossover provides a reference for evaluating delay in the sampled implementation.

### Testing power export and import

The model computes the signed current reference from the power command and a sine wave synchronized to the simulated grid.

$$
i_{\mathrm{ref}}(t)=\frac{\sqrt{2}\,P^\star}{V_{\mathrm{g,RMS}}}\sin(\omega_{\mathrm{g}}t).
$$

At 3 s and 6 s, I stepped the export command to **+1.2 kW** and then **+2.4 kW**. I repeated the test at **−1.2 kW** and **−2.4 kW** for import. The half- and full-power commands correspond to current magnitudes of 5 A and 10 A RMS. In both directions the simulated current followed the new reference quickly on the line-cycle timescale.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/averaged-current-model.webp' | relative_url }}" width="1264" height="553" alt="Averaged controlled-source model with power measurement, a signed current-reference generator, and PI feedback.">
  <figcaption class="text-muted small mt-2">Averaged PLECS implementation, with the power-to-current reference generator and PI controller alongside the electrical model. <span>(Report fig. 10)</span></figcaption>
</figure>

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/averaged-export-power-steps.webp' | relative_url }}" width="1076" height="435" alt="Averaged export power steps from zero to 1.2 kW and then 2.4 kW.">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/averaged-current-tracking.webp' | relative_url }}" width="1221" height="608" alt="Actual and commanded current at positive half power and full power, with approximately 7 A and 14 A peak currents.">
  <figcaption class="text-muted small mt-2">Grid power and steady-state current tracking at half and full export. <span>(Report fig. 11–12)</span></figcaption>
</figure>

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/averaged-export-current-steps.webp' | relative_url }}" width="1007" height="468" alt="Actual and reference current during the zero-to-half and half-to-full export steps.">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/averaged-import-current-steps.webp' | relative_url }}" width="982" height="468" alt="Actual and reference current during the zero-to-half and half-to-full import steps.">
  <figcaption class="text-muted small mt-2">Averaged current-loop response around the two command changes. The upper row is export, and the lower row is import. <span>(Report fig. 14–15)</span></figcaption>
</figure>

### Separating reference tracking from grid disturbance rejection

The grid voltage enters with a minus sign at the plant input. With sensitivity $$S_i=(1+\mathcal L_i)^{-1}$$ and complementary sensitivity $$T_i=\mathcal L_i S_i$$, the two paths are

$$
\begin{aligned}
I_{\mathrm{g}}(s)&=T_i(s)I_{\mathrm{ref}}(s)\\
                 &\quad-G_i(s)S_i(s)V_{\mathrm{g}}(s),\\[2pt]
T_i(s)&=\frac{K_ps+K_i}{D_i(s)},\\[2pt]
G_i(s)S_i(s)&=\frac{s}{D_i(s)}.
\end{aligned}
$$

The PI gives $$S_i(0)=0$$, so it rejects a constant voltage disturbance in this model. At **50 Hz**, the calculated sensitivity magnitude is about **1.0%**. With the current reference set to zero, the finite loop gain at the line frequency leaves a residual current set by the grid voltage and closed-loop impedance.

$$
\underline I_{\mathrm{g},\,P^\star=0}
=-\frac{\underline V_{\mathrm{g}}}{R+j\omega_{\mathrm{g}}L+C_i(j\omega_{\mathrm{g}})}.
$$

Evaluating the expression gives **0.51 A RMS**, or **0.72 A peak**, at about **−98°** relative to the grid voltage. That agrees with the amplitude and near-quadrature phase in the averaged PLECS trace. The same disturbance contributes to the tracking deviation at nonzero power, where it is a larger fraction of the half-power current.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/zero-command-grid-current.webp' | relative_url }}" width="976" height="468" alt="Zero current reference with a roughly 0.7 A peak residual. Separate traces show the phase difference between grid current and voltage.">
  <figcaption class="text-muted small mt-2">Zero command in the averaged model. A residual line-frequency current persists and is nearly in quadrature with the grid voltage. <span>(Report fig. 13)</span></figcaption>
</figure>

## 3. DC-link sizing and outer-loop design

### Buffering the twice-line-frequency power

With unity power factor, sinusoidal grid voltage and current produce instantaneous power $$p_{\mathrm{g}}(t)=P[1-\cos(2\omega_{\mathrm{g}}t)]$$. In the lossless sizing model, a constant DC input at power $$P$$ leaves a periodic energy imbalance at twice the line frequency.

$$
\begin{aligned}
\frac{\mathrm dE_C}{\mathrm dt}&=P\cos(2\omega_{\mathrm g}t),\\
\Delta E_{C,\mathrm{pp}}&=\frac{P}{\omega_{\mathrm g}}.
\end{aligned}
$$

Linearizing $$E_C=\tfrac12 C V_{\mathrm{dc}}^2$$ around 600 V converts this 100 Hz energy excursion to a voltage-ripple requirement.

$$
\begin{aligned}
\Delta V_{\mathrm{pp}}&\simeq \frac{P}{\omega_{\mathrm{g}}C V_{\mathrm{dc}}}, \\
C&=\frac{2400}{(2\pi\times 50)(600)(1.0)} \\
 &=12.732\,\mathrm{mF}.
\end{aligned}
$$

I used the energy state $$x=V_{\mathrm{dc}}^2$$ to derive the outer plant. In the line-cycle-averaged power balance, $$\dot x=\alpha(P_{\mathrm{dc}}-P_{\mathrm{ac}})$$, with $$\alpha=2/C$$. Positive $$P_{\mathrm{ac}}$$ draws energy from the bus. The transfer from net charging power to $$x$$ is $$G_v(s)=\alpha/s=157.08/s$$. I defined $$x^\star=V_\star^2$$ with $$V_\star=600\,\mathrm V$$. The compensator acts on the squared-voltage difference $$x-x^\star$$, so a voltage above the target increases the export command and discharges the bus.

### Setting the outer-loop dynamics

I targeted an outer-loop natural frequency of **50 Hz**, one tenth of the inner-loop target, and a damping ratio of **0.7**. Assuming the inner loop delivers the commanded average AC power, I used a lag compensator $$C_v(s)=k(s+a)/(s+b)$$. With the zero set to $$-a=-1000\,\mathrm{rad/s}$$, matching the characteristic polynomial gives

$$
\begin{aligned}
D_v(s)&=s^2+(b+\alpha k)s+\alpha ka,\\
k&=\frac{\omega_v^2}{\alpha a},\\
b&=2\zeta_v\omega_v-\alpha k.
\end{aligned}
$$

These choices give $$C_v(s)=(0.6283s+628.32)/(s+341.13)$$ and nominal poles at $$-220\pm j224\,\mathrm{rad/s}$$. The setpoint and input-power disturbance paths share the same characteristic denominator in the reduced model.

$$
\begin{aligned}
\frac{X(s)}{X^\star(s)}&=\frac{\alpha k(s+a)}{D_v(s)},\\[3pt]
\frac{X(s)}{P_{\mathrm{dc}}(s)}&=\frac{\alpha(s+b)}{D_v(s)}.
\end{aligned}
$$

The first transfer function describes a setpoint change at fixed input power. The second describes how a DC-side power disturbance moves the bus at a fixed setpoint. Its nonzero DC gain predicts the voltage offset observed during sustained power export.

The standalone averaged voltage loop settled near **600 V** after a startup overshoot. I also connected the voltage controller, power-to-current conversion, and current loop in an averaged cascade. That archived cascade uses a separate plant variant with numerator **314.159**, twice the nominal energy-plant value. I treat that model as a check of the loop interconnection. The final switching model includes the calculated physical capacitance.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/dc-link-loop-block-diagram.webp' | relative_url }}" width="900" height="169" alt="DC-voltage control diagram with a squared reference, a voltage compensator, and the net-power-to-squared-voltage integrator.">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/averaged-dc-link-startup.webp' | relative_url }}" width="1210" height="487" alt="The standalone averaged voltage loop rises from zero, overshoots, and settles at 600 V.">
  <figcaption class="text-muted small mt-2">The nominal squared-voltage feedback model and its averaged startup response. <span>(Report fig. 16, 18)</span></figcaption>
</figure>

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/averaged-cascade-model.webp' | relative_url }}" width="1269" height="594" alt="Averaged cascade schematic with squared-voltage feedback, a power-to-current reference, and a PI current loop.">
  <figcaption class="text-muted small mt-2">The averaged cascade connects the DC-voltage controller to the inner current reference and electrical model. This schematic is the archived plant variant. <span>(Report fig. 19)</span></figcaption>
</figure>

## 4. Implementing and validating the switching bridge

### Checking the PWM command at rated power

I replaced the averaged voltage source with four IGBTs and antiparallel diodes, driven by two half-bridge modulators. The legs receive opposite half-amplitude references and use a **10 kHz** carrier. The line-to-line output takes the levels $$-V_{\mathrm{dc}},0,+V_{\mathrm{dc}}$$. For a normalized command $$m=v_{\mathrm{inv}}^\star/V_{\mathrm{dc}}$$ within the linear PWM range, the leg duties and average bridge voltage are

$$
\begin{gathered}
d_A=\frac{1+m}{2}, \qquad d_B=\frac{1-m}{2},\\[2pt]
\overline v_{\mathrm{inv}}=V_{\mathrm{dc}}(d_A-d_B)=v_{\mathrm{inv}}^\star.
\end{gathered}
$$

The rated command reaches a peak modulation index of **0.579**. This duty relation explains the near-unity gain from voltage command to average bridge voltage used in the current-loop model.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/full-bridge-pwm-subsystems.webp' | relative_url }}" width="1259" height="284" alt="PLECS signal chain showing opposite reference commands for the two half-bridge PWM subsystems.">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/full-bridge-switching-model.webp' | relative_url }}" width="1191" height="689" alt="Four-IGBT bridge with antiparallel diodes, an RL grid interface, a sinusoidal command, and power and voltage measurements.">
  <figcaption class="text-muted small mt-2">The full-bridge and half-bridge PWM subsystems, followed by the open-loop switching model with its 600 V source and grid filter. <span>(Report fig. 22–23)</span></figcaption>
</figure>

I applied the original phasor command to the PWM input. The switching-period average of the output tracked the approximately **348 V peak** sinusoidal command, and the average grid power reached **2.4 kW**, matching the rated operating point of the controlled-source model.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/pwm-average-voltage-tracking.webp' | relative_url }}" width="1098" height="443" alt="Reference and switching-period-averaged bridge voltage trace the same 50 Hz sinusoid.">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/switching-open-loop-power.webp' | relative_url }}" width="1076" height="436" alt="Grid power of the open-loop switching bridge settles near 2.4 kW.">
  <figcaption class="text-muted small mt-2">Open-loop switching validation. The average bridge voltage follows the modulator reference and grid power settles near 2.4 kW. <span>(Report fig. 24–25)</span></figcaption>
</figure>

### Checking spectral content and worst-region current ripple

The bridge-voltage FFT showed the **50 Hz** fundamental and a first switching cluster around **20 kHz**, twice the leg carrier frequency. The zoom resolves sidebands spaced by **100 Hz** around that cluster. The higher effective ripple frequency is the reason the inductor sizing uses a half-carrier interval.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/bridge-voltage-spectrum.webp' | relative_url }}" width="1104" height="421" alt="Bridge-voltage spectrum with switching clusters near 20, 40, 60, and 80 kHz.">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/bridge-voltage-sidebands.webp' | relative_url }}" width="880" height="377" alt="Fourier zooms show the 50 Hz fundamental and sidebands around the 20 kHz switching cluster.">
  <figcaption class="text-muted small mt-2">Bridge-voltage Fourier spectrum and zooms around 50 Hz and 20 kHz. <span>(Report fig. 26–27)</span></figcaption>
</figure>

I inspected the grid-current trace near the **300 V** crossing predicted by the inductor calculation. The recorded cursor-window minimum and maximum were **10.5421 A** and **10.9706 A**, giving **0.4285 A peak-to-peak**, or **0.0715 A** below the 0.5 A limit in that interval.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/grid-current-ripple.webp' | relative_url }}" width="1064" height="428" alt="Zoom on the triangular current ripple superimposed on the rising line-frequency current.">
  <figcaption class="text-muted small mt-2">Simulated grid-current ripple near the predicted worst region. The plotted quantity is current in amperes. <span>(Report fig. 29)</span></figcaption>
</figure>

## 5. Comparing continuous and 10 kHz digital control

### Continuous controller on the switching bridge

I ran the same two bidirectional power-step sequences with the continuous PI driving the full bridge. The line-frequency current followed its reference in both directions, with switching ripple superimposed on the trace. I also recorded current THD at the three steady-state export commands.

| Power target | Current target | THD |
| --- | ---: | ---: |
| 0 kW | 0 A RMS | ≈24% |
| +1.2 kW | 5 A RMS | 2.44% |
| +2.4 kW | 10 A RMS | 1.22% |

The high idle THD is normalized to the small residual fundamental at zero command. The approximately twofold drop between half and full power is consistent with the fundamental current doubling while the relative ripple contribution falls.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/switching-current-thd.webp' | relative_url }}" width="1165" height="474" alt="THD plateaus near 24 percent, 2.44 percent, and 1.22 percent as the export command increases.">
  <figcaption class="text-muted small mt-2">Current THD from the continuous PI switching run. The brief spikes coincide with the power-step transitions. <span>(Report fig. 32)</span></figcaption>
</figure>

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/continuous-export-current-steps.webp' | relative_url }}" width="1172" height="607" alt="Switching-model current and continuous-controller reference during both positive power steps.">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/continuous-import-current-steps.webp' | relative_url }}" width="1187" height="616" alt="Switching-model current and continuous-controller reference during both negative power steps.">
  <figcaption class="text-muted small mt-2">Continuous PI current tracking with switching enabled. Export is on top and import is below. The original scope ordinates in these current-step panels carry a voltage label. Both traces are grid current and reference current in amperes. <span>(Report fig. 33–34)</span></figcaption>
</figure>

### Implementing the digital PI

I sampled at the **10 kHz** PWM carrier rate, giving $$T_s=100\,\mu\mathrm{s}$$ and a sampling-to-natural-frequency ratio of **20**. Applying the bilinear transform $$s=(2/T_s)(z-1)/(z+1)$$ to the same continuous PI gives

$$
\begin{aligned}
C_i(z)&=\frac{b_0+b_1z^{-1}}{1-z^{-1}},\\
b_0&=K_p+\frac{K_iT_s}{2}\simeq73.2556,\\
b_1&=-K_p+\frac{K_iT_s}{2}\simeq-58.4512.
\end{aligned}
$$

Writing $$e[k]=i_{\mathrm{ref}}[k]-i_{\mathrm g}[k]$$, the PLECS transfer-function block has an equivalent incremental form for the voltage command.

$$
u[k]=u[k-1]+b_0 e[k]+b_1 e[k-1].
$$

### Checking the sampled poles and switching response

An analytical check models the voltage command as constant between samples. Applying a zero-order hold to the averaged RL plant gives the sampled command-to-current transfer function.

$$
\begin{aligned}
a_d&=e^{-RT_s/L}\simeq0.99920,\\
b_d&=\frac{1-a_d}{R}\simeq0.006664\ \mathrm{A/V},\\
G_{i,d}(z)&=\frac{b_d}{z-a_d}.
\end{aligned}
$$

Combining this plant with the digital PI gives the sampled closed-loop characteristic equation

$$
\begin{aligned}
0&=(z-a_d)(z-1)+b_d(b_0z+b_1)\\
 &\simeq z^2-1.5110z+0.60968.
\end{aligned}
$$

The nominal sampled poles are $$0.7555\pm j0.1972$$, with magnitude **0.781**, inside the unit circle. This calculation assumes an ideal hold with no extra sample of delay. A hypothetical one-sample delay would contribute **27.7° of phase lag** at the 770 Hz continuous crossover, from $$\omega_c T_s$$.

I used the discrete controller with the same bridge and power-step timings in the switching simulation. The averaged grid power reached both positive and negative plateaus, and the transient current waveforms remained close to the continuous implementation at the plotted timescale.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/digital-bidirectional-power-steps.webp' | relative_url }}" width="1078" height="530" alt="Digital PI switching results show grid power steps to plus and minus 1.2 kW and 2.4 kW in separate runs.">
  <figcaption class="text-muted small mt-2">Digital current control reproduces both power sequences. The left panel shows export and the right panel shows import. <span>(Report fig. 36)</span></figcaption>
</figure>

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/digital-export-current-steps.webp' | relative_url }}" width="1008" height="507" alt="Discrete-controller current and reference at the zero-to-half and half-to-full export steps.">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/digital-import-current-steps.webp' | relative_url }}" width="1016" height="507" alt="Discrete-controller current and reference at the zero-to-half and half-to-full import steps.">
  <figcaption class="text-muted small mt-2">Digital PI current tracking at the two step times. Export is on top and import is below. The waveforms are currents in amperes. <span>(Report fig. 38)</span></figcaption>
</figure>

## 6. Regulating the DC link under changing source power

### From an ideal DC source to a precharged bus

For the final switching simulation, I replaced the stiff 600 V supply with the **12.732 mF** capacitor in parallel with a controllable current source representing a PV or storage interface. The capacitor starts at **600 V**. This model uses the continuous voltage and current controllers. With the source current at **0 A**, the steady-state bus remained close to its precharged setpoint, with about **0.06 V peak-to-peak ripple**.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/zero-input-dc-link-ripple.webp' | relative_url }}" width="1102" height="450" alt="DC-link voltage spans roughly 599.97 to 600.03 V with zero DC input current.">
  <figcaption class="text-muted small mt-2">DC-link waveform with the bus initially charged to 600 V and the DC source current set to zero. <span>(Report fig. 40)</span></figcaption>
</figure>

### Comparing the source-current steps with the energy model

I increased the DC source current from **0 to 2 A at 3 s** and from **2 to 4 A at 6 s**. Those commands correspond to nominal input powers of 0, 1.2, and 2.4 kW at 600 V. At an operating point $$(V_0,I_0)$$, linearizing the physical input power $$P_{\mathrm{dc}}=V_{\mathrm{dc}}i_s$$ gives

$$
\begin{aligned}
\widehat P_{\mathrm{dc}}&=V_0\widehat i_s+I_0\widehat v_{\mathrm{dc}}\\
                        &=V_0\widehat i_s+\frac{I_0}{2V_0}\widehat x.
\end{aligned}
$$

A 2 A input step therefore causes an immediate **1.2 kW** power change from the first term at 600 V. The second term accounts for the change in input power as the bus voltage moves. I compared the averaged bus trace from the switching model with the reduced energy model. The switching-model average rose more slowly. In the reduced loop, commanded AC power enters the energy balance directly. In the full model, the inner current loop first changes the grid current, and cycle averaging smooths the resulting power change.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/dc-source-step-voltage.webp' | relative_url }}" width="1163" height="569" alt="Switching-model bus voltage near 3 s and 6 s, showing the two source-current step responses and their ripple envelopes.">
  <figcaption class="text-muted small mt-2">Raw DC-link voltage at the 0-to-2 A and 2-to-4 A input steps. The 100 Hz ripple grows with exported power. <span>(Report fig. 42)</span></figcaption>
</figure>

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/dc-link-predicted-vs-simulated.webp' | relative_url }}" width="1194" height="569" alt="Predicted and averaged switching-model DC-link voltage overlaid at both source-current steps.">
  <figcaption class="text-muted small mt-2">Predicted bus voltage versus the averaged switching-model voltage for the two source-current steps. <span>(Report fig. 43)</span></figcaption>
</figure>

### Separating steady-state offset from ripple

The outer compensator has finite DC gain, $$C_v(0)\simeq1.842\,\mathrm{W/V^2}$$. A steady export command therefore requires a positive squared-voltage error. Equating input and output power in the lossless averaged model gives

$$
C_v(0)\bigl(V_\infty^2-V_\star^2\bigr)=V_\infty I_s.
$$

The positive-voltage solution predicts a mean bus offset of **+0.54 V at 2 A** and **+1.09 V at 4 A**. The latter is consistent with the reported **approximately +1.1 V** mean shift. The 100 Hz ripple sits on top of that offset. In the 4 A steady-state run it was **about 1.0 V peak-to-peak**, at the design limit to the precision of the recorded trace. Grid power settled near **2.4 kW**.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/rated-dc-link-ripple.webp' | relative_url }}" width="1187" height="605" alt="Ten periods of 100 Hz DC-link ripple about a mean of approximately 601.1 V.">
  <img src="{{ '/assets/projects/grid-tied-inverter/img/rated-cascaded-grid-power.webp' | relative_url }}" width="1138" height="530" alt="Grid power from the full-current cascaded switching model settles near 2.4 kW.">
  <figcaption class="text-muted small mt-2">Rated operation of the cascaded switching model. The bus varies from roughly 600.6 to 601.6 V, and the grid receives approximately 2.4 kW. <span>(Report fig. 44–45)</span></figcaption>
</figure>

The averaged models established the operating point and gave me equations for the two control loops. The switching model exposed the ripple, spectral clusters, and bus transients that those averaged equations smooth over. The validation used a prescribed grid phase, ideal switching timing, and a lumped inductor loss model. The figures come from my December 2022 coursework report, with original figure numbers shown in brackets. The additional frequency-domain, sampled-pole, and DC operating-point calculations use the parameters in the archived PLECS models.
