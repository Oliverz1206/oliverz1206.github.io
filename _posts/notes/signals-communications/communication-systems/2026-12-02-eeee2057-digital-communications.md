---
title: Digital Communications | 采样、数字调制与误码
date: 2026-12-02 00:01:00 +0800
note_order: 23
slug: digital-communications
categories: [Notes, "Signals & Communications", "Communication Systems"]
tags: [notes, eeee2057, communications, digital modulation, pulse shaping, ber]
description: 从采样、PAM、时分复用和串行数据口出发，计算比特率、符号率与信道容量，比较 ASK、FSK、PSK、QPSK、MSK 与 QAM，再用升余弦成形、匹配滤波、Eb/N0 和高斯判决分析带宽效率、功率效率与误码率。
math: true
---

这篇笔记整理自我在 UNNC 三年级修读的 **EEEE2057 Electronic Processing and Communications（H62EPC）** 课程第二学期的数字通信部分。模拟信号先采样、量化成比特流，再把比特映射到载波的幅度、频率或相位上发送。设计数字链路时总在两种资源之间权衡：带宽效率（每赫兹传多少比特）和功率效率（达到一定误码率需要多大信噪比）。模拟调制见[调幅篇]({% link _posts/notes/signals-communications/communication-systems/2026-12-02-eeee2057-amplitude-modulation.md %})，ADC 电路见[数据转换篇]({% link _posts/notes/circuits-electronics/analogue-circuits/2026-12-02-eeee2057-comparators-oscillators-converters.md %})。

