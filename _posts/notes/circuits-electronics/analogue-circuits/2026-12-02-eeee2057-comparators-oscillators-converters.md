---
title: Comparators, Oscillators & Converters | 比较器、振荡器与数据转换
date: 2026-12-02 00:08:00 +0800
note_order: 21
slug: comparators-oscillators-data-converters
categories: [Notes, "Circuits & Electronics", "Analogue Circuits"]
tags: [notes, eeee2057, comparators, oscillators, adc, dac]
description: 从比较器与施密特触发器的阈值计算出发，分析维恩桥、松弛、函数发生器和科尔皮兹振荡器的起振与频率，再比较双积分、逐次逼近和并行 ADC 以及 R–2R DAC 的原理、速度与代价。
math: true
---

这篇笔记整理自我在 UNNC 三年级修读的 **EEEE2057 Electronic Processing and Communications（H62EPC）** 课程第一学期的模拟部分。一条混合信号链路可以先用模拟滤波器限制输入带宽，用 ADC 取得离散样值，交给数字电路或处理器运算，再经 DAC 和重建滤波器输出模拟信号。这一篇处理链路两端的电路：比较器与振荡器产生判决和时钟，ADC 与 DAC 完成模拟量与数字量的转换。滤波器见[滤波器篇]({% link _posts/notes/signals-communications/signals-sampling-filters/2026-12-02-eeee2057-filters.md %})，数字电路见[数字电子篇]({% link _posts/notes/circuits-electronics/digital-electronics/2026-12-02-eeee2057-digital-electronics.md %})。

![采样、模数转换、数字处理、数模转换和低通重建的信号链路](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/signal-chain.png){: width="610" }

