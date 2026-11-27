---
title: Doppler Speed Measurement and CPLD Display
date: 2022-04-15 00:00:00 +0800
categories: [Projects]
tags: [embedded systems, CPLD, RS-485]
math: true
description: An HB100 Doppler speed measurement prototype with an analog front end, STM32 frequency estimation, and an external CPLD display over half-duplex RS-485.
image:
  path: /assets/projects/doppler-speed-measurement/img/doppler-bench-prototype.webp
  alt: The STM32 Discovery board, analog front end, and fan used during Doppler bench testing.
---

We built a speed measurement prototype that conditions the **HB100** radar signal, estimates radial speed on an **STM32**, and shows the result on the Discovery board's LCD. I designed the analog front end and implemented two frequency-estimation methods. To support an external readout, I also designed the Verilog state machine for an **XC2C64A CPLD** display board that receives bytes, checks parity, and echoes valid data over half-duplex **RS-485**.

## Radar signal conditioning

### Designing the beat-frequency band-pass filter

The HB100 produced only tens of millivolts on the bench, and noise near the comparator threshold could produce false edges. The radar beat frequency is $$f_D=2 f_{\mathrm{TX}}v_r/c$$, where $$v_r$$ is radial speed. With the HB100's **10.525 GHz** carrier, a **4–60 km/h** speed target translates into about **78–1,170 Hz**. I cascaded a first-order high-pass and a second-order low-pass to set both corners and get a steeper roll-off above the band.

**High-pass and DC bias.** Two **40 kΩ** resistors biased the signal at **2.5 V** from the single 5 V supply. The **100 nF** coupling capacitor and the bias network's **20 kΩ** Thévenin resistance form the first-order high-pass. Taking the supply as AC ground gives

$$
\begin{aligned}
f_{\mathrm{HP}} &= \frac{1}{2\pi (R_a\parallel R_b)C_{\mathrm{ac}}}\\
&= \frac{1}{2\pi(20\,\mathrm{k}\Omega)(100\,\mathrm{nF})}\\
&\approx 79.6\,\mathrm{Hz}.
\end{aligned}
$$

**Gain and low-pass.** I set the non-inverting amplifier's nominal gain to $$1+51/3.3\simeq 16.45$$ V/V. From the unity-gain Sallen–Key circuit below, I matched the denominator to the standard two-pole form $$1+s/(Q\omega_0)+(s/\omega_0)^2$$. The cutoff design variables are

$$
\begin{aligned}
f_0 &= \frac{1}{2\pi\sqrt{R_1 R_2 C_1 C_2}},\\[3pt]
Q &= \frac{\sqrt{R_1 R_2 C_1 C_2}}{C_1(R_1+R_2)}.
\end{aligned}
$$

I targeted $$Q=1/\sqrt{2}$$ for a Butterworth response. I selected the available **100 nF** and **220 nF** capacitors, solved for the two resistors, and rounded them to **1.2 kΩ** and **680 Ω**. Those values give $$f_0\simeq1.188\,\mathrm{kHz}$$ and $$Q\simeq0.713$$.

In LTspice, the combined gain and filter stages peaked near **24 dB** and were about **3 dB down** at the two target frequencies. On the bench, the soldered circuit's −3 dB corners were **72 Hz and 1.26 kHz**, covering the target band.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/doppler-speed-measurement/img/radar-front-end-schematic.png' | relative_url }}" width="1263" height="448" alt="LTspice schematic showing the AC coupling and bias network, amplifier, second-order low-pass filter, and Schmitt trigger from left to right.">
  <figcaption class="text-muted small mt-2">My LTspice model of the radar front end. The filtered node feeds the ADC path, and the Schmitt trigger gives the timer path digital edges.</figcaption>
</figure>

### Calibrating the front end on the bench

After soldering, we measured the bias at about **2.54 V** and found that the amplifier gain differed from the model. We fitted trimmers to set the gain and align the comparator reference with the actual bias. I designed the Schmitt trigger for about **100 mV** of hysteresis, which we checked on the oscilloscope from the difference between the rising and falling thresholds. The comparator's high level could exceed the STM32 GPIO range, so we added a divider and verified that the STM32 recognized the pulses. We scaled the analog output separately for the ADC input.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/doppler-speed-measurement/img/hb100-comparator-waveforms.png' | relative_url }}" width="800" height="480" alt="Oscilloscope capture of the front end with the HB100 connected. The analog signals are cyan and magenta, and the comparator's digital output is yellow.">
  <figcaption class="text-muted small mt-2">Bench capture with the HB100 connected. The comparator turns the conditioned analog signal into edges that the STM32 can time. From my individual report.</figcaption>
</figure>

## Speed estimation on the STM32

I implemented timer-triggered ADC sampling at **10 kS/s**. The firmware used CMSIS-DSP to find the dominant bin and converted its frequency to radial speed for the Discovery board's LCD and the PC serial output. The **4,096-sample** FFT gave **2.44 Hz** bin spacing. Collecting one frame took about **410 ms**, and the LCD updated about **twice per second** in our demonstration.

To update the display sooner, I implemented a comparator and timer path. GPIO interrupts timed the low pulse, and the firmware doubled that interval to estimate the period. This removed the FFT frame delay and brought the display to about **10 updates per second** in the same setup. The edge-timing estimate relied on the comparator waveform having approximately 50% duty cycle.

