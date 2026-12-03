---
title: Transistor Amplifiers | 偏置、中频增益与频率响应
date: 2026-12-02 00:03:00 +0800
note_order: 30
slug: transistor-amplifier-design
categories: [Notes, "Circuits & Electronics", "Analogue Circuits"]
tags: [notes, eeee3102, bjt, small-signal, frequency-response, miller-effect]
description: 从直流偏置和小信号参数出发，比较六种单管放大拓扑，分析耦合与旁路电容决定的低频截止、Miller 效应与共射共基结构决定的高频截止，并完成 2N3904 单级与两级共射放大器的设计与仿真核对。
math: true
---

这篇笔记整理自我在 UNNC 四年级修读的 **EEEE3102 Analogue Electronics** 课程的晶体管放大器部分。设计一个放大器有固定的顺序：先确定直流工作点，确认晶体管处在放大区；再在工作点附近线性化，求中频增益和输入、输出电阻；最后找出限制带宽的电容，确定低频和高频截止。运放内部的差分对、电流镜和电路噪声见[运放结构与噪声篇]({% link _posts/notes/circuits-electronics/analogue-circuits/2026-12-02-eeee3102-op-amp-and-noise.md %})。

## 晶体管放大器
{: #transistor }
### 直流偏置与小信号参数

**BJT。** 对发射极串电阻的 NPN，设 $$R_1$$ 从电源接到基极，$$R_2$$ 从基极接地。把分压器变为戴维南源，令 $$V_{\mathrm{th}}=V_{CC}R_2/(R_1+R_2)$$，$$R_{\mathrm{th}}=R_1\parallel R_2$$。在正向有源区，以固定 $$V_{BE}$$ 近似时：

$$
\begin{aligned}
I_B&=\frac{V_{\mathrm{th}}-V_{BE}}{R_{\mathrm{th}}+(\beta_{\mathrm{DC}}+1)R_E},
& I_C&=\beta_{\mathrm{DC}}I_B,\\
V_E&=(\beta_{\mathrm{DC}}+1)I_BR_E,
& V_C&=V_{CC}-I_CR_C.
\end{aligned}

$$

当 $$R_{\mathrm{th}}\ll(\beta_{\mathrm{DC}}+1)R_E$$ 时，发射极电流主要由 $$V_{\mathrm{th}}-V_{BE}$$ 和 $$R_E$$ 决定。增大分压电流可降低直流工作点对 $$\beta_{\mathrm{DC}}$$ 的敏感度，同时会降低输入阻抗。算完要检查 $$V_{CE}$$ 与集电结偏置，并用交流负载线检查截止、饱和两侧的输出摆幅。电容耦合的负载 $$R_L$$ 只进入交流负载线。

**MOSFET。** 用长沟道平方律，取 $$K=\mu_n C_{\mathrm{ox}}W/L$$、$$V_{\mathrm{OV}}=V_{GS}-V_{TN}$$。忽略沟道长度调制对直流电流的影响时，饱和区有 $$I_D=KV_{\mathrm{OV}}^2/2$$。分压偏置加源极电阻时，先解 $$V_{\mathrm{OV}}=V_G-I_DR_S-V_{TN}$$，保留 $$V_{\mathrm{OV}}>0$$ 且 $$V_{DS}\ge V_{\mathrm{OV}}$$ 的解。BJT 的放大工作区称为**有源区**，MOSFET 的放大工作区通常称为**饱和区**。

**例：漏栅相连的 CS 偏置。** 若用大电阻 $$R_G$$ 把栅极接到漏极，直流时 $$V_G=V_D$$，于是 $$V_{DS}=V_{GS}>V_{GS}-V_{TN}$$，只要管子导通就一定处于饱和区。设 $$V_{DD}=15\,\mathrm V$$、$$V_S=3\,\mathrm V$$、$$V_{TN}=1\,\mathrm V$$、$$K/2=125\,\mu\mathrm A/\mathrm V^2$$：漏极最低约为 $$V_S+V_{TN}=4\,\mathrm V$$，最高为 $$V_{DD}$$，为得到最大摆幅取中点 $$V_D=9.5\,\mathrm V$$。此时 $$V_{GS}=6.5\,\mathrm V$$，$$I_D=125\,\mu\times5.5^2\approx3.78\,\mathrm{mA}$$，$$R_S=3/I_D\approx794\,\Omega$$，$$R_D=(15-9.5)/I_D\approx1.45\,\mathrm{k\Omega}$$。$$R_G$$ 取 MΩ 级以保持高输入电阻。

| 工作点附近的参数 | BJT | MOSFET |
| --- | --- | --- |
| 跨导 $$g_m$$ | $$I_C/V_T$$，室温 $$V_T\approx 25\text{–}26\,\mathrm{mV}$$ | $$2I_D/V_{\mathrm{OV}}=\sqrt{2KI_D}$$ |
| 控制端输入电阻 | $$r_\pi=\beta_{\mathrm{ac}}/g_m$$ | 理想栅极在低频近似开路 |
| 器件输出电阻 $$r_o$$ | $$\lvert V_A\rvert/I_C$$，Early 效应 | $$1/(\lambda I_D)$$，沟道长度调制 |

手算中常把 $$\beta_{\mathrm{ac}}$$ 近似为 $$\beta_{\mathrm{DC}}$$。仿真对照时，$$I_C/I_B$$ 是直流电流比，小信号 $$g_m$$ 和 $$r_\pi$$ 取工作点附近的增量参数。

### 中频模型与拓扑选择

中频模型将耦合电容和旁路电容视为短路，将器件寄生电容视为开路，理想直流电源作交流地。先定义级内增益 $$A_{v,\mathrm{stage}}=v_o/v_i$$，其中 $$v_i$$ 是放大级输入端电压，再计入信号源内阻 $$R_{\mathrm{sig}}$$：

$$

A_v=\frac{v_o}{v_{\mathrm{sig}}}
=\frac{R_{\mathrm{in}}}{R_{\mathrm{sig}}+R_{\mathrm{in}}}
 A_{v,\mathrm{stage}}.

$$

下表给出基本趋势。$$R_X$$ 是集电极或漏极所见的交流并联负载（可含 $$r_o$$、偏置电阻和外接负载）。$$R'_E$$、$$R'_S$$ 是跟随器输出节点所见的负载。输入端若另有偏置电阻，须把其并入输入阻抗。

| BJT / MOSFET | 电路特性 | 常用中频近似 |
| --- | --- | --- |
| 共射 CE / 共源 CS | 反相，主要提供电压增益 | 发射极或源极旁路充分时，$$A_{v,\mathrm{stage}}\approx -g_mR_X$$。CE 输入端含 $$r_\pi$$，CS 输入阻抗通常由栅极偏置网络决定 |
| 共集 CC / 共漏 CD | 同相跟随，高输入阻抗、低输出阻抗 | 忽略 $$r_o$$ 和体效应，CC 的 $$A_v\approx(\beta_{\mathrm{ac}}+1)R'_E/[r_\pi+(\beta_{\mathrm{ac}}+1)R'_E]$$，CD 的 $$A_v\approx g_mR'_S/(1+g_mR'_S)$$ |
| 共基 CB / 共栅 CG | 同相，输入阻抗低，适合宽带级及叠接 | $$R_{\mathrm{in}}\approx 1/g_m$$（忽略体效应），$$A_{v,\mathrm{stage}}\approx +g_mR_X$$ |

