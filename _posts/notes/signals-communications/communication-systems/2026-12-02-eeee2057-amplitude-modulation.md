---
title: Amplitude Modulation | 信号频谱与 AM 系统
date: 2026-12-02 00:04:00 +0800
note_order: 20
slug: amplitude-modulation
categories: [Notes, "Signals & Communications", "Communication Systems"]
tags: [notes, eeee2057, communications, amplitude modulation]
description: 从信号的时域与频域描述出发，推导 DSB-LC、DSB-SC、SSB 与 VSB 的频谱、带宽和功率分配，再分析非线性与开关调制器、包络检波的 RC 选取、相干解调和频分复用。
math: true
---

这篇笔记整理自我在 UNNC 三年级修读的 **EEEE2057 Electronic Processing and Communications（H62EPC）** 课程第二学期的调幅部分。通信的基本问题是把基带信息搬到适合传输的载波频率上，并在接收端取回来。振幅调制（AM）用信息改变载波的幅度，是最直观的方式，它的频谱搬移、功率分配和解调方法也是理解后续[角度调制]({% link _posts/notes/signals-communications/communication-systems/2026-12-02-eeee2057-angle-modulation.md %})和[数字通信]({% link _posts/notes/signals-communications/communication-systems/2026-12-02-eeee2057-digital-communications.md %})的基础。