## 采样、量化与复用
{: #sampling-multiplexing }

### 采样、PAM 与时分复用

对最高频率为 $$B$$ 的带限基带，采样频率选 $$f_s>2B$$，实际还要为抗混叠滤波器预留过渡带。例如 CD 音频的采样频率是 $$44.1\,\mathrm{kHz}$$，可覆盖约 20 kHz 的音频带宽。脉冲幅度调制（PAM）用一串脉冲的高度表示样值。脉冲高度连续时可以直接传输模拟 PAM。经量化和二进制编码后，样值可用脉冲编码调制（PCM）传输。

![PAM 的每个脉冲以高度表示相应时刻的样值](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/pam-sampling.png){: width="560" }

时分复用（TDM）把各路样值或数据安排到周期性帧的不同时隙。接收端用同步标记确定帧起点，再把时隙分发回各路。若每个样值用 $$N$$ 位编码、单路采样率为 $$f_s$$，则该路 PCM 的原始比特率为 $$Nf_s$$。多路复用时需加上各路数据率以及帧同步等开销。

![多路样值在同一 TDM 帧中按时隙排列，并设置同步电平](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/tdm-frame.png){: width="395" }

对满量程输入跨度 $$V_{\mathrm{FS}}$$ 的理想 $$N$$ 位均匀 ADC，若把量程划为 $$2^N$$ 个等宽量化区间，则码宽 $$q=V_{\mathrm{FS}}/2^N$$。采用区间中心重建且输入处于量程内时，最大误差幅值为 $$q/2$$。量化误差在该区间内近似均匀时，均方误差为 $$q^2/12$$。若题目把满跨度定义为最低码到最高码的电平差，所用的电平间隔为 $$V_{\mathrm{FS}}/(2^N-1)$$，应按题目量程定义计算。

PAM 脉冲之间留有“空闲时间”（dead time）。把另一路 PAM 信号的脉冲插进这些空隙，就得到时分复用：例如四路信号各延迟 $$T/4$$ 依次插入，一个采样周期 $$T$$ 内轮流传送四路样值。

### 串行数据传输

实际系统很少直接传送原始 PAM 波形，而是先数字化，再以多路复用的串行比特流传输，这样抗干扰能力强得多。完整链路为：抗混叠低通滤波（理想为“砖墙”滤波器）→ ADC → 数字处理 → DAC → 重建低通滤波。

ADC/DAC 与处理器之间可用并行口或串行口连接。并行口每个比特一根数据线，速度快但连线多；串行口只需发送数据线 $$D_{Tx}$$、接收数据线 $$D_{Rx}$$、位时钟 CLK 和帧同步 FSync。帧同步标出一个字（例如 16 位，最高位在前）的起点，接收端据此在每个时钟沿收一位，收满一个字为一帧。

分辨率和采样率越高，重建质量越好，但数据量越大、传输越慢。**计算例：**带宽 10 kHz 的信号以 16 位分辨率存储 10 s，最低采样率 20 kHz，至少需要 $$20000\times16\times10=3.2\,\mathrm{Mbit}$$。

### 比特率、波特率与信道容量

$$M$$ 进制调制每个符号承载 $$k=\log_2 M$$ 位时，比特率 $$R_b$$ 与符号率 $$R_s$$ 满足 $$R_b=kR_s$$，符号周期 $$T_s=1/R_s$$。波特表示每秒发送的符号数，带宽还取决于脉冲成形与频谱测量口径。

对带宽为 $$B$$ 的理想低通信道，无噪声、无码间串扰的奈奎斯特比特率上限为 $$2B\log_2M$$。有加性白高斯噪声时，Shannon 容量为 $$C=B\log_2(1+S/N)$$，其中 $$S/N$$ 用线性功率比。例如 $$B=2\,\mathrm{kHz}$$ 的无噪声二电平链路上限为 4 kb/s。在同带宽的高斯信道中，若 $$S/N=15$$，对应容量上限为 8 kb/s。

## I/Q 与二进制键控
{: #digital-keying }

### 正交调制与相干接收

采用 $$I+jQ$$ 作为复包络时，实射频波形可写成

$$
s(t)=I(t)\cos(\omega_c t)-Q(t)\sin(\omega_c t).
$$

若一个符号的星座点为 $$I=A\cos\theta$$、$$Q=A\sin\theta$$，其载波振幅为 $$A$$、相位为 $$\theta$$。接收端分别乘以 $$2\cos(\omega_c t)$$ 和 $$-2\sin(\omega_c t)$$ 再低通，恢复 $$I$$ 和 $$Q$$。若本振的相位符号约定不同，收发两端需要采用同一个约定。

![I 与 Q 分别乘以相差九十度的本振，再合成为射频信号](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/iq-modulator.png){: width="530" }

![接收机的两条正交混频支路经低通后恢复 I 和 Q 分量](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/iq-demodulator.png){: width="540" }

### ASK、FSK 与 BPSK

- **ASK（幅移键控）**使用不同载波振幅表示符号。开关键控（OOK）是两级 ASK 的一种，一个状态发射载波，另一个状态关闭载波。接收端可比较包络或相干相关输出与门限。
- **BFSK（二进制频移键控）**在每个符号内选用一个频率。若两频点为 $$f_c\pm\Delta f$$，它们相隔 $$2\Delta f$$。接收端可比较两路相关值，或比较两个频带的能量。若每路频谱以频点为中心延展 $$B$$，整体频带跨度估计为 $$2(B+\Delta f)$$。
- **BPSK（二进制相移键控）**用相差 $$\pi$$ 的相位表示 0 和 1，波形可写为 $$\pm A\cos(\omega_c t)$$。相干接收将射频映射为正、负的基带判决量。

![OOK 只在有效比特期间发射载波](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/ook-waveforms.png){: width="280" }

![BFSK 两个频点与各自的频谱主瓣](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/fsk-spectrum.png){: width="470" }

![BPSK 的时域波形在符号取值改变时切换两个反相载波](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/bpsk-waveforms.png){: width="600" }

## QPSK、MSK 与 QAM
{: #constellations }

### QPSK、OQPSK 与旋转星座

QPSK 用四个相隔 $$\pi/2$$ 的相位表示每个符号的 2 位。常见星座从 $$\pi/4$$ 或 0 起算，这两组点整体相差 $$\pi/4$$。在同一比特率下，QPSK 的符号率是 BPSK 的一半。在脉冲成形相同的条件下，所需带宽也随符号率降低。

![对角线上的 QPSK 星座与旋转后落在坐标轴上的星座](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/qpsk-constellations.png){: width="540" }

普通 QPSK 可能从一个点跳到对径点。经带限成形时，这类跳变会带来较深的包络起伏。OQPSK 把 Q 路延后一个比特周期，亦即半个符号周期，使 I、Q 两路不在同一时刻切换，最大相位步进为 $$90^\circ$$。$$\pi/4$$-QPSK 在两组相差 $$\pi/4$$ 的星座之间交替，最大相位步进为 $$135^\circ$$。8-PSK 用八个相位承载每符号 3 位，相邻相位间隔为 $$45^\circ$$。

![OQPSK 将正交支路延后一个比特周期](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/oqpsk-timing.png){: width="620" }

![π/4-QPSK 交替使用两组相差四十五度的四点星座](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/pi4-qpsk.png){: width="385" }

**计算例：QPSK 的相位序列。** 比特流 `1010011101` 按两位一组分成 `10`、`10`、`01`、`11`、`01`。取第一位为 I、第二位为 Q，1 映射为 +1、0 映射为 −1，载波相位为 $$\arctan(Q/I)$$ 所在象限的角度：`10` 为 −45°，`01` 为 135°，`11` 为 45°。相位序列为 −45°、−45°、135°、45°、135°，相邻符号间的跳变依次为 0°、180°、−90°、+90°。其中 180° 的跳变正是 OQPSK 要避免的情况。具体的映射关系随系统约定而定，换一种映射，相位会整体旋转或重新排列。

### 连续相位的 MSK 与 GMSK

MSK（最小频移键控）是调制指数为 $$1/2$$ 的二进制连续相位 FSK，也可用半正弦成形的交错 I/Q 支路实现。设比特周期为 $$T_b$$，两频点相对载波的偏移量为 $$\pm1/(4T_b)$$。两频点之间的距离为 $$1/(2T_b)$$。每个比特区间的相位增量相对载波为 $$\pm\pi/2$$。波形在比特边界处相位连续，理想包络恒定。

![MSK 的交错 I/Q 支路采用半正弦脉冲成形](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/msk-modulator.png){: width="520" }

GMSK 先对基带数据做高斯滤波，再作连续相位调制。这样可以进一步抑制带外功率，滤波会让一个比特的影响扩展到相邻比特区间，接收机需要处理由此引入的符号间记忆。

### QAM 的幅度、相位与星座距离

QAM 用不同的 I、Q 电平把信息编码在振幅与相位中。16-QAM、32-QAM 与 256-QAM 分别承载每符号 4、5、8 位。固定平均符号能量时，增加星座点数通常会缩小最小点距，因此在给定误码率下需要更高的信噪比，并对放大器线性度、增益误差和相位误差提出更高要求。

![16-QAM 星座用四级 I 和四级 Q 形成十六个点](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/16-qam.png){: width="310" }

| 调制 | 每符号比特数 | 符号率 |
| --- | --- | --- |
| ASK、PSK、FSK、MSK | 1 | 等于比特率 |
| QPSK | 2 | 比特率的 1/2 |
| 8-PSK | 3 | 比特率的 1/3 |
| 16-QAM | 4 | 比特率的 1/4 |

## 脉冲成形、码间串扰与误码
{: #isi-ber }

### 奈奎斯特零串扰条件

令 $$p(t)$$ 为发射滤波、信道和接收滤波合成后的脉冲响应。若在符号采样时刻满足 $$p(0)=1$$ 且 $$p(nT_s)=0$$（非零整数 $$n$$），则相邻脉冲可以在连续波形上重叠，并在理想采样时刻保持零码间串扰（ISI）。采样偏移或信道失真会破坏零点对齐。

![相邻脉冲在当前符号的判决采样时刻恰好经过零点](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/nyquist-zero-isi.png){: width="560" }

升余弦（raised cosine）用滚降系数 $$\alpha$$ 表示过渡带宽，$$0\le\alpha\le1$$。单边基带带宽为 $$(1+\alpha)R_s/2$$，移到载波后的双边带射频带宽为 $$(1+\alpha)R_s$$。较大的 $$\alpha$$ 使用更宽的频带，同时使时域旁瓣衰减更快。收发两端各用一个理想根升余弦滤波器时，级联响应为升余弦。

![不同滚降系数对应的升余弦频率响应](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/raised-cosine-spectrum.png){: width="530" }

![升余弦的时域图是脉冲响应，不同滚降系数都在其他符号采样点取零](/assets/notes/signals-communications/communication-systems/eeee2057-digital-communications/raised-cosine-pulses.png){: width="530" }

例如 16-QAM 承载 40 Mb/s，通过 $$\alpha=0.25$$ 的升余弦链路传输。符号率为 10 Mbaud，单边基带带宽为 6.25 MHz，射频带宽为 12.5 MHz。

**计算例：给定带宽求最大比特率。** 载频 1.2 GHz、传输带宽 200 kHz，采用滚降系数 0.8 的成形滤波器和 16-PSK。射频带宽 $$B_T=(1+\alpha)R_s$$，所以 $$R_s=200/1.8\approx111\,\mathrm{kBd}$$，每符号 4 位，最大比特率约 444 kb/s。

成形滤波器的作用是限制发射信号的带宽，抑制高频谐波，同时控制码间串扰。常用的有升余弦（奈奎斯特）、半正弦和高斯滤波器。滤波器越窄越难实现，也会带来更多码间串扰、过冲和更高的峰值功率。

### 带宽效率与最小带宽

带宽效率定义为比特率与所需带宽之比（b/s/Hz）。课程例题把“最小信号带宽”取为符号率，即理想奈奎斯特成形下的射频带宽。

| 例子 | 计算 | 结果 |
| --- | --- | --- |
| PSK，36 kb/s，符号率 18 kBd | 每符号 2 位 | QPSK，带宽效率 2 |
| 8-PSK，36 kb/s | 符号率 12 kBd | 最小带宽 12 kHz，带宽效率 3 |
| 16-PSK，48 kb/s | 符号率 12 kBd | 最小带宽 12 kHz，带宽效率 4 |
| 16-PSK，10 Mb/s，载频 40 MHz | 符号率 2.5 MBd | 课程取最小带宽 2.5 MHz、传输带宽 5 MHz |

> 课程第一个例子把 36 kb/s 和 18 kBd 写成了 36 MHz 和 18 MHz，单位应为 kHz。最后一个例子又把“传输带宽”取为最小带宽的两倍，与前几例的口径不同。计算带宽时应先写明用的是哪种定义：理想奈奎斯特成形下射频带宽为 $$R_s$$，滚降系数为 $$\alpha$$ 时为 $$(1+\alpha)R_s$$。
{: .prompt-warning }

### 高斯噪声下的二元判决

在加性高斯噪声模型中，发射符号决定判决量的均值，噪声使判决量围绕该均值波动。等概符号、相同噪声方差且误判代价相同的条件下，最优门限在两均值的中点。误码概率是对应高斯分布落到门限另一侧的尾部面积。记标准正态分布的右尾概率为 $$Q(x)$$，判决量的噪声标准差为 $$\sigma$$。

- **OOK** 的均值为 0 和 $$A$$，门限为 $$A/2$$，误码概率为 $$Q(A/(2\sigma))$$。
- **双极性二元信号**的均值为 $$-A$$ 和 $$A$$，门限为 0，误码概率为 $$Q(A/\sigma)$$。

在相同噪声方差与误码率下，按判决点的平均信号平方值比较，等概 OOK 需要双极性方案两倍的平均功率。更高进制的星座要结合点间距离和比特映射分析，符号错误率与比特错误率应分别计算。

接收端在采样前使用匹配滤波器，它的冲激响应与发送脉冲在时间上互为镜像，能在判决时刻使信噪比最大。

### 比特信噪比与误码率曲线

比较不同调制方式时，常用每比特能量与噪声功率谱密度之比 $$E_b/N_0$$。它与载噪比的关系为

$$
\mathrm{CNR}=\frac{E_b}{N_0}\cdot\frac{R_b}{B},
$$

其中 $$R_b$$ 是数据率，$$B$$ 是信道带宽。误码率对 $$E_b/N_0$$ 的曲线称为瀑布图。例如 BPSK 要达到 $$10^{-2}$$ 的误码率，约需 4 dB 的 $$E_b/N_0$$。进制越高，达到同一误码率所需的 $$E_b/N_0$$ 越大。

**比较例：QPSK 与 32-PSK。** 要求误码率 $$10^{-4}$$。32-PSK 每符号 5 位，QPSK 每符号 2 位，32-PSK 的带宽效率是 QPSK 的 2.5 倍。从瀑布图读得，QPSK 约需 12 dB，32-PSK 约需 21 dB，相差 9 dB，即功率约为 8 倍，QPSK 的功率效率高得多。32-PSK 的星座点更密，相邻点相距更近，对噪声和相位误差更敏感。

> 课程解答把误码率要求写成“−4 dB”，应为 $$10^{-4}$$；又说 QPSK 的功率效率“高一倍”，但 9 dB 对应的功率比约为 $$10^{0.9}\approx7.9$$，不是 2。
{: .prompt-warning }

## 计算与验证
{: #checks }

| 已知条件或目标 | 独立核对 |
| --- | --- |
| PCM 比特率 | 采样率乘以每样值位数，再加复用路数和帧开销 |
| 符号率与比特率 | $$R_b=R_s\log_2M$$ |
| 升余弦带宽 | 基带 $$(1+\alpha)R_s/2$$，射频 $$(1+\alpha)R_s$$ |
| 信道容量 | Shannon 公式中 $$S/N$$ 用线性比，不用分贝 |
| 分贝与倍数 | 3 dB 约 2 倍，6 dB 约 4 倍，9 dB 约 8 倍，10 dB 为 10 倍 |
