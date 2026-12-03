---
title: Noise & Receivers | 模拟通信噪声与射频接收机
date: 2026-12-02 00:02:00 +0800
note_order: 22
slug: noise-and-receivers
categories: [Notes, "Signals & Communications", "Communication Systems"]
tags: [notes, eeee2057, communications, noise, superheterodyne]
description: 比较相干 AM、包络检波、FM 和 PM 在干扰与白噪声下的输出信噪比、阈值效应与捕获效应，再分析 TRF 与超外差接收机的本振范围、镜像频率和双变频设计。
math: true
---

这篇笔记整理自我在 UNNC 三年级修读的 **EEEE2057 Electronic Processing and Communications（H62EPC）** 课程第二学期的噪声与接收机部分。调制方式好不好，最终要看接收端在噪声和干扰下能还原多少信息；而接收机要从天线收到的众多电台中只挑出一个，并把它放大到能解调的电平。调制原理见[调幅篇]({% link _posts/notes/signals-communications/communication-systems/2026-12-02-eeee2057-amplitude-modulation.md %})和[角度调制篇]({% link _posts/notes/signals-communications/communication-systems/2026-12-02-eeee2057-angle-modulation.md %})。

## 模拟通信中的噪声
{: #analog-noise }

### 信噪比与输入噪声

信噪比为 $$\mathrm{SNR}=P_S/P_N$$，以分贝表示时为 $$10\log_{10}(P_S/P_N)$$。若在同一电阻上比较信号与噪声的有效值电压，也可用 $$20\log_{10}(V_S/V_N)$$。对绝对温度 $$T$$、阻值 $$R$$ 的电阻，在经典热噪声近似下，带宽 $$B$$ 内的开路均方噪声电压为 $$4k_BTRB$$，其中 $$k_B$$ 是玻尔兹曼常数。白噪声的功率谱密度在所分析频带内近似平坦，通带越宽，积分进来的噪声功率越大。

差分线路用两根导体传输相反极性的信号。若外部干扰近似等量耦合到两线，接收端作差时可以抑制共模干扰，并保留差模信号。

![双绞线上的两路信号极性相反，接收端抑制共同耦合的噪声](/assets/notes/signals-communications/communication-systems/eeee2057-noise-and-receivers/differential-noise-rejection.png){: width="570" }

### AM 接收的干扰与阈值效应

若接收的 DSB-SC 信号叠加一个频率为 $$f_c+f_d$$ 的窄带干扰，相干混频会把它搬到基带的 $$f_d$$。若 $$f_d$$ 位于低通通带，输出会保留该干扰。对白噪声也需计算混频后落在基带内的功率。可用同一带宽和功率口径比较输入、输出信噪比。

包络检波的输出取接收信号复包络的模，是非线性的。干扰相对载波较弱时，主要保留与载波同相的干扰分量。干扰足够强时，输出包络可由干扰主导，恢复的信息会迅速恶化，这就是检波的阈值效应。

相干解调（DSB-SC 和 SSB-SC）是线性运算，它把信号和落在通带内的噪声或干扰一起搬到基带，输出信噪比等于输入信噪比，既不改善也不恶化。

**计算例：SSB 的信干比。** 载频 100 MHz、消息 5 kHz 的单边带（上边带）信号功率 9 W（1 Ω 归一化），位于 100.005 MHz，有效值 3 V。一个 104 MHz、有效值 5 V 的干扰进入相干解调器。与 100 MHz 本振相乘后，有用信号落在 5 kHz，干扰落在 4 MHz；若解调器后的低通只保留音频，干扰被滤掉。若干扰正好落在消息通带内，两者经过相同的乘法，输出的幅度比仍为 $$3/5=0.6$$，功率比为 0.36（约 −4.4 dB），与输入相同。

> 课程解答把上边带写在 105 MHz（把 5 kHz 当成了 5 MHz），并把幅度比 0.6 直接称为信干比。按功率定义，信干比应为 $$0.6^2=0.36$$。不论哪种写法，相干解调不改变信干比这一结论成立。
{: .prompt-warning }

### FM 和 PM 解调后的噪声谱

用一个幅度为 $$I$$、频偏为 $$f_d$$ 的干扰叠加到幅度为 $$A_c$$ 的载波上。若 $$I\ll A_c$$，相位扰动近似为 $$\gamma(t)=(I/A_c)\sin(2\pi f_d t)$$。PM 检测相位扰动，FM 检测它的变化率。因此该干扰的 FM 输出含 $$2\pi f_d\cos(2\pi f_d t)$$ 的因子。

在高输入信噪比、小扰动近似下，白噪声经 PM 解调后的谱近似平坦，经 FM 鉴频后的噪声功率谱密度则随基带频率的平方增大。若在同一小扰动模型下保持噪声谱比例常数，输出低通带宽由 $$B$$ 加大时，积分噪声功率分别按 $$B$$ 和 $$B^3$$ 增长。对同一基带，提高 FM 频偏会提高有用的鉴频输出，同时扩大射频占用。输入低于阈值时应重新评估，小扰动模型不再适用。两个同频 FM 信号竞争时，接收机往往锁定较强者，称为捕获效应。

![白噪声通过 PM 与 FM 解调后的基带功率谱分别为平坦与平方上升](/assets/notes/signals-communications/communication-systems/eeee2057-noise-and-receivers/angle-demodulation-noise.png){: width="620" }

### 角度调制的信噪比改善

在高输入信噪比下，设基带带宽为 $$B$$，$$S_{\mathrm{rms}}$$、$$S_p$$ 分别为消息的有效值和峰值，$$\Delta\omega$$ 为载波的峰值角频偏，输入信噪比按基带带宽内的噪声定义。课程给出

$$
\begin{gathered}
\mathrm{SNR}_o^{\mathrm{FM}}=3\left(\frac{\Delta\omega}{2\pi B}\right)^2\left(\frac{S_{\mathrm{rms}}}{S_p}\right)^2\mathrm{SNR}_i,\\
\mathrm{SNR}_o^{\mathrm{PM}}=(\Delta\omega)^2\left(\frac{S_{\mathrm{rms}}}{(dS/dt)_p}\right)^2\mathrm{SNR}_i .
\end{gathered}
$$

两者都随峰值频偏的平方增大。宽带角度调制的带宽约为峰值频偏的两倍，所以带宽加倍、频偏加倍，输出信噪比提高约 6 dB，这就是用带宽换信噪比。单音时 $$S_{\mathrm{rms}}/S_p=1/\sqrt2$$，FM 的改善为 $$\tfrac32\beta^2$$。

FM 与 PM 谁更好，取决于信号本身。在相同峰值频偏下，两式之比为 $$\mathrm{SNR}_o^{\mathrm{PM}}/\mathrm{SNR}_o^{\mathrm{FM}}=(2\pi BS_p)^2/[3(dS/dt)_p^2]$$，即比较信号峰值与其最大变化率。高频成分为主、变化陡峭的信号，FM 更好；低频成分为主的信号，PM 更好。

这些结论只在输入信噪比高于阈值时成立。低于阈值时，噪声会接管解调器，输出迅速恶化。两个同频角度调制信号竞争时，接收机往往被较强者“捕获”：强的有用信号会压制弱干扰，反过来强干扰也会夺走接收机。

## 射频接收机
{: #rf-receivers }

一台接收机的两项基本指标是灵敏度（能解调的最弱信号）和选择性（区分相邻频道的能力）。

### 调谐射频与超外差

调谐射频接收机（TRF）直接在目标射频上放大和选频。多个调谐级需要一起改变中心频率，增益、带宽和跟踪精度都会影响选择性。

![TRF 接收机在射频上联动调谐窄带放大器，再送往检波器](/assets/notes/signals-communications/communication-systems/eeee2057-noise-and-receivers/trf-receiver.png){: width="580" }

超外差接收机用混频器把不同电台搬到同一个中频（IF），便于使用中心频率固定的滤波器和放大器。混频产生和频与差频，IF 滤波器选出差频。本振（LO）可以位于目标信号的上方或下方。

$$
f_{\mathrm{IF}}=\lvert f_{\mathrm{RF}}-f_{\mathrm{LO}}\rvert.
$$

例如接收 1.00 MHz 电台，中频设为 100 kHz。本振可取 900 kHz 或 1.10 MHz，两种配置都会得到 100 kHz 的差频。

![接收 1 MHz 电台时，900 kHz 本振把信号搬到 100 kHz 中频](/assets/notes/signals-communications/communication-systems/eeee2057-noise-and-receivers/superheterodyne-receiver.png){: width="490" }

### 本振范围与镜像频率

目标频道和镜像频道分处本振两侧，距本振同样远，混频后都落到中频。目标与镜像相差两倍中频。高侧本振时，镜像在 $$f_{\mathrm{RF}}+2f_{\mathrm{IF}}$$。低侧本振时，若另一侧的频点为正，镜像在 $$f_{\mathrm{RF}}-2f_{\mathrm{IF}}$$。上例若本振取 1.10 MHz，镜像为 1.20 MHz。应在第一次混频前用射频预选滤波器抑制镜像。

![目标频道与镜像频道以本振为中心对称，两者都产生相同中频](/assets/notes/signals-communications/communication-systems/eeee2057-noise-and-receivers/image-frequency.png){: width="595" }

较高的第一中频把镜像推得更远，便于射频预选滤波器抑制。较低的第二中频便于实现满足频道宽度的窄带滤波，提高邻道选择性。双变频用两次混频兼顾两项要求。第二本振按 $$f_{\mathrm{IF2}}=\lvert f_{\mathrm{IF1}}-f_{\mathrm{LO2}}\rvert$$ 选择，图中使用的是高侧注入。

![双超外差接收机先用较高中频隔离镜像，再用较低中频选择频道](/assets/notes/signals-communications/communication-systems/eeee2057-noise-and-receivers/double-conversion-receiver.png){: width="610" }

本振通常放在高侧。因为 $$f_{\mathrm{LO}}=f_{\mathrm{RF}}+f_{\mathrm{IF}}$$ 时，本振的调谐范围相对其中心频率的比例更小，振荡器更容易做；低侧本振的相对调谐范围更大。

**计算例 1。** 接收 85–175 MHz、中频 50 MHz，高侧本振。

1. 本振范围 $$85+50=135$$ 到 $$175+50=225\,\mathrm{MHz}$$，相对调谐比 225/135 ≈ 1.67；若用低侧本振则为 35–125 MHz，比值约 3.6。
2. 镜像 $$f_{\mathrm{RF}}+2f_{\mathrm{IF}}$$，范围 185–275 MHz。
3. 镜像抑制滤波器可用截止频率低于 185 MHz、高于 175 MHz 的低通滤波器，放在混频器之前。两者之间只有 10 MHz 的过渡带，滤波器要足够陡。

**计算例 2。** 接收 350–550 MHz、中频 150 MHz，高侧本振范围为 500–700 MHz，镜像在 650–850 MHz。镜像与有用频道相距 $$2f_{\mathrm{IF}}=300\,\mathrm{MHz}$$，与本振相距 $$f_{\mathrm{IF}}$$。

## 计算与验证
{: #checks }

| 已知条件或目标 | 独立核对 |
| --- | --- |
| 信噪比 | 功率比用 $$10\log_{10}$$，同一电阻上的电压比用 $$20\log_{10}$$ |
| 相干解调 | 输出信噪比等于输入信噪比 |
| 角度调制的改善 | 频偏或带宽加倍，输出信噪比约提高 6 dB，前提是高于阈值 |
| 本振与镜像 | 高侧本振 $$f_{\mathrm{LO}}=f_{\mathrm{RF}}+f_{\mathrm{IF}}$$，镜像 $$f_{\mathrm{RF}}+2f_{\mathrm{IF}}$$，镜像与本振相距 $$f_{\mathrm{IF}}$$ |
| 镜像抑制 | 镜像抑制在混频前完成，中频滤波器无法区分镜像 |