未旁路的发射极或源极电阻引入局部负反馈。以 CS 为例，忽略体效应与 $$r_o$$、记未旁路源极电阻为 $$R_S$$，则 $$A_{v,\mathrm{stage}}\approx-g_m(R_D\parallel R_L)/(1+g_mR_S)$$。CE 的基极输入电阻相应增大为 $$r_\pi+(\beta_{\mathrm{ac}}+1)R_E$$，其中 $$R_E$$ 取未旁路部分。

多级电路从末级往前确定各级负载。若第一级的开路增益为 $$A_{v1,\mathrm{oc}}$$、输出电阻为 $$R_{\mathrm{out1}}$$，第二级输入电阻为 $$R_{\mathrm{in2}}$$，级间接通后第一级增益为 $$A_{v1,\mathrm{oc}}R_{\mathrm{in2}}/(R_{\mathrm{out1}}+R_{\mathrm{in2}})$$。各级的**带载**增益再相乘。若在小信号电路中已把 $$R_{\mathrm{in2}}$$ 并入前级负载，级间衰减已经计入。

## 放大器的频率响应
{: #amplifier-frequency }
| 频带 | 主要限制 | 建模重点 |
| --- | --- | --- |
| 低频 | 输入、输出和级间耦合电容，发射极或源极旁路电容 | 耦合电容在低频阻断信号，旁路电容阻抗上升使退化反馈增强 |
| 中频 | 受控源、偏置网络、信号源、各级负载 | 用纯电阻小信号模型求增益与端口阻抗 |
| 高频 | $$C_\pi,C_\mu$$ 或 $$C_{gs},C_{gd}$$，以及布线和负载电容 | 跨接电容的 Miller 效应，输入与输出的低通时间常数 |

### 低频截止

对单个耦合电容，求它两端看到的等效电阻 $$R_{\mathrm{seen}}$$，把独立信号源置零、保留受控源，并按所用近似处理其他电容。耦合电容两侧都经电阻接交流地时，电容所见的是两侧电阻之和。单级 CE 在发射极交流接地的近似下，有

$$

f_{C1}\simeq\frac{1}{2\pi C_1(R_{\mathrm{sig}}+R_{\mathrm{in}})},\qquad
f_{C2}\simeq\frac{1}{2\pi C_2[(R_C\parallel r_o)+R_L]}.

$$

估算旁路电容 $$C_E$$ 的极点时，忽略 $$r_o$$，把耦合电容视为短路，则

$$

R_{\mathrm{seen},E}\simeq R_E\parallel
\frac{r_\pi+(R_{\mathrm{sig}}\parallel R_1\parallel R_2)}{\beta_{\mathrm{ac}}+1},
\qquad f_{p,E}\simeq\frac{1}{2\pi R_{\mathrm{seen},E}C_E}.

$$

旁路支路近似有一个零点 $$f_{z,E}\simeq1/(2\pi R_EC_E)$$。当 $$C_E$$ 近似开路且耦合电容仍可视为短路时，仍存在退化后的交流增益。只有各极点充分分离时，整体 $$f_L$$ 才接近最高的低频极点。若两个独立的一阶高通支路的转折都在 200 Hz，200 Hz 处总衰减约为 6 dB，应以相对于中频平台下降 3 dB 的频率作为整体截止。

### 高频截止与 Miller 效应

跨接输入、输出的电容 $$C_f$$ 产生输入电流 $$i_f=sC_f(v_i-v_o)$$。以跨接两端的局部增益 $$A=v_o/v_i$$ 近似为常数，可把跨接电容拆成两端的等效对地电容：

$$

C_{\mathrm{M,in}}=C_f(1-A),\qquad
C_{\mathrm{M,out}}=C_f(1-1/A).

$$

CE 的 $$C_f=C_\mu$$，CS 的 $$C_f=C_{gd}$$。反相级的 $$A<0$$，输入看到的电容被放大。若输入极点主导，且发射极已充分旁路，CE 可用

$$

f_H\simeq\frac{1}{2\pi(R_{\mathrm{sig}}\parallel R_1\parallel R_2\parallel r_\pi)
[C_\pi+(1-A_{v,\mathrm{stage}})C_\mu]} .

$$

这里的增益从基极到集电极取得。电缆、探头或下一级输入电容较大时，还要看输出端的 $$R_{\mathrm{out}}C_{\mathrm{out}}$$。器件参数 $$f_T\simeq g_m/[2\pi(C_\pi+C_\mu)]$$ 是简化模型下短路电流增益为 1 的频率，电路 $$f_H$$ 还取决于源阻抗和负载。

**CE–CB 叠接（cascode）。** 上管共基的低输入阻抗限制下管集电极电压变化，令下管基极到级间节点的局部反相增益通常只有约 $$-g_{m1}/g_{m2}$$。这减小了下管的 Miller 输入电容，同时保留较高的总体增益。叠接还需要为两管留出直流余量，并核对高阻输出节点的极点。两级 CE 级联（cascade）的级间节点则可能具有较高源阻抗，因而第二级的 Miller 极点容易提前出现。

## 设计例：2N3904 单级与两级共射放大器
{: #ce-design-example }

设计条件：$$V_{CC}=12\,\mathrm V$$、$$I_C=2\,\mathrm{mA}$$、$$V_E=2\,\mathrm V$$、$$R_L=1\,\mathrm{k\Omega}$$、信号源内阻 $$100\,\Omega$$。手算取 $$V_{BE}=0.65\,\mathrm V$$、$$V_{CE(\mathrm{sat})}=0.2\,\mathrm V$$、$$V_A=100\,\mathrm V$$、$$\beta_{\mathrm{DC}}=300$$。设计顺序是：先定偏置并用 DC 仿真核对工作点，再算中频增益并用 AC 和瞬态仿真核对，最后把低频截止调到约 200 Hz，并比较单级与两级的带宽。

![单级共射放大器。C1 和 C2 负责交流耦合，CE 旁路 RE。](/assets/notes/circuits-electronics/analogue-circuits/eeee3102-transistor-amplifiers/cw1-common-emitter.png){: width="560" }

### 偏置与工作点

取 $$V_{CQ}=8.1\,\mathrm V$$。由 $$I_B=I_C/\beta_{\mathrm{DC}}$$、$$I_E=I_C+I_B$$ 与 $$V_B=V_E+V_{BE}$$，得 $$I_B\approx6.67\,\mu\mathrm A$$、$$I_E\approx2.007\,\mathrm{mA}$$、$$V_B=2.65\,\mathrm V$$。令流过 $$R_2$$ 的分压电流为 $$10I_B$$，流过 $$R_1$$ 的电流就是 $$11I_B$$：

$$
\begin{aligned}
R_E&=\frac{V_E}{I_E}\simeq996.7\,\Omega,\\
R_C&=\frac{V_{CC}-V_{CQ}}{I_C}=1.95\,\mathrm{k\Omega},\\
R_2&=\frac{V_B}{10I_B}=39.75\,\mathrm{k\Omega},\\
R_1&=\frac{V_{CC}-V_B}{11I_B}=127.5\,\mathrm{k\Omega}.
\end{aligned}
$$

若要求最大对称摆幅，可在中频近似下比较截止侧的 $$I_{CQ}(R_C\parallel R_L)$$ 与饱和侧的 $$V_{CQ}-V_{EQ}-V_{CE(\mathrm{sat})}$$。接入 $$R_L$$ 后，截止侧只有约 1.32 V 的峰值余量，饱和侧约有 5.90 V，所以摆幅先受截止侧限制。

| ADS 工作点 | $$I_C$$ | $$V_B$$ | $$V_E$$ | $$V_C$$ |
| --- | ---: | ---: | ---: | ---: |
| 按手算电阻 | 1.76 mA | 2.42 V | 1.77 V | 8.56 V |
| 重新校准电阻后 | 2.00 mA | 2.65 V | 2.00 V | 8.10 V |

按手算电阻仿真，工作点偏离目标，原因是 ADS 器件模型的 $$\beta$$ 与手算假设不同。按模型重新选取 $$R_1=52.7\,\mathrm{k\Omega}$$、$$R_2=16.43\,\mathrm{k\Omega}$$、$$R_E=992\,\Omega$$（$$R_C$$ 仍为 1.95 kΩ）后，工作点回到目标，此时 $$I_C/I_B\approx126$$。这个比值随模型、温度和偏置改变，换器件后要重新读工作点。

### 中频增益与瞬态核对

小信号参数取 ADS 工作点报告的 $$g_m=48.1\,\mathrm{mS}$$、$$r_\pi\approx2.9\text{–}3.0\,\mathrm{k\Omega}$$，以及 $$r_o\simeq V_A/I_C=50\,\mathrm{k\Omega}$$。注意理想关系 $$g_m=I_C/V_T$$ 在 2 mA 时给出约 77 mS，模型报告值明显更低（器件模型含寄生电阻和大电流效应）；若直接用 77 mS，单级增益会被高估到约 −48 V/V，与瞬态仿真的 −30 V/V 不符。手算与仿真对照时，小信号参数应取自同一个工作点报告。$$R_{\mathrm{in}}=R_1\parallel R_2\parallel r_\pi\approx2.41\,\mathrm{k\Omega}$$，信号源分压约 0.960，集电极交流负载 $$R_{X2}=R_C\parallel R_L\parallel r_o\approx652\,\Omega$$，单级源电压增益约 $$-0.960\,g_mR_{X2}\approx-30.1\,\mathrm{V/V}$$。

两级用 $$C_3$$ 耦合，两级的直流偏置相互隔离。交流时第二级的输入电阻成为第一级的负载，$$R_{X1}=R_C\parallel r_o\parallel R_{\mathrm{in,2}}\approx1.06\,\mathrm{k\Omega}$$，总增益约为 $$0.960(-g_mR_{X1})(-g_mR_{X2})\approx+1.53\times10^3\,\mathrm{V/V}$$，两次反相后输出与输入同相。

| 电路 | 中频手算 | ADS 瞬态（100 kHz） |
| --- | ---: | --- |
| 单级 CE | 约 −30.1 V/V | 输入 1 mV 峰值，增益约 −30.21 V/V，波形反相 |
| 两级 CE–CE | 约 +1530 V/V | 输入 10 μV 峰值，输出约 15.45 mV 峰值，增益约 +1545 V/V |

AC 分析只在工作点附近线性化求频率响应；瞬态分析能显示削顶和失真，频谱中 200 kHz、300 kHz 等谐波来自 BJT 的非线性。两级增益高，验证时要用更小的输入，保证仍处于小信号区。

### 低频截止与高频极点

单级取 $$C_E=100\,\mu\mathrm F$$、$$C_1=10\,\mu\mathrm F$$，输入支路的转折频率约 6.3 Hz。旁路支路在 200 Hz 约衰减 0.6 dB，剩下约 2.4 dB 分配给输出耦合支路。一阶高通在频率 $$f$$ 处的衰减为 $$10\log_{10}[1+(f_{C2}/f)^2]$$，由此取 $$f_{C2}\approx172\,\mathrm{Hz}$$，再由 $$C_2$$ 两端看到的电阻求出 $$C_2$$。

两级多了一个旁路支路和一个级间耦合支路。级间时间常数用 $$(R_{\mathrm{out1}}+R_{\mathrm{in2}})C_3$$ 估算。取 $$C_2=0.36\,\mu\mathrm F$$、$$C_3\approx1.88\,\mu\mathrm F$$ 时仿真截止约 201.8 Hz，把 $$C_3$$ 调到约 2.43 μF 后接近 200 Hz。

高频估算时，数据手册给出 $$C_\mu=4\,\mathrm{pF}$$、$$C_\pi=8\,\mathrm{pF}$$，ADS 模型在该工作点的值为 3.770 pF 和 4.642 pF。用后者按 Miller 近似估算主极点：单级约 13.6 MHz，两级约 1.25 MHz。两级中第二级由第一级的集电极节点驱动，看到的源电阻大，所以它的输入极点更早出现，限制了整体带宽。

| 电路 | 高频手算 | ADS 高频 −3 dB 点 |
| --- | ---: | ---: |
| 单级 CE | 约 13.6 MHz | 15.05 MHz |
| 两级 CE–CE | 约 1.25 MHz | 1.379 MHz |

![CE–CE 的 ADS 高频响应，中频约 63.83 dB，下降 3 dB 时约为 1.379 MHz。](/assets/notes/circuits-electronics/analogue-circuits/eeee3102-transistor-amplifiers/cw1-cascade-high-frequency.png){: width="840" }

读截止频率时，以各自电路的中频平台为基准取 −3 dB。若希望 200 Hz 处的增益更接近平台，应把整体 $$f_L$$ 设计到 200 Hz 以下。换成 E24 标称值后要重算工作点并重新扫频；E24 版本的仿真结果为中频约 64.02 dB、下截止 200 Hz、上截止 1.349 MHz。