## 信号、频谱与带宽
{: #signals }

一个信号可以按时间波形 $$x(t)$$ 或频谱 $$X(f)$$ 表达。周期性描述波形是否重复，确定性描述信号值能否由模型唯一给定。传输通道可能引入衰减、延时、频率选择性和加性噪声。若通道近似为线性时不变系统，输出频谱为 $$Y(f)=H(f)X(f)$$。

![同一信号的时域波形与傅里叶变换得到的频谱](/assets/notes/signals-communications/communication-systems/eeee2057-amplitude-modulation/time-and-frequency.png){: width="570" }

基带（baseband）是调制前的信息频段。对最高频率为 $$B$$ 的低通信号，正频率基带延伸到 $$B$$，双边频谱覆盖 $$-B$$ 至 $$B$$。通过调制，可把这段频谱搬到各自载频附近，便于用不同频道共用传输介质。波长满足 $$\lambda=v/f$$，其中 $$v$$ 是传播速度。同一介质中，提高载频会减小波长及四分之一波长天线的典型长度。

## 振幅调制 AM
{: #am }

### 带载波双边带调幅

设 $$x(t)$$ 是峰值归一化的基带，$$A_c$$ 是载波峰值，$$\mu$$ 是调制度。带载波的双边带 AM 波形为

$$
s(t)=A_c[1+\mu x(t)]\cos(2\pi f_c t).
$$

对于单音 $$x(t)=\cos(2\pi f_m t)$$，乘积展开给出三条谱线。载波位于 $$f_c$$，峰值为 $$A_c$$。两个边带分别位于 $$f_c-f_m$$ 与 $$f_c+f_m$$，各自峰值为 $$A_c\mu/2$$。基带最高频率为 $$B$$ 时，射频带宽为 $$2B$$。

![单音 AM 的载波及上下边带，两条边带离载波各一个调制频率](/assets/notes/signals-communications/communication-systems/eeee2057-amplitude-modulation/am-single-tone-spectrum.png){: width="590" }

当 $$0\le\mu\le1$$ 时，可从包络的最大值和最小值算出调制度。满调时包络恰好触零。$$\mu>1$$ 时出现过调，包络检波会失真。

$$
\mu=\frac{A_{\max}-A_{\min}}{A_{\max}+A_{\min}}.
$$

![单音 AM 波形与包络的峰值和谷值](/assets/notes/signals-communications/communication-systems/eeee2057-amplitude-modulation/am-envelope-depth.png){: width="490" }

若载波加在电阻 $$R_L$$ 上，其功率为 $$P_c=A_c^2/(2R_L)$$。单音 AM 的每个边带功率为 $$\mu^2P_c/4$$，总功率为 $$P_c(1+\mu^2/2)$$。由此可得两种效率口径：满调时两侧边带合计占总功率的 $$1/3$$，只计其中一个携带独立信息的边带时为 $$1/6$$。

**计算例 1：边带功率占比。** 单音 DSB-AM 的调制度为 0.7。不加调制时发射功率为 8 W（按 1 Ω 归一化），所以载波峰值 $$A_c=4\,\mathrm V$$。每个边带的峰值为 $$\mu A_c/2=1.4\,\mathrm V$$，功率 $$1.4^2/2=0.98\,\mathrm W$$，总功率 $$8+2\times0.98=9.96\,\mathrm W$$，两个边带合计约占 19.7%。同样的结果可由 $$\mu^2/(2+\mu^2)=0.49/2.49$$ 直接得到。

**计算例 2：单个边带的功率。** 载波未调制时有效值 0.5 V，调制度 0.7，调制频率 3 kHz，载频 87 MHz。载波峰值 0.707 V，边带峰值 $$0.7\times0.707/2\approx0.247\,\mathrm V$$，在 1 Ω 上的下边带功率约 0.031 W，位于 86.997 MHz。

### 抑制载波、单边带与残留边带

- **DSB-SC（抑制载波双边带）**。基带直接与载波相乘，射频带宽仍为 $$2B$$。功率全部落在两个边带，两个边带携带相同的基带信息。
- **SSB（单边带）**。保留上边带或下边带，射频带宽为 $$B$$。单音例中，上边带位于 $$f_c+f_m$$。
- **VSB（残留边带）**。保留一个完整边带和另一边带在载波附近的一部分，带宽介于 $$B$$ 与 $$2B$$。模拟电视视频是课程中的应用例子。

![DSB-SC 将基带频谱搬移到载波两侧](/assets/notes/signals-communications/communication-systems/eeee2057-amplitude-modulation/dsb-sidebands.png){: width="520" }

![VSB 保留一个完整边带和另一侧靠近载波的一段频谱](/assets/notes/signals-communications/communication-systems/eeee2057-amplitude-modulation/vsb-spectrum.png){: width="460" }

## AM 调制、检波与频分复用
{: #am-circuits }

### 非线性调制器

把消息 $$m(t)$$ 和载波 $$c(t)$$ 相加后加到二极管等非线性器件上。器件的输出可展开为

$$
v_o=a+b[m(t)+c(t)]+c_2[m(t)+c(t)]^2+\cdots,
$$

平方项展开后含有交叉项 $$2c_2m(t)c(t)$$，它产生 $$f_c\pm f_m$$ 的边带。用中心在 $$f_c$$ 的带通滤波器保留 $$bc(t)+2c_2m(t)c(t)$$，得到带载波的 DSB-AM；直流、基带和二倍频分量被滤除。实际器件还有高阶项，单音情况下会产生 $$f_c\pm2f_m$$ 等互调分量。

开关调制用周期性开关波形乘以基带。开关波形的谐波会在相应频点产生搬移后的频谱副本，输出带通滤波器选取基波附近的副本。并联二极管桥交替短接和放行信号。平衡二极管环在两种状态间交替切换输出极性，理想平衡时可抑制载波直接泄漏。

![二极管环形调制器的载波输入、平衡变压器与输出带通滤波器](/assets/notes/signals-communications/communication-systems/eeee2057-amplitude-modulation/diode-ring-modulator.png){: width="540" }

滤波法产生 SSB 时，可先在较低中频生成 DSB-SC，在该频段滤出一个边带，再混频搬到目标载频并选出所需混频产物。这样可在固定中频利用陡峭滤波器完成边带选择。

![先在较低频率选出单边带，再混频搬到目标射频](/assets/notes/signals-communications/communication-systems/eeee2057-amplitude-modulation/ssb-frequency-conversion.png){: width="600" }

### 包络检波的 RC 取值

二极管为电容快速充电，载波峰值之间由电阻放电。$$RC$$ 太小会留下明显的载波纹波，太大则跟不上包络的下降沿。应让放电时间常数明显大于载波周期，同时保证放电斜率能跟上消息包络。

![二极管包络检波器与并联的电阻、电容](/assets/notes/signals-communications/communication-systems/eeee2057-amplitude-modulation/envelope-detector.png){: width="360" }

![时间常数过大时，电容放电轨迹跟不上下降的包络](/assets/notes/signals-communications/communication-systems/eeee2057-amplitude-modulation/envelope-tracking.png){: width="550" }

单音且 $$0<\mu<1$$ 时，令包络为 $$A_c[1+\mu\cos(\omega_m t)]$$。在下降沿，电容放电的斜率大小约为当前包络值除以 $$RC$$。要跟上包络，$$RC$$ 需小于各下降时刻的比值 $$(1+\mu\cos(\omega_m t))/(\mu\omega_m\sin(\omega_m t))$$。最紧的约束出现在 $$\cos(\omega_m t)=-\mu$$，因此理想模型给出

$$
RC < \frac{\sqrt{1-\mu^2}}{\mu\omega_m}.
$$

**整流检波与包络检波。** 整流检波器的电容充放电很快，跟随载波的每个周期，输出是一串整流后的脉冲，再用低通滤波器取出包络。包络检波器的 $$RC$$ 按上式选取，电容在载波峰值之间只略微放电，输出直接就是包络的近似。两者都要求带载波的 AM 且 $$\mu\le1$$。

### 相干解调与 FDM

用本振 $$\cos(2\pi f_c t+\theta)$$ 乘以 DSB-SC 信号，再低通去掉二倍载频附近的分量，得到 $$m(t)\cos\theta/2$$。本振与载波同相时分量最大，错开 $$90^\circ$$ 时理想输出为零。对于带载波 AM，乘法检波输出还含直流分量。对 SSB，本振的固定相位误差会改变恢复信号中各频率的相位，本振频偏还会搬移其音频频率。接收机可通过导频或载波恢复电路建立参考。

![相干解调器用本振混频，后接低通滤波器与隔直电路](/assets/notes/signals-communications/communication-systems/eeee2057-amplitude-modulation/coherent-am-detector.png){: width="530" }

频分复用（FDM）给各路信号分配不同载频，按各路带宽和保护频带留出间隔。接收端先用带通滤波器选出所需频道，再进行解调。

![多路消息分配到不同载频，接收端用带通滤波器选择频道](/assets/notes/signals-communications/communication-systems/eeee2057-amplitude-modulation/frequency-division-multiplexing.png){: width="645" }

## 计算与验证
{: #checks }

| 已知条件或目标 | 独立核对 |
| --- | --- |
| 调制度 | 由包络最大、最小值算出，应在 0 与 1 之间，否则为过调 |
| 功率分配 | 单音时边带合计占 $$\mu^2/(2+\mu^2)$$，满调时为 1/3 |
| 有效值与峰值 | 题目给有效值时先乘 $$\sqrt2$$ 再按峰值公式计算 |
| 带宽 | DSB 为 $$2B$$，SSB 为 $$B$$，VSB 介于两者之间 |
| 包络检波的 RC | 既要远大于载波周期，又要满足 $$RC<\sqrt{1-\mu^2}/(\mu\omega_m)$$ |