## 比较器
{: #comparators }

### 运放、比较器与转换速率

理想运放在负反馈且输出未饱和时，可用虚断 $$i_+=i_-=0$$ 和虚短 $$v_+\approx v_-$$ 分析。比较器根据差分输入的符号切换输出。$$v_+>v_-$$ 时输出高电平 $$V_{OH}$$，$$v_+<v_-$$ 时输出低电平 $$V_{OL}$$。实际输出电平由输出级、供电和负载决定。

![比较器以零电压为阈值，将正弦波转换为矩形波](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/zero-crossing.png){: width="550" }

运放的转换速率（slew rate，SR）限制输出电压的最大变化率。对峰值为 $$A$$、频率为 $$f$$ 的正弦输出，所需转换速率为

$$
\mathrm{SR}_{\min}=\max_t\left|\frac{dv_o}{dt}\right|=2\pi f A.
$$

输出为 10 kHz、10 V 峰值的正弦波时，所需 SR 约为 $$0.628\,\mathrm{V}/\mu\mathrm{s}$$。输出为 1 MHz、1 V 峰值时，约需 $$6.28\,\mathrm{V}/\mu\mathrm{s}$$。两者都超过 $$0.5\,\mathrm{V}/\mu\mathrm{s}$$。判断时应取最大斜率，并另查输出摆幅和带宽。

### 齐纳参考与施密特触发器

齐纳二极管反向进入击穿区后，只要电流留在规定范围内，其两端电压就近似为 $$V_Z$$。串联电阻用于限流，可把稳压节点接到比较器的一个输入端作为参考。设计时要检查电流范围与功耗 $$P_Z\approx V_Z I_Z$$。

![使用串联限流电阻和齐纳二极管为比较器提供参考电压](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/zener-reference.png){: width="300" }

固定阈值附近的噪声会造成多次翻转。反相施密特触发器把输入接到负端，正端由输出经 $$R_1$$、$$R_2$$ 分压，$$R_2$$ 接地。令 $$k=R_2/(R_1+R_2)$$，则上、下阈值及迟滞宽度为

$$
\begin{gathered}
V_{UTP}=kV_{OH},\qquad V_{LTP}=kV_{OL},\\
V_{HYS}=V_{UTP}-V_{LTP}.
\end{gathered}
$$

输入上升越过 $$V_{UTP}$$ 时，输出由高变低。输入下降越过 $$V_{LTP}$$ 时，输出由低变高。输入介于两个阈值之间时，输出保持当前状态。

![反相施密特触发器的正反馈分压电路](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/schmitt-circuit.png){: width="255" }

![反相施密特触发器输入上升和下降时的两条切换路径](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/schmitt-hysteresis.png){: width="300" }

**计算例：带偏置和不对称电源的施密特触发器。** 反相施密特触发器的正端经 20 kΩ 接输出，经 $$R$$ 接偏置电压 $$V_b=1\,\mathrm V$$，比较器输出在 +10 V 与 −5 V 之间切换，要求上阈值为 4 V。正端电压为 $$V_b+(V_o-V_b)R/(20\,\mathrm k\Omega+R)$$。

1. 输出为 +10 V 时，$$1+9R/(20\,\mathrm k+R)=4$$，解得 $$R=10\,\mathrm{k\Omega}$$。
2. 输出为 −5 V 时，下阈值 $$1-6\times10/30=-1\,\mathrm V$$。
3. 迟滞宽度 5 V。若叠加在输入上的噪声峰峰值超过 5 V，输出仍会误翻转，迟滞宽度应大于噪声的峰峰值。

偏置电压使两个阈值整体平移，迟滞宽度只由输出摆幅和分压比决定。

## 振荡器
{: #oscillators }

### 反馈振荡与维恩桥

反馈型正弦振荡器由放大器 $$A$$ 和选频反馈网络 $$\beta$$ 组成。振荡频率处的环路相位为 $$0\pmod{2\pi}$$。启动时，小信号环路增益 $$\lvert A\beta\rvert$$ 略大于 1，噪声或上电暂态随环路增益增长。稳幅电路通过随幅度变化的增益，使稳态环路增益回到约 1。

![维恩桥振荡器的 RC 选频网络和运放增益设置](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/wien-bridge.png){: width="360" }

维恩桥的正反馈网络采用串联 RC 和并联 RC。两只电阻相等、两只电容相等时：

$$
\begin{gathered}
\beta(j\omega)=\frac{1}{3+j(\omega RC-1/(\omega RC))},\\
f_0=\frac{1}{2\pi RC}.
\end{gathered}
$$

在 $$f_0$$ 处，相移为零，反馈系数为 $$1/3$$。非反相放大器的稳态电压增益约为 3，即 $$1+R_1/R_2=3$$。可用反并联二极管稳幅，小信号时二极管截止并保留较高增益，振幅增大后二极管导通并降低反馈电阻的等效阻值。

![采用反并联二极管调节增益的维恩桥振荡器](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/wien-amplitude-control.png){: width="330" }

起振时环路增益要略大于 1，振幅建立后再降到 1。若始终大于 1，输出会增长到饱和而削顶；若小于 1，振荡会衰减。除了反并联二极管，也可以用 JFET 作压控电阻自动调节增益。

**计算例。** 要求维恩桥振荡在 1 kHz，取 $$C=10\,\mathrm{nF}$$，则 $$R=1/(2\pi f_0C)\approx15.9\,\mathrm{k\Omega}$$。放大器增益取 3，若接地电阻 $$R_2=10\,\mathrm{k\Omega}$$，反馈电阻 $$R_1=20\,\mathrm{k\Omega}$$，起振时再让 $$R_1$$ 略大于 20 kΩ。

### 松弛振荡器与积分器

把反相施密特触发器和 RC 充放电回路接在一起，输出每次翻转都会改变电容电压所趋近的电平。设正反馈比例为 $$k=R_3/(R_2+R_3)$$，电容经 $$R_1$$ 充放电，$$\tau=R_1C$$。在输出保持为 $$V_o$$ 的一段时间内，电容电压为

$$
v_C(t)=V_o+[v_C(0)-V_o]e^{-t/\tau}.
$$

若输出高、低电平为对称的 $$\pm V_S$$，上升段从 $$-kV_S$$ 充到 $$+kV_S$$，下降段反向进行。代入阈值求得周期 $$T=2R_1C\ln[(1+k)/(1-k)]$$。输出电平不对称时，分别代入两段的初值、终值和阈值计算用时。

![比较器输出经电阻给电容充放电的方波振荡器](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/rc-relaxation.png){: width="345" }

反相积分器用输入电阻 $$R_1$$ 和反馈电容 $$C$$ 得到

$$
v_o(t)=v_o(0)-\frac{1}{R_1C}\int_0^t v_i(\xi)\,d\xi.
$$

把比较器的方波输出 $$v_{\mathrm{com}}$$ 接入积分器，积分器输出按斜率 $$-v_{\mathrm{com}}/(R_1C)$$ 形成线性斜坡。下图的比较节点电压为 $$(R_3v_{\mathrm{com}}+R_2v_o)/(R_2+R_3)$$。令该节点电压为零即可求得反转时的三角波端点 $$v_o=-(R_3/R_2)v_{\mathrm{com}}$$。对称输出电平下，两段斜率的大小相同，周期为 $$4R_1C R_3/R_2$$。

![施密特比较器与反相积分器组成的方波和三角波振荡电路](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/square-triangle-circuit.png){: width="540" }

![积分器输出三角波、比较器输出方波与比较节点的波形](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/square-triangle-waveforms.png){: width="380" }

### 科尔皮兹与石英晶体振荡器

科尔皮兹（Colpitts）振荡器用电容抽头取得反馈，两个串联电容的等效电容 $$C_T$$ 与电感 $$L$$ 决定理想谐振频率。放大器补偿回路损耗，实际频率还受寄生电容和负载影响。

$$
\begin{gathered}
C_T=\frac{C_1C_2}{C_1+C_2},\\
f_0=\frac{1}{2\pi\sqrt{LC_T}}.
\end{gathered}
$$

![采用 BJT 放大与电容分压反馈的科尔皮兹振荡器](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/colpitts.png){: width="365" }

课程电路中，晶体管放大器的跨导为 $$g_m$$，集电极交流负载为 $$R_3$$。令环路频率响应的虚部为零，得到上式的振荡频率；此时环路增益为实数 $$g_mR_3C_2/C_1$$（按课程电路中电容的编号）。起振要求

$$
g_m>\frac{C_1}{C_2R_3}.
$$

振幅增大后晶体管进入非线性区，平均跨导下降，直到环路增益降为 1，振幅稳定下来。这类靠器件非线性限幅的电路称为自限幅振荡器。

**计算例。** $$C_1=C_2=10\,\mathrm{pF}$$，要求 100 MHz。$$C_T=5\,\mathrm{pF}$$，$$L=1/[(2\pi f_0)^2C_T]\approx0.51\,\mu\mathrm H$$。

石英晶体利用压电效应，把电激励与机械振动耦合起来。等效电路中，动支路 $$R_m,L_m,C_m$$ 串联，再与静态电容 $$C_0$$ 并联。忽略损耗和外部负载电容时，串联谐振频率 $$f_s$$ 与并联谐振频率 $$f_p$$ 为

$$
\begin{gathered}
f_s=\frac{1}{2\pi\sqrt{L_mC_m}},\\
f_p=f_s\sqrt{1+\frac{C_m}{C_0}}.
\end{gathered}
$$

通常 $$C_m\ll C_0$$，因此 $$f_p$$ 略高于 $$f_s$$。接入外部并联负载电容时，计算 $$f_p$$ 要将它计入等效并联电容。

![石英晶体的串联 RLC 动支路与并联静态电容](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/quartz-model.png){: width="400" }

## 数据转换
{: #data-converters }

### 采样、量化与分辨率

ADC（analog-to-digital converter）把模拟信号采样、量化并编码。对最高频率为 $$f_{\max}$$ 的基带信号，采样频率取 $$f_s>2f_{\max}$$，工程上还要给抗混叠滤波器留出过渡带。DAC 输出的阶梯波可通过低通重建滤波器恢复所需基带成分。

对于输入范围为 $$[V_{\min},V_{\max})$$ 的理想 $$N$$ 位均匀量化器，共有 $$2^N$$ 个码，码宽为 $$\Delta=(V_{\max}-V_{\min})/2^N$$，即 1 LSB。采用最近电平量化且输入处于可正常量化的范围时，误差最多约为 $$\Delta/2$$。

分辨率不能无限提高，因为噪声限制了能分辨的最小电压。若输入噪声约 10 µV，要让 1 LSB 不小于噪声，16 位 ADC 的满量程至少 $$2^{16}\times10\,\mu\mathrm V\approx0.66\,\mathrm V$$，20 位需要约 10.5 V，30 位则需要约 10.7 kV，显然不现实。

### 双积分、逐次逼近与并行比较型 ADC

**双积分型（dual-slope）。** 积分器先对恒定输入 $$V_{\mathrm{in}}$$ 积分固定时间 $$T_1$$，再切换到反向参考电压 $$-V_{\mathrm{ref}}$$，测量积分器输出返回零点所需的时间 $$T_2$$。对正输入，若 $$T_1=2^N T_c$$，则

$$
\begin{gathered}
V_{\mathrm{in}}T_1=V_{\mathrm{ref}}T_2,\\
\frac{T_2}{T_c}=2^N\frac{V_{\mathrm{in}}}{V_{\mathrm{ref}}}.
\end{gathered}
$$

两段使用同一个积分器，等式中的 $$RC$$ 因子抵消。计数器给出 $$T_2/T_c$$ 对应的整数码。固定积分窗还能平均部分输入噪声。这类 ADC 常用于数字万用表，转换时间随积分窗和输入而变化。

![双积分 ADC 的固定输入积分阶段与反向参考回零阶段](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/dual-slope-waveform.png){: width="390" }

双积分 ADC 不需要采样保持电路，因为它测量的是积分窗内的平均值。把积分窗 $$T_1$$ 取为工频周期的整数倍，可以把工频干扰平均掉。

**计算例 1：工频抑制。** 16 位双积分 ADC 要抑制 50 Hz 干扰，取 $$T_1=2^{16}T_c=20\,\mathrm{ms}$$，最高时钟频率 $$2^{16}/20\,\mathrm{ms}\approx3.28\,\mathrm{MHz}$$。第二段积分最长也是 20 ms，所以最长转换时间约 40 ms。

**计算例 2：4 位双积分。** 时钟周期 20 µs，$$V_{\mathrm{in}}=1.5\,\mathrm V$$，$$V_{\mathrm{ref}}=5\,\mathrm V$$。$$T_2/T_c=2^4\times1.5/5=4.8$$。计数器只能计整数个时钟，若在积分器回零后的下一个时钟沿停止计数，计到 5，输出 `0101`，总转换时间 $$(16+5)\times20\,\mu\mathrm s=420\,\mu\mathrm s$$；若按截断取整，则为 `0100`。

**逐次逼近型（SAR）。** SAR 从最高位开始置位试探。内部 DAC 产生候选电压，比较器据此决定保留或清除该位。理想逐位比较需要 $$N$$ 个时钟周期，实际转换还要考虑采样及电路建立时间。

![比较器、SAR 寄存器和内部 DAC 构成的逐次逼近回路](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/sar-adc.png){: width="400" }

以 $$0\le V_{\mathrm{in}}<8\,\mathrm{V}$$ 的 3 位 ADC 为例，码宽为 1 V。输入 5.6 V 时的试探过程如下。

| 试探位 | 候选码 | 电压 | 保留码 |
| --- | --- | --- | --- |
| 最高位 | `100` | 4 V | `100` |
| 次高位 | `110` | 6 V | `100` |
| 最低位 | `101` | 5 V | `101` |

**并行比较型（flash）。** 电阻串建立各级阈值，$$2^N-1$$ 个比较器同时比较，再把温度计码编码为 $$N$$ 位二进制码。例如同一量程内 4.5 V 高于 1、2、3、4 V 四个阈值，输出 `100`。并行比较速度快，比较器数量、输入负载和功耗随位数增加。

![3 位 flash ADC 的电阻串、七个比较器和编码器](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/flash-adc.png){: width="380" }

逐次逼近型的转换时间与输入无关，$$N$$ 位需要 $$N$$ 个时钟。例如 16 位、1 MHz 时钟需 16 µs。

**计算例 3：逐次逼近的另一个输入。** 同一个 3 位 ADC 输入 3.5 V。第一拍试 `100`（4 V），输入较小，清除最高位；第二拍试 `010`（2 V），保留；第三拍试 `011`（3 V），保留。SAR 依次输出 `100`、`010`、`011`，结果为 `011`。1 MHz 时钟下转换用时 3 µs。

并行比较型的比较器数量为 $$2^N-1$$。16 位时需要 65535 个比较器，若每个耗散 10 mW，总功耗约 655 W，所以 flash ADC 只用于低位数、高速度的场合。

| ADC | 转换时间 | 优点 | 缺点 |
| --- | --- | --- | --- |
| 双积分 | 最长约 $$2^{N+1}T_c$$，随输入变化 | 精度高，抗噪声和工频干扰，无须采样保持 | 慢 |
| 逐次逼近 | $$N$$ 个时钟 | 速度与精度折中，结构简单 | 转换期间输入需保持不变 |
| 并行比较 | 一次比较 | 最快 | 比较器数量、面积和功耗随位数指数增长 |

### R–2R 梯形 DAC

R–2R 网络用两种阻值实现二进制权重。以图中的反相电路为例，反馈电阻为 $$R_f=2R$$。从最低位到最高位记开关电压为 $$V_0$$ 至 $$V_3$$，各位取 0 或 $$V_{\mathrm{ref}}$$。把其他位的电压源置零，利用梯形网络逐级二分，再将各位的结果叠加：

$$
V_{\mathrm{out}}=-\left(\frac{V_0}{8}+\frac{V_1}{4}+\frac{V_2}{2}+V_3\right).
$$

最高位的权重为 1，相邻低一位的权重减半。输出的幅度比例随反馈电阻改变。

![四位 R–2R 梯形 DAC，最高位靠近反相求和节点](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-comparators-oscillators-converters/r-2r-dac.png){: width="525" }

**计算例。** 逻辑高电平 5 V，图中 $$R_f=2R$$。输入 `1000` 时只有最高位为 5 V，电路等效为增益 −1 的反相放大器，$$v_o=-5\,\mathrm V$$。输入 `1101` 时 $$v_o=-(5+2.5+0.625)=-8.125\,\mathrm V$$。

## 计算与验证
{: #checks }

| 已知条件或目标 | 独立核对 |
| --- | --- |
| 施密特触发器阈值 | 分别代入两个输出电平求阈值，迟滞宽度应等于输出摆幅乘以分压比 |
| 运放能否输出给定正弦 | 所需转换速率 $$2\pi fA$$ 要小于器件的 SR |
| 维恩桥起振 | 反馈网络在 $$f_0$$ 处增益 1/3、相移 0，放大器增益略大于 3 |
| 科尔皮兹频率 | 用两个电容的串联值 $$C_T$$ 计算 |
| ADC 码值 | 码宽为满量程除以 $$2^N$$，SAR 每拍只决定一位 |
| R–2R DAC | 每降一位权重减半，最高位单独作用时可以快速核对比例 |
