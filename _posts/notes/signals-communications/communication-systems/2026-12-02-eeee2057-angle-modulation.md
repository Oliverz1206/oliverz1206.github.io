---
title: FM & PM | 角度调制与鉴频
date: 2026-12-02 00:03:00 +0800
note_order: 21
slug: angle-modulation
categories: [Notes, "Signals & Communications", "Communication Systems"]
tags: [notes, eeee2057, communications, frequency modulation, phase modulation]
description: 用瞬时频率定义 FM 与 PM，推导单音窄带近似、贝塞尔频谱和 Carson 带宽，再分析变容二极管直接调频、Armstrong 间接调频与倍频，以及斜率鉴频和锁相环解调。
math: true
---

这篇笔记整理自我在 UNNC 三年级修读的 **EEEE2057 Electronic Processing and Communications（H62EPC）** 课程第二学期的角度调制部分。[调幅]({% link _posts/notes/signals-communications/communication-systems/2026-12-02-eeee2057-amplitude-modulation.md %})把信息放在载波幅度上，噪声和干扰也主要影响幅度。调频（FM）和调相（PM）保持载波幅度恒定，把信息放在相位里，用更宽的带宽换取更好的抗噪声能力。噪声的定量比较见[噪声与接收机篇]({% link _posts/notes/signals-communications/communication-systems/2026-12-02-eeee2057-noise-and-receivers.md %})。

