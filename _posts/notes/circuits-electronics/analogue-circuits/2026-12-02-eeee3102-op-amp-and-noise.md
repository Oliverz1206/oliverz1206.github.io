---
title: Op-Amp Internals & Noise | 差分对、电流镜与电路噪声
date: 2026-12-02 00:02:00 +0800
note_order: 31
slug: op-amp-internals-and-noise
categories: [Notes, "Circuits & Electronics", "Analogue Circuits"]
tags: [notes, eeee3102, op-amp, differential-pair, current-mirror, noise]
description: 分析运放输入级差分对的差模增益和共模抑制、电流镜与有源负载，再整理热噪声、散粒噪声和闪烁噪声的谱密度、等效输入噪声，以及噪声系数、Friis 级联公式和 Y 因子测量。
math: true
---

这篇笔记整理自我在 UNNC 四年级修读的 **EEEE3102 Analogue Electronics** 课程的运放结构与噪声部分。运放内部由几个基本单元组成：差分对放大两输入之差并抑制共模信号，电流镜提供偏置并充当有源负载，输出级提供电流和摆幅。电路越灵敏，噪声越成为下限，所以噪声的计算方法与放大器设计同样重要。单管放大器的偏置和频率响应见[晶体管放大器篇]({% link _posts/notes/circuits-electronics/analogue-circuits/2026-12-02-eeee3102-transistor-amplifiers.md %})。