A fan gave us a moving target, but its varying Doppler return made it a poor reference for measuring error. We injected a known tone before the filter to check the frequency-to-speed calculation under controlled conditions. The logbook records about **0.3 m/s error** relative to the speed represented by that tone.

## External display over RS-485

The STM32's serial output provided an interface for a separate two-digit display. I worked through the board interfaces for the XC2C64A, including its **1.8 V core and 3.3 V I/O**, the regulator divider, current-limiting resistors for the LED segments, and the connections for the external oscillator and JTAG. The assembled CPLD board passed the oscillator and LED bench checks.

### Timing the reply on a half-duplex bus

The external display takes a byte from the STM32 over RS-485 and decodes it to two hexadecimal digits. The UART logic divides the **1.8432 MHz** oscillator by two, giving **16 clock ticks per bit at 57,600 baud**. I separated state transitions from the registers that hold received data, count ticks, and drive the transceiver. The receiver qualifies a start bit after eight low ticks and samples subsequent bits at 16-tick intervals, near their centers. A shift register assembles the eight data bits and the parity bit.

On the half-duplex link, an immediate echo could begin while the STM32 was still switching from transmit to receive. I added five idle bit periods, about **87 µs**, before the CPLD sent the reply's start bit. I kept incoming bits in a temporary register until the parity check passed. A frame with a parity error leaves the display unchanged and suppresses the echo.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/doppler-speed-measurement/img/uart-receiver-timing.png' | relative_url }}" width="922" height="419" alt="An annotated receiver timing sketch shows the UART input, state transitions, and the 8-tick and 16-tick sampling intervals.">
  <figcaption class="text-muted small mt-2">My receiver timing sketch traces the start-bit check, data sampling, and stop state.</figcaption>
</figure>

1. **Idle.** Listen on the bus and qualify the low start bit.
2. **Receive.** Shift in the data and parity bits one bit period apart.
3. **Check.** Confirm the stop level and parity before updating the two digits.
4. **Reply.** Enable the RS-485 driver, wait through the idle interval, then echo the byte and release the bus.

### Verifying the timing and device fit

The UART testbench sent both correct and deliberately incorrect parity bits. I used Xilinx ISim to inspect the display value, RS-485 driver enable, and transmit line together. In the trace below, the valid byte **`0x46`** reaches the display register before the reply begins. Xilinx ISE fitted the UART, parity logic, and two-digit decoder into **59 of 64 macrocells** on the XC2C64A.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/doppler-speed-measurement/img/uart-isim-waveforms.png' | relative_url }}" width="1094" height="413" alt="ISim waveforms show the received value changing to hexadecimal 46, followed by transceiver enable and the UART transmit signal.">
  <figcaption class="text-muted small mt-2">ISim capture from my logbook. The transceiver enable changes before the first transmit edge, leaving an idle interval for turnaround.</figcaption>
</figure>

## Designing a fifth-order high-pass for 50 Hz rejection

I extended the filter design work with a simulated unity-gain high-pass filter targeting a **100 Hz cutoff** and at least **30 dB** rejection at **50 Hz**. With positive attenuation measured relative to the passband, the Butterworth response gives

$$
A(f)=10\log_{10}\!\left[1+(f_c/f)^{2N}\right].
$$

At **50 Hz**, the ratio $$f_c/f$$ is two. Requiring $$A(50\,\mathrm{Hz})\ge 30\,\mathrm{dB}$$ gives

$$
\begin{aligned}
2^{2N} &\ge 10^3-1=999,\\
N &\ge \frac{\log_{10}(999)}{2\log_{10}(2)}
     \simeq 4.982.
\end{aligned}
$$

This gave a minimum order of **five**. With $$p=s/(2\pi f_c)$$, the normalized transfer function has numerator $$p^5$$ and denominator

$$
\begin{aligned}
D(p)&=(1+p)D_1(p)D_2(p),\\
D_1(p)&=1+1.618p+p^2,\\
D_2(p)&=1+0.618p+p^2.
\end{aligned}
$$

The linear factor gave the first-order RC stage. The quadratic factors gave the two Sallen–Key stages with $$Q_1\simeq0.618$$ and $$Q_2\simeq1.618$$.

I wrote a C++ component search that enumerated standard capacitor pairs, solved for the resistors from the cutoff and quality factor, and recalculated both after substituting E24 values. To demonstrate passband amplification, I set the first stage's op-amp feedback for **10× gain (20 dB)**. This kept the first-order RC pole in place and used one fewer op-amp than the version with a dedicated amplifier.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/doppler-speed-measurement/img/fifth-order-high-pass-bode.png' | relative_url }}" width="1400" height="522" alt="LTspice Bode plot of the fifth-order high-pass filter. Magnitude markers show minus 10.08 dB at 50 Hz, 17.03 dB at 100 Hz, and 20.00 dB at 170 Hz.">
  <figcaption class="text-muted small mt-2">LTspice response of the fifth-order filter. Gain reaches 20.00 dB in the passband and is 17.03 dB at 100 Hz. The 50 Hz gain of −10.08 dB gives about 30.08 dB of rejection relative to the passband.</figcaption>
</figure>