## FM 与 PM 的定义
{: #fm-pm }

设总相位为 $$\theta(t)=2\pi f_c t+\phi(t)$$。瞬时频率是总相位的变化率除以 $$2\pi$$。以下用 $$k_f$$ 表示调频灵敏度（Hz/V），用 $$k_p$$ 表示调相灵敏度（rad/V）。

$$
f_i(t)=f_c+\frac{1}{2\pi}\frac{d\phi}{dt}.
$$

- **FM** 令 $$f_i(t)-f_c=k_fm(t)$$，所以 $$\phi(t)=2\pi k_f\int_0^t m(u)\,du$$，取零初始相位偏移。
- **PM** 令 $$\phi(t)=k_pm(t)$$，所以瞬时频偏为 $$k_pm'(t)/(2\pi)$$。用 PM 调制积分后的消息可以产生 FM。用 FM 调制微分后的消息可以产生 PM。

### 单音窄带近似

对 $$m(t)=A_m\cos(2\pi f_m t)$$，FM 的峰值频偏为 $$\Delta f=k_f A_m$$，调制指数为 $$\beta=\Delta f/f_m$$。PM 的峰值相偏为 $$\beta_p=k_p A_m$$，其峰值频偏为 $$\beta_p f_m$$。

频偏描述的是瞬时频率偏离载频的最大幅度。要估计频谱的占用范围，还需考虑消息频率。令 $$\omega_m=2\pi f_m$$，当 $$\beta\ll1$$ 时，单音 FM 可作一阶展开：

$$
\frac{s(t)}{A_c}\approx\cos(\omega_c t)
-\beta\sin(\omega_c t)\sin(\omega_m t).
$$

一阶频谱保留载波和一对边带，两个边带的符号相反，近似带宽为 $$2f_m$$。窄带 PM 也可按小相位展开，其正交项与消息本身成正比。

窄带 FM 的近似式 $$\cos(\omega_ct)+\sin(\omega_ct)\,k\!\int m\,dt$$（课程中正交项的符号取决于相位的正负约定）与 DSB-AM 一样只有载波和一对边带，带宽同为 $$2f_m$$，区别在于边带与载波正交，合成后改变的是相位而不是幅度。

### 贝塞尔频谱与 Carson 公式

对任意调制指数的单音 FM，频谱分量出现在 $$f_c+n f_m$$，幅度系数为第一类贝塞尔函数 $$J_n(\beta)$$。载波系数为 $$J_0(\beta)$$，而 $$J_{-n}(\beta)=(-1)^nJ_n(\beta)$$ 给出负阶边带的相位符号。理想角度调制保持载波包络恒定，功率会在载频和各阶边带间重新分布。

![宽带 FM 频谱在载波两侧以消息频率为间隔出现多阶边带](/assets/notes/signals-communications/communication-systems/eeee2057-angle-modulation/fm-bessel-spectrum.png){: width="610" }

实用带宽可按 Carson 公式估计。一般基带用最高消息频率 $$f_{m,\max}$$，单音则代入 $$f_m$$。

$$
B_{\mathrm{RF}}\approx 2(\Delta f+f_{m,\max}).
$$

例如单音 $$f_m=3\,\mathrm{kHz}$$、$$\beta=5$$ 时，$$\Delta f=15\,\mathrm{kHz}$$，估计射频带宽约 36 kHz，即载频两侧各约 18 kHz。按谱线间隔算，每侧约包括第 1 至第 6 阶边带。

## FM 调制与解调电路
{: #fm-circuits }

### 直接调频、Armstrong 调制与倍频

直接调频可用反向偏置的变容二极管控制 LC 振荡器的等效电容。若静态电容为 $$C_0$$，电容变化 $$\Delta C$$ 相对较小，从谐振频率 $$f=1/(2\pi\sqrt{LC})$$ 可得 $$\Delta f/f_0\approx-\Delta C/(2C_0)$$。在合适的偏置附近，消息电压可近似线性控制频偏。

![变容二极管在偏置和消息电压的作用下改变 LC 回路电容](/assets/notes/signals-communications/communication-systems/eeee2057-angle-modulation/varactor-fm.png){: width="395" }

Armstrong 间接调频先对消息积分，再乘以正交载波，将这一小分量与原载波相加，得到窄带 FM 近似。若后续对总相位乘以整数 $$N$$，载频、峰值频偏和调制指数都增至 $$N$$ 倍。用固定本振混频可以调整中心频率，同时保留频偏大小。

![Armstrong 调制将基带积分后送入正交支路，再与原载波相加](/assets/notes/signals-communications/communication-systems/eeee2057-angle-modulation/armstrong-fm.png){: width="590" }

**计算例 1：变容二极管直接调频。** LC 振荡器的电感为 20 µH，无调制时有效电容 2000 pF；1.5 kHz、5 V（有效值）的调制信号使电容最大变化 ±200 pF。

1. $$\omega_{\max}=1/\sqrt{20\,\mu\mathrm H\times1800\,\mathrm{pF}}\approx5.27\,\mathrm{Mrad/s}$$，$$\omega_{\min}=1/\sqrt{20\,\mu\mathrm H\times2200\,\mathrm{pF}}\approx4.77\,\mathrm{Mrad/s}$$，中心 $$\omega_0=5.0\,\mathrm{Mrad/s}$$。
2. 峰值角频偏取两者之差的一半，约 0.25 Mrad/s，即 $$\Delta f\approx40\,\mathrm{kHz}$$。电容变化 10% 时频偏并不对称（向上 0.27、向下 0.23 Mrad/s），这说明直接调频只在小范围内近似线性。
3. 经 4 倍倍频后 $$\Delta f\approx160\,\mathrm{kHz}$$，消息频率不变，调制指数 $$\beta\approx160/1.5\approx107$$（课程按 0.245 Mrad/s 取整得 104）。
4. $$\beta\gg1$$，带宽约 $$2\beta f_m\approx2\Delta f\approx320\,\mathrm{kHz}$$。Carson 公式给出 $$2(160+1.5)\approx323\,\mathrm{kHz}$$。

> 课程解答此处先写峰值角频偏为 0.245 Mrad/s，下一行却写成“0.15 Mrad/s × 4 = 0.98 Mrad/s”，乘式与结果不符；以 0.245 × 4 ≈ 0.98 Mrad/s 为准。题面中的电感应为 20 µH，而不是 20 H。
{: .prompt-warning }

**计算例 2：Armstrong 倍频得到宽带 FM。** 15 MHz 载波经间接调相，最大相偏 0.6 rad，调制频率 1 kHz。单音时最大相偏就是调制指数，$$\beta=0.6$$，$$\Delta f=0.6\,\mathrm{kHz}$$，属于窄带。经 64 倍倍频后 $$\beta=38.4$$，$$\Delta f=38.4\,\mathrm{kHz}$$，载频变为 960 MHz，成为宽带 FM。若需要别的载频，可再与固定本振混频搬移，频偏保持不变。

### 斜率鉴频与锁相环

斜率鉴频把载频放在谐振电路幅频曲线的近似线性斜坡上，把频率变化转成振幅变化，再用包络检波恢复消息。鉴频前的限幅器可抑制幅度扰动。平衡鉴频用两条斜率互补的通道改善可用线性范围。

![斜率鉴频利用调谐回路把频率变化转成包络变化](/assets/notes/signals-communications/communication-systems/eeee2057-angle-modulation/slope-detector.png){: width="540" }

锁相环（PLL）由相位比较器、环路滤波器和压控振荡器（VCO）构成。锁定且输入变化落在环路可跟踪的频带内时，VCO 频率紧随输入。设 VCO 灵敏度为 $$k_v$$，去掉中心频率所需的控制偏置后，控制电压近似为 $$v_d(t)=(k_f/k_v)m(t)$$。

![FM 解调的锁相环由鉴相、低通和 VCO 反馈组成](/assets/notes/signals-communications/communication-systems/eeee2057-angle-modulation/pll-demodulator.png){: width="600" }

## 计算与验证
{: #checks }

| 已知条件或目标 | 独立核对 |
| --- | --- |
| FM 与 PM 的区别 | FM 的频偏正比于消息，PM 的相偏正比于消息；单音 PM 的频偏还随 $$f_m$$ 增大 |
| 调制指数 | $$\beta=\Delta f/f_m$$，小于约 0.3 时按窄带处理 |
| 带宽 | Carson 公式 $$2(\Delta f+f_m)$$；窄带时约 $$2f_m$$ |
| 倍频 | 载频、频偏、调制指数同乘 $$N$$，消息频率不变 |
| 混频 | 搬移中心频率，不改变频偏 |