## 运放内部结构
{: #op-amp }
运放的差分输入级感知两端电压之差，后续增益级建立较大的开环增益，输出级负责驱动负载。分析集成实现时，先检查各管的直流工作区与输出摆幅，再用差模、共模等效电路计算增益。

### 差分对与共模抑制

匹配 MOS 差分对采用电阻负载 $$R_D$$、小信号尾电阻 $$R_{\mathrm{tail}}$$。令 $$v_{id}=v_1-v_2$$，差模输入可写为 $$+v_{id}/2$$ 和 $$-v_{id}/2$$。忽略体效应与各输入管 $$r_o$$，差模下公共源极节点为交流虚地，两侧漏电流的增量为 $$\pm g_m v_{id}/2$$。如果输出取第 1 支路漏极，则

$$

A_{d,\mathrm{SE}}\simeq-\frac{g_mR_D}{2},\qquad
A_{d,\mathrm{diff}}=\frac{v_{o1}-v_{o2}}{v_{id}}\simeq-g_mR_D .

$$

共模输入 $$v_1=v_2=v_{\mathrm{cm}}$$ 时，每半个电路看到的等效尾电阻为 $$2R_{\mathrm{tail}}$$。单端共模增益与共模抑制比为

$$

A_{\mathrm{cm,SE}}\simeq-\frac{g_mR_D}{1+2g_mR_{\mathrm{tail}}},\qquad
\mathrm{CMRR}=\left\lvert \frac{A_{d,\mathrm{SE}}}{A_{\mathrm{cm,SE}}}\right\rvert
\simeq g_mR_{\mathrm{tail}}\quad(2g_mR_{\mathrm{tail}}\gg1).

$$

$$\mathrm{CMRR}_{\mathrm{dB}}=20\log_{10}(\mathrm{CMRR})$$。分子和分母的输出定义要一致。理想匹配的差分输出会抵消两侧相同的共模分量，实际器件失配限制这种抵消。

$$\mathrm{CMRR}\approx g_mR_{\mathrm{tail}}$$ 说明了为什么集成电路里不用电阻做尾电阻。若要 $$\mathrm{CMRR}=10^6$$、$$g_m=1\,\mathrm{mS}$$，需要 $$R_{\mathrm{tail}}=1\,\mathrm{G\Omega}$$；两支路各 0.1 mA 时，这个电阻上的直流压降高达 $$2\times10^{-4}\times10^9=200\,\mathrm{kV}$$。解决办法是用晶体管电流源：它的直流压降只需零点几伏，小信号输出电阻却可达 $$r_o$$ 甚至更高。

### 电流镜、有源负载与摆幅

- **简单 MOS 电流镜。** 参考管二极管连接，输出管共用同一 $$V_{GS}$$。两管处于饱和区、忽略沟道长度调制时，$$I_{\mathrm{out}}/I_{\mathrm{ref}}\simeq(W/L)_{\mathrm{out}}/(W/L)_{\mathrm{ref}}$$。输出管需满足饱和所需的最小端电压，有限 $$r_o$$ 会使镜像电流随输出电压变化。
- **Cascode 与 Wilson 电流镜。** 叠接或反馈提高输出电阻。用作差分对尾电流源时，较大的尾电阻可以减小共模增益。设计时还要逐管检查饱和区所需的电压余量和可用摆幅。
- **电流镜有源负载。** 镜像一侧的差模电流，使两支路的变化在单端输出节点相加。理想镜像、匹配输入管和单位镜像比下，单端电压增益的数量级为 $$g_m(r_{o,n}\parallel r_{o,p})$$。二极管连接管的小信号阻抗约为 $$1/g_m$$，应按连接方式判断它位于镜像参考支路还是输出支路。

**有源负载的增益与偏置电流。** 电阻负载的 CS 级 $$A_v\approx-g_mR_D$$，$$g_m=\sqrt{2KI_D}$$，所以增益随 $$\sqrt{I_D}$$ 增大；而集成电路里做不出大电阻。改用电流镜作有源负载后，$$A_v=-g_{m1}(r_{o1}\parallel r_{o2})$$，由于 $$r_o=1/(\lambda I_D)$$，

$$
A_v\approx-\frac{\sqrt{2K_1I_D}}{(\lambda_1+\lambda_2)I_D}\propto\frac{1}{\sqrt{I_D}} .
$$

偏置电流越小，增益越大，但增益过大又会放大 Miller 电容 $$(1-A_v)C_{gd}$$、牺牲带宽。若把负载管改为二极管连接（漏栅相连），它的小信号电阻约为 $$1/g_{m2}\ll r_o$$，增益变为 $$A_v\approx-g_{m1}/g_{m2}=-\sqrt{(W/L)_1/(W/L)_2}$$（两管同类型、同电流时），与偏置电流无关，只由尺寸比决定，代价是增益较低。
- **输出范围。** 以 NMOS 下拉、PMOS 上拉的输出节点为例，要求 $$v_o\ge V_{S,n}+V_{\mathrm{OV},n}$$ 与 $$v_o\le V_{S,p}-V_{\mathrm{OV},p}$$。叠接或有直流电平移位时，沿两条支路逐管检查。运放的 Class AB 输出级用于在较小静态电流下提供推挽负载电流。

Cascode 电流镜的输出电阻远大于简单电流镜，用作差分对尾电流源时 CMRR 更高；代价是输出端串了两只管子，都要留出饱和余量，所以在同样的电源电压下可用摆幅比简单电流镜小。

### 两级 CMOS 运放

把上面的单元组合起来，就得到经典的两级 CMOS 运放：

| 单元 | 作用 |
| --- | --- |
| M1–M2 差分对 | 第一级，放大差模输入 |
| M3–M4 电流镜 | 差分对的有源负载，把双端信号转为单端并提高增益 |
| M8–M5–M7 电流镜 | M8 与参考电阻产生 $$I_{\mathrm{ref}}$$，M5 给差分对供尾电流，M7 给第二级供电流 |
| M6（以 M7 为有源负载） | 第二级共源放大，提供更多增益 |
| 补偿电容 $$C$$ | 接在第二级输入与输出之间，利用 Miller 效应形成主极点，保证在其他 RC 极点造成足够相移之前，环路增益已降到 1 以下 |

两级之间没有隔直电容，所以必须按尺寸比让 M6 和 M7 的静态电流相等，否则输入接地时输出也会出现系统失调。这种运放输出阻抗高，只适合驱动高阻、小电容负载；要驱动低阻负载需再加一级共漏（源跟随）输出级。双极型的 741 结构相同：差分输入级，接一个共集–共射的 A 类增益级，经电平移位后由 AB 类射随输出级提供大电流、低输出电阻。

## 模拟电路噪声
{: #noise }
先识别各独立噪声源，再求每个源到同一个观测端的传递函数。以下采用单边功率谱密度（PSD），幅度谱密度是其平方根。

| 噪声 | 常用单边模型 | 应用 |
| --- | --- | --- |
| 热噪声（Johnson） | $$S_v=4kTR\ \mathrm{V^2/Hz}$$ 或 $$S_i=4kT/R\ \mathrm{A^2/Hz}$$ | 电阻用串联电压源或并联电流源表示，同一电阻选一种模型 |
| 散粒噪声（shot） | $$S_i=2qI_{\mathrm{DC}}\ \mathrm{A^2/Hz}$$ | 二极管或 BJT 结电流的常用模型 |
| 闪烁噪声（flicker） | PSD 在低频近似与 $$1/f$$ 成正比 | 低频与精密测量需结合器件参数和积分下限 |

互不相关的噪声先各自传递，再相加 PSD。设 $$H_i(f)$$ 为第 $$i$$ 个噪声源到输出的传递函数，$$H_s(f)$$ 为信号传递函数，则

$$

\begin{aligned}
S_{v_o}(f)&=\sum_i \lvert H_i(f)\rvert^2 S_i(f),\\
v_{n,o,\mathrm{rms}}&=\sqrt{\int_0^\infty S_{v_o}(f)\,df},\\
S_{v,\mathrm{in,eq}}(f)&=\frac{S_{v_o}(f)}{\lvert H_s(f)\rvert^2}.
\end{aligned}

$$

对白噪声与平坦增益近似，可将幅度谱密度乘 $$\sqrt{B}$$ 得到 RMS 值，$$B$$ 取等效噪声带宽。一阶低通的等效噪声带宽为 $$\pi f_{-3\mathrm{dB}}/2$$。运放输入电流噪声需要乘所见阻抗换算成电压。分析反相运放的输入电压噪声时，它到输出的增益为噪声增益 $$1+R_f/R_g$$，其中 $$R_g$$ 是反相端在独立信号源置零后经输入网络所见的电阻。

**器件的噪声模型。** 只有真实的物理电阻产生热噪声；小信号模型里的 $$r_d$$、$$r_\pi$$、$$r_o$$ 只是线性化得到的斜率，没有热噪声。

- 二极管：体电阻 $$R_S$$ 的热噪声，加上结电流的散粒噪声和闪烁噪声；分流电阻 $$r_d=V_T/I_D$$ 不产生热噪声。
- 光电二极管：反偏工作，分流电阻很大可视为开路，噪声主要是光电流和暗电流的散粒噪声 $$\sqrt{2qIB}$$。
- BJT：基区体电阻 $$r_{bb'}$$ 的热噪声、$$I_B$$ 与 $$I_C$$ 的散粒噪声、b–e 结的闪烁噪声，以及与基区重金属杂质有关的突发（burst）噪声。
- MOSFET：沟道电阻的热噪声通常占主导，另有各端引出电阻的热噪声和明显的闪烁噪声。
- 运放：通常用实测的等效输入噪声电压密度 $$e_n$$ 和电流密度 $$i_n$$ 描述，数据手册按 $$/\sqrt{\mathrm{Hz}}$$ 在某一频率给出，实际影响取决于外部电路。

降噪手段有两类：滤波缩小噪声带宽；对周期信号逐周期平均（多次平均后噪声 RMS 按 $$1/\sqrt M$$ 下降），但只适用于严格周期的信号。

**例：反相放大器的最小可测输入。** $$R_1=10\,\mathrm{k\Omega}$$、$$R_f=10\,\mathrm{M\Omega}$$（增益 1000），运放 $$e_n=20\,\mathrm{nV}/\sqrt{\mathrm{Hz}}$$、$$i_n=2\,\mathrm{pA}/\sqrt{\mathrm{Hz}}$$，带宽 1 kHz。输入接地后逐个求各源在输出的噪声密度：

| 噪声源 | 自身密度 | 到输出的增益 | 输出密度 |
| --- | --- | --- | --- |
| $$R_f$$ 热噪声 | $$0.408\,\mu\mathrm V/\sqrt{\mathrm{Hz}}$$ | 1 | $$0.408\,\mu\mathrm V/\sqrt{\mathrm{Hz}}$$ |
| $$R_1$$ 热噪声 | $$12.9\,\mathrm{nV}/\sqrt{\mathrm{Hz}}$$ | $$R_f/R_1=1000$$ | $$12.9\,\mu\mathrm V/\sqrt{\mathrm{Hz}}$$ |
| 运放 $$e_n$$ | $$20\,\mathrm{nV}/\sqrt{\mathrm{Hz}}$$ | 噪声增益 $$1+R_f/R_1=1001$$ | $$20.0\,\mu\mathrm V/\sqrt{\mathrm{Hz}}$$ |
| 运放 $$i_n$$ | $$2\,\mathrm{pA}/\sqrt{\mathrm{Hz}}$$ | 虚地使电流全部流过 $$R_f$$ | $$20.0\,\mu\mathrm V/\sqrt{\mathrm{Hz}}$$ |

平方相加得输出 $$\sqrt{0.408^2+12.9^2+20^2+20^2}\approx31.1\,\mu\mathrm V/\sqrt{\mathrm{Hz}}$$，除以信号增益 1000 折算到输入为 $$31\,\mathrm{nV}/\sqrt{\mathrm{Hz}}$$，乘 $$\sqrt{1000}$$ 得约 $$1\,\mu\mathrm V_{\mathrm{rms}}$$。这是理论上的最小可测输入；噪声的瞬时值常超过 RMS，实际判决阈值通常取 RMS 的约 3 倍以减少误检。此例中 $$R_f$$ 本身的热噪声可以忽略，主导项是运放的 $$e_n$$ 和 $$i_n$$——高阻反馈时，选低 $$i_n$$ 的 FET 输入运放更合适。

**例：由噪声要求定带宽。** 输入端两电阻合并为 $$40\,\mathrm{k\Omega}$$，经 1:41 的分压送入放大器，290 K 下热噪声 $$\sqrt{4kT\cdot40\,\mathrm k}=25.3\,\mathrm{nV}/\sqrt{\mathrm{Hz}}$$，到放大器输入为 $$0.617\,\mathrm{nV}/\sqrt{\mathrm{Hz}}$$。若要求不超过 50 nV，则 $$B_{\max}=(50/0.617)^2\approx6.56\,\mathrm{kHz}$$。

## 接收机噪声
{: #receiver-noise }

噪声因子 $$F=\mathrm{SNR}_{\mathrm{in}}/\mathrm{SNR}_{\mathrm{out}}$$ 采用线性比值，噪声系数 $$\mathrm{NF}=10\log_{10}F$$，等效输入噪声温度 $$T_e=(F-1)T_0$$，通常取 $$T_0=290\,\mathrm K$$。在按匹配级联计算时，Friis 公式使用线性功率增益：

$$
\begin{aligned}
F_{\mathrm{tot}}&=F_1+\frac{F_2-1}{G_1}+\frac{F_3-1}{G_1G_2}+\cdots,\\
T_{e,\mathrm{tot}}&=T_{e,1}+\frac{T_{e,2}}{G_1}+\frac{T_{e,3}}{G_1G_2}+\cdots .
\end{aligned}
$$

低噪声放大器 LNA 的首级噪声直接进入总噪声，首级增益则降低后级折算到输入的噪声贡献。例如 LNA 增益 25 dB、后接 0 dB 增益的滤波器、再接混频器，三个等效温度分别为 30 K、100 K、300 K。换算 $$G_1=316.23$$、$$G_2=1$$ 后，总噪声温度约 31.26 K，总噪声系数约 0.445 dB。

**例：用噪声系数级联。** LNA 增益 15 dB（31.6）、NF 1.5 dB（$$F=1.413$$）；带通滤波器损耗 1 dB（$$G=0.794$$），无源有耗器件的噪声因子等于其损耗，$$F=1.259$$；混频器变频增益 −2 dB、NF 4 dB（$$F=2.512$$）。

$$
F=1.413+\frac{1.259-1}{31.6}+\frac{2.512-1}{31.6\times0.794}\approx1.481,\qquad \mathrm{NF}\approx1.71\,\mathrm{dB}.
$$

> 往年模拟卷（H63ANE Mock）参考答案把滤波器的 1 dB 噪声系数换算成了 $$F=10$$，正确值为 $$10^{0.1}\approx1.26$$。按错误值会得到 $$F\approx1.76$$（2.46 dB），高估了总噪声。
{: .prompt-warning }

Y 因子法在相同增益和带宽下接入已知的热、冷噪声源，量测输出噪声功率比 $$Y=P_H/P_C=(T_H+T_e)/(T_C+T_e)$$。代数解得 $$T_e=(T_H-YT_C)/(Y-1)$$。若读数以 dBm 给出，先将功率差换算为线性比值。
