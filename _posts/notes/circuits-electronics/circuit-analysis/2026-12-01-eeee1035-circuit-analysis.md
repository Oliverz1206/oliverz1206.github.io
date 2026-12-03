---
title: "Circuit Analysis | 直流、交流电路与暂态"
date: 2026-12-01 00:00:00 +0800
note_order: 10
slug: circuit-analysis
categories: [Notes, "Circuits & Electronics", "Circuit Analysis"]
tags: [notes, eeee1035, circuit-analysis, phasors, ac-power, network-theorems, transients]
description: 从电路定律、串并联与电源模型出发，经相量、阻抗、谐振和交流功率补偿，到节点与网孔分析、叠加与戴维南等效，以及一阶、二阶开关暂态，附验证过的算例。
math: true
---

这篇笔记整理自我在 UNNC 二年级修读的 **EEEE1035 Power and Energy（H61PWE）** 课程的电路部分。电路分析的工具只有两类：元件的伏安关系和基尔霍夫定律。直流电路直接列方程；交流稳态用相量把微分关系变成复数代数，进而计算阻抗、谐振和有功、无功功率；网络复杂时用节点电压法、网孔电流法和戴维南等效简化；开关动作之后，再由初值、终值和时间常数写出一阶或二阶暂态响应。同一门课的电网与可再生能源见[电网、三相输电与可再生能源]({% link _posts/notes/power-energy/power-systems-renewables/2026-12-01-eeee1035-power-systems-and-renewables.md %})，磁路、变压器与电机见[磁路、变压器与电机]({% link _posts/notes/power-energy/magnetics-electric-machines/2026-12-01-eeee1035-magnetics-and-machines.md %})。

## 电路基础 {#circuit-basics}

### 电荷、电压与功率符号

电流 $$i=dq/dt$$ 表示电荷流动速率。电流在截面上均匀分布时，电流密度为 $$J=I/A$$，单位为 A/m²。电势差表示单位电荷在两点之间的电势能变化。电动势（EMF）描述电源对单位电荷提供的能量。

采用**被动符号约定**时，电流参考箭头从元件的电压正端流入。此时 $$p=vi$$，$$p>0$$ 表示元件吸收功率，$$p<0$$ 表示元件向外提供功率。若电流参考方向从负端流入，元件吸收的功率写作 $$p=-vi$$。能量用 $$W=\int p\,dt$$ 计算，$$1\,\mathrm{kWh}=3.6\,\mathrm{MJ}$$。

### 电阻、串并联与分压分流

欧姆定律 $$v=iR$$ 适用于电阻值可视为恒定的线性电阻。均匀导体的电阻由电阻率 $$\rho$$、长度 $$\ell$$ 和截面积 $$A$$ 决定。$$G$$ 是元件电导（S），$$\sigma$$ 是材料电导率（S/m）。

$$
\begin{aligned}
R&=\rho\frac{\ell}{A}=\frac{\ell}{\sigma A},\\
G&=\frac{1}{R},\qquad \sigma=\frac{1}{\rho}.
\end{aligned}
$$

| 连接方式 | 各元件共有的量 | 等效电阻 | 分压或分流 |
| --- | --- | --- | --- |
| 串联 | 同一电流 | $$R_{\mathrm{eq}}=\sum_k R_k$$ | $$V_k=V_{\mathrm{tot}}R_k/R_{\mathrm{eq}}$$ |
| 并联 | 同一电压 | $$1/R_{\mathrm{eq}}=\sum_k 1/R_k$$ | $$I_k=I_{\mathrm{tot}}G_k/\sum_m G_m$$ |

电位器的滑动触点将电阻体分为两段，作空载分压时，可用两段电阻的比例计算触点电压。理想短路两端电压为零，理想开路的支路电流为零。

五环电阻的前三环给出有效数字，第四环给出倍率，第五环给出容差。有效数字从 0 到 9 依次对应黑、棕、红、橙、黄、绿、蓝、紫、灰、白。导线材料常在导电性、成本和重量之间权衡，铜和铝是常见选择。

**趋肤效应**会使交流电流在较高频率下更多集中于导体表面，减小有效导电截面。**高温超导体**的临界温度相对传统低温超导体更高，在满足临界温度、磁场和电流等条件时可以进入超导状态。

### 星–三角变换
{: #star-delta }

有些电阻网络（例如不平衡的电桥）既不是串联也不是并联，无法逐步化简。这时可以把三个端子 A、B、C 之间的三角形（Δ）连接换成接到一个公共点的星形（Y）连接，或反过来，使网络变成可以串并联化简的形式。两种连接等效的条件是：任意两个端子之间看进去的电阻（第三个端子开路）都相同。由此解出：

$$
\begin{aligned}
\text{Δ → Y：}\quad R_A&=\frac{R_{AB}R_{CA}}{\Sigma_\Delta},\quad
R_B=\frac{R_{AB}R_{BC}}{\Sigma_\Delta},\quad
R_C=\frac{R_{BC}R_{CA}}{\Sigma_\Delta},\qquad \Sigma_\Delta=R_{AB}+R_{BC}+R_{CA},\\[4pt]
\text{Y → Δ：}\quad R_{AB}&=\frac{\Sigma_Y}{R_C},\quad
R_{BC}=\frac{\Sigma_Y}{R_A},\quad
R_{CA}=\frac{\Sigma_Y}{R_B},\qquad \Sigma_Y=R_AR_B+R_BR_C+R_CR_A.
\end{aligned}
$$

记忆方法：Δ → Y 时，星形某臂等于**夹着该端子的两条三角形边之积**除以三边之和；Y → Δ 时，三角形某边等于星形“两两乘积之和”除以**对面**那一臂。三个电阻相等时，$$R_Y=R_\Delta/3$$。

**例**：$$R_{AB}=10\,\Omega$$、$$R_{BC}=20\,\Omega$$、$$R_{CA}=30\,\Omega$$，和为 60 Ω。换成星形得 $$R_A=5\,\Omega$$、$$R_B=3.33\,\Omega$$、$$R_C=10\,\Omega$$。反向验算：两两乘积之和为 100，$$R_{AB}=100/10=10\,\Omega$$，与原值一致。

这组公式对正弦稳态下的复阻抗同样成立，也用于把平衡三角形三相负载换成每相 $$Z_\Delta/3$$ 的星形负载，按单相计算。

### 电源与基尔霍夫定律

理想电压源规定端电压，理想电流源规定支路电流。受控源的输出取决于电路中另一处的电压或电流。四种类型分别是压控电压源（VCVS）、压控电流源（VCCS）、流控电压源（CCVS）和流控电流源（CCCS）。

- **KCL（电流定律）**。同一节点的电流代数和为零。
- **KVL（电压定律）**。沿闭合回路一周，各段电压变化的代数和为零。

支路连接两个节点。关键节点连接三条或更多支路，关键支路的两端是关键节点，内部可以有串联元件。网孔是平面电路中内部没有其他支路的闭合回路。

对具有 $$n$$ 个节点、$$b$$ 条支路的连通电路，可以列 $$n-1$$ 条独立的 KCL 方程和 $$b-n+1$$ 条独立的 KVL 方程。用关键节点计数时，同时用关键支路计数。支路电流法依次标参考方向、写元件和受控源的约束、列 KCL 与 KVL，最后联立求解。电流算成负数表示实际方向与所设参考方向相反。

### 电容、电感与一阶响应
{: #first-order }

| 性质 | 电容 $$C$$ | 电感 $$L$$ |
| --- | --- | --- |
| 定义 | $$q=Cv_C$$ | 线性电感的磁链 $$\Psi=Li_L$$ |
| 伏安关系 | $$i_C=C\,dv_C/dt$$ | $$v_L=L\,di_L/dt$$ |
| 储能 | $$W_C=Cv_C^2/2$$ | $$W_L=Li_L^2/2$$ |
| 串联等效 | $$1/C_{\mathrm{eq}}=\sum_k 1/C_k$$ | $$L_{\mathrm{eq}}=\sum_k L_k$$ |
| 并联等效 | $$C_{\mathrm{eq}}=\sum_k C_k$$ | $$1/L_{\mathrm{eq}}=\sum_k 1/L_k$$ |
| 直流稳态模型 | 开路 | 短路 |
| 一阶时间常数 | $$\tau=R_{\mathrm{eq}}C$$ | $$\tau=L/R_{\mathrm{eq}}$$ |

**串联电容接直流**：稳态时各电容的电荷相同，所以电压与电容成反比，小电容分得大电压。例如 250 μF 与 150 μF 串联接 160 V：$$C_{\mathrm{eq}}=93.75\,\mu\mathrm F$$，$$Q=15\,\mathrm{mC}$$，两者电压分别为 60 V 和 100 V，储能分别为 0.45 J 和 0.75 J。

表中电感的串并联关系假设元件之间无磁耦合。求时间常数时，从储能元件的端口看入其余电路以求 $$R_{\mathrm{eq}}$$。将独立电压源置零相当于短路，将独立电流源置零相当于开路。受控源保留，必要时加测试源求端口电阻。

在没有相应冲激激励时，$$v_C$$ 和 $$i_L$$ 在开关切换的瞬间连续。先求切换前状态得到 $$x(0^+)$$，再求切换后的直流稳态 $$x(\infty)$$。对稳定的一阶 RC 或 RL 电路，$$t\ge0$$ 时有：

$$
\begin{aligned}
x(t)&=x(\infty)+\Delta x_0\, e^{-t/\tau},\\
\Delta x_0&=x(0^+)-x(\infty).
\end{aligned}
$$

例如，初始未充电的电容通过 $$R$$ 接到直流阶跃 $$V_s$$，则 $$v_C(t)=V_s(1-e^{-t/RC})$$，$$i_C(t)=(V_s/R)e^{-t/RC}$$。初始无电流的电感通过 $$R$$ 接到同一电源，则 $$i_L(t)=(V_s/R)(1-e^{-tR/L})$$，$$v_L(t)=V_se^{-tR/L}$$。若撤去电源并保留电阻放电回路，电容电压或电感电流按同样的时间常数衰减至零。

## 相量、阻抗与谐振 {#ac-phasors}

### 从时域到有效值相量

周期 $$T$$ 内，平均值给出直流分量，有效值（RMS）给出在同一电阻上产生等量平均热功率的直流等效值。

$$
\begin{aligned}
V_{\mathrm{av}}&=\frac{1}{T}\int_0^T v(t)\,dt,\\
V_{\mathrm{rms}}&=\sqrt{\frac{1}{T}\int_0^T v^2(t)\,dt}
\end{aligned}
$$

正弦信号的峰值 $$V_m=\sqrt{2}V_{\mathrm{rms}}$$，角频率 $$\omega=2\pi f$$。同频正弦稳态分析中，取余弦为参考，将幅值和初相位写成复数，相量统一使用 RMS 值。

$$
\begin{aligned}
\underline V&=V_{\mathrm{rms}}\angle\theta_v,\\
v(t)&=\sqrt{2}V_{\mathrm{rms}}\cos(\omega t+\theta_v).
\end{aligned}
$$

例如，$$\underline I=10\angle 30^\circ\,\mathrm A$$ 对应 $$i(t)=10\sqrt{2}\cos(\omega t+30^\circ)\,\mathrm A$$。反过来，若 $$i(t)=10\cos(\omega t+30^\circ)\,\mathrm A$$，相量的模为 $$10/\sqrt{2}\,\mathrm A$$。

### 阻抗和导纳

| 元件 | 阻抗 $$Z$$ | 电流与电压的相位 |
| --- | --- | --- |
| 电阻 | $$R$$ | 同相 |
| 理想电感 | $$j\omega L$$ | 电流滞后电压 $$90^\circ$$ |
| 理想电容 | $$1/(j\omega C)=-j/(\omega C)$$ | 电流超前电压 $$90^\circ$$ |

例如，若 $$v_C(t)=V_m\cos(\omega t+\theta)$$，由 $$i_C=C\,dv_C/dt$$ 得 $$i_C(t)=\omega C V_m\cos(\omega t+\theta+90^\circ)$$。相量形式满足 $$\underline V=Z\underline I$$。串联直接加阻抗，并联直接加导纳：

$$
\begin{aligned}
Z&=R+jX,\\
Y&=\frac{1}{Z}=G+jB=\frac{R-jX}{R^2+X^2}.
\end{aligned}
$$

这里 $$X$$ 是电抗（Ω），$$B$$ 是电纳（S）。电纳和电抗的符号相反。纯电阻时 $$G=1/R$$，纯电抗时 $$B=-1/X$$。

### 串并联的相量画法

**串联**选公共电流为水平参考，把各元件电压作矢量和。**并联**选公共电压为水平参考，把各支路电流作矢量和。下面两列分别列出可直接相加的量。

| 元件组合 | 串联阻抗 $$Z_{\mathrm s}$$ | 并联导纳 $$Y_{\mathrm p}$$ |
| --- | --- | --- |
| RL | $$R+j\omega L$$ | $$1/R-j/(\omega L)$$ |
| RC | $$R-j/(\omega C)$$ | $$1/R+j\omega C$$ |
| LC | $$j(\omega L-1/(\omega C))$$ | $$j(\omega C-1/(\omega L))$$ |
| RLC | $$R+j(\omega L-1/(\omega C))$$ | $$1/R+j(\omega C-1/(\omega L))$$ |

![RL 串联相量图，电感电压沿正虚轴，总电压超前电流](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/series-rl-phasors.png){: .normal width="240" height="201" }
![RC 串联相量图，电容电压沿负虚轴，总电压滞后电流](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/series-rc-phasors.png){: .normal width="240" height="213" }
{: .d-flex .flex-wrap .justify-content-center .gap-3 .align-items-center }

设 $$\varphi=\angle\underline V-\angle\underline I=\angle Z$$。$$\varphi>0$$ 时端口呈感性，$$\varphi<0$$ 时端口呈容性。对并联 RLC，先求 $$Y_{\mathrm p}$$，再用 $$Z_{\mathrm p}=1/Y_{\mathrm p}$$。此时 $$\angle Z_{\mathrm p}=-\angle Y_{\mathrm p}$$，阻抗幅值为

$$
\begin{aligned}
\lvert Z_{\mathrm p}\rvert&=\frac{1}{\sqrt{(1/R)^2+B_{\mathrm p}^2}},\\
B_{\mathrm p}&=\omega C-\frac{1}{\omega L}.
\end{aligned}
$$

![串联 RLC 的电路图](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/series-rlc.png){: .normal width="240" height="36" }
![串联 RLC 的相量图，电感与电容电压沿虚轴反向](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/series-rlc-phasors.png){: .normal width="240" height="262" }
{: .d-flex .flex-wrap .justify-content-center .gap-3 .align-items-center }

![并联 RLC 的电路图](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/parallel-rlc.png){: .normal width="240" height="152" }
![并联 RLC 的相量图，电感与电容电流沿虚轴反向](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/parallel-rlc-phasors.png){: .normal width="240" height="283" }
{: .d-flex .flex-wrap .justify-content-center .gap-3 .align-items-center }

### 串联与并联谐振

理想 RLC 电路在 $$\omega_0=1/\sqrt{LC}$$、$$f_0=\omega_0/(2\pi)$$ 时，电感与电容的端口贡献抵消，输入电压与输入电流同相。下表的并联情形指 $$R$$、$$L$$、$$C$$ 分别为三个独立并联支路。用 $$Q_{\mathrm f}$$ 表示品质因子。

| 判据 | 串联 RLC | 并联 RLC |
| --- | --- | --- |
| 低于 $$f_0$$ | 容性 | 感性 |
| 高于 $$f_0$$ | 感性 | 容性 |
| $$f_0$$ 处的输入阻抗 | $$R$$，阻抗幅值最小 | $$R$$，阻抗幅值最大 |
| 谐振时的抵消量 | $$\underline V_L=-\underline V_C$$ | $$\underline I_L=-\underline I_C$$ |
| 品质因子 | $$Q_{\mathrm f}=\omega_0L/R$$ | $$Q_{\mathrm f}=R/(\omega_0L)$$ |

串联谐振时的电感和电容电压幅值各为端口电压的 $$Q_{\mathrm f}$$ 倍。并联谐振时的电感和电容电流幅值各为输入电流的 $$Q_{\mathrm f}$$ 倍。若没有电阻支路，理想 LC 在谐振点分别表现为串联阻抗为零、并联导纳为零，此时对应零量的相角无定义。

对图中的响应，串联采用恒定电压驱动，并联采用恒定电流驱动。两个半功率点的幅值为峰值的 $$1/\sqrt{2}$$。$$\mathrm{BW}=f_{\mathrm H}-f_{\mathrm L}=f_0/Q_{\mathrm f}$$，品质因子越大，带宽越窄。

![串联谐振曲线，电流在谐振频率处取峰值](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/series-resonance.png){: .normal width="280" height="284" }
![并联谐振曲线，电压在谐振频率处取峰值](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/parallel-resonance.png){: .normal width="280" height="292" }
{: .d-flex .flex-wrap .justify-content-center .gap-3 .align-items-center }

## 交流功率与功率因数补偿 {#ac-power}

### 瞬时功率、有功和无功

设 $$\varphi=\angle\underline V-\angle\underline I$$，$$v(t)=V_m\cos\omega t$$，$$i(t)=I_m\cos(\omega t-\varphi)$$。用乘积化和差公式展开：

$$
\begin{aligned}
p(t)&=\tfrac12 V_m I_m\cos\varphi\\
&\quad+\tfrac12 V_m I_m\cos(2\omega t-\varphi).
\end{aligned}
$$

第二项的周期平均值为零。理想电感和理想电容在周期内反复储能和释能，平均有功为零。

| 量 | 正弦稳态公式 | 单位 |
| --- | --- | --- |
| 有功功率 $$P$$ | $$VI\cos\varphi$$ | W |
| 无功功率 $$Q$$ | $$VI\sin\varphi$$ | var |
| 视在功率 $$\lvert\underline S\rvert$$ | $$VI=\sqrt{P^2+Q^2}$$ | VA |
| 功率因数 PF | $$P/\lvert\underline S\rvert=\cos\varphi$$ | 无量纲 |

表中的 $$V$$ 与 $$I$$ 都是 RMS 值。复功率为 $$\underline S=\underline V\,\underline I^*=P+jQ$$，其中 $$*$$ 表示复共轭。感性负载的电流滞后且 $$Q>0$$，容性负载的电流超前且 $$Q<0$$。报告负载的 PF 时，应同时给出数值和超前或滞后。对可写作 $$Z=R+jX$$ 的线性负载，$$\mathrm{PF}=R/\lvert Z\rvert$$。

### 单相输电与并联电容补偿

在忽略线路电阻和并联电容的简化模型中，线路只含串联电抗 $$X=\omega L$$。令受端电压 $$\underline V_2=V_2\angle0^\circ$$，送端电压 $$\underline V_1=V_1\angle\delta$$，电流从送端流向负载，则 $$\underline V_1=\underline V_2+jX\underline I$$。

![单相输电等效电路，送端经线路电感向负载供电](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/single-phase-line.png){: width="480" height="174" }

![单相线路相量图，感性负载电流滞后受端电压，线路压降与电流相差 90 度](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/single-phase-line-phasors.png){: width="400" height="289" }

将线路电流代入受端复功率 $$\underline S_2=\underline V_2\underline I^*$$，可得：

$$
\begin{aligned}
P_2&=\frac{V_1V_2}{X}\sin\delta,\\
Q_2&=\frac{V_2(V_1\cos\delta-V_2)}{X}.
\end{aligned}
$$

当 $$\lvert\delta\rvert$$ 很小时，$$\cos\delta\approx1$$，所以 $$Q_2\approx V_2(V_1-V_2)/X$$。$$\delta$$ 是送、受端电压之间的角差，$$\varphi$$ 是受端电压与负载电流之间的角差。$$P_2>0$$ 时，可由 $$\tan\varphi=Q_2/P_2$$ 求负载的功率角。

在受端电压与有功需求相同的条件下，功率因数越低，线路所需电流 $$I=P/(V\,\mathrm{PF})$$ 越大。有实际电阻的输电线因此产生更高的 $$I^2R$$ 损耗。在线路受端给感性负载并联电容，可在本地补偿一部分无功。

![并联补偿电路，电容跨接受端负载的两端](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/power-factor-compensation.png){: width="500" height="142" }

若受端 RMS 电压为 $$V$$，并联电容提供的容性无功幅值为 $$\omega CV^2$$。把初始功率角 $$\varphi_1$$ 调到目标 $$\varphi_2$$ 时，所需补偿幅值为 $$P(\tan\varphi_1-\tan\varphi_2)$$。补偿量超过负载的感性无功时，受端会呈容性，线路电流转为超前，受端电压也可能上升。

## 节点、网孔与等效电路 {#network-theorems}

### 节点电压法与超节点

选参考节点为 0 V，对其余节点逐个列 KCL。若把独立电流源对节点的净注入写在右边，连接节点 $$i$$ 和 $$j$$ 的电阻支路在左边贡献 $$(v_i-v_j)/R_{ij}$$。在仅由正电阻和独立电流源组成的节点方程中，对角项是连接该节点的各电导之和，非对角项是跨接两个节点的电导之和取负。交流稳态可用导纳和相量写同样的方程。

![两个非参考节点的原例，节点 1 和节点 2 由两个电阻和一个电流源相连](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/nodal-analysis.png){: width="350" height="303" }

图中 $$I_{s3}$$ 从节点 2 指向节点 1。以 $$G_k=1/R_k$$ 表示各电导，记两个节点之间的总电导为 $$G_{34}=G_3+G_4$$。两条节点方程为：

$$
\begin{aligned}
(G_1+G_2)v_1+G_{34}(v_1-v_2)&=I_{\mathrm{n1}},\\
G_5v_2+G_{34}(v_2-v_1)&=I_{\mathrm{n2}}.
\end{aligned}
$$

其中 $$I_{\mathrm{n1}}=I_{s1}-I_{s2}+I_{s3}$$，$$I_{\mathrm{n2}}=-I_{s3}$$ 为各节点的净注入电流。

- 理想电压源接在某节点与参考节点之间时，该节点的电压由电源直接给出。
- 若理想电压源连接两个非参考节点，把二者围成**超节点**，对跨出边界的支路列 KCL，再按电源的正负端补写电压约束。图中的约束为 $$v_1-v_3=U$$。
- 保留受控源及其控制关系。电流受控于另一个支路时，可用节点电压表达控制电流，或引入额外未知量和对应方程。
- 电压源串联电阻可以作源变换，用 $$V_s/R$$ 的电流源并联同一个 $$R$$ 表示相同的端口特性。理想电流源串联电阻时，支路电流已由电流源给出。若求支路内部电压，仍需计入电阻压降。

![超节点原例，理想电压源跨接节点 1 和节点 3](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/supernode.png){: width="335" height="250" }

### 网孔电流法与超网孔

先对平面电路的各个网孔指定电流方向，通常统一取顺时针，再按每个网孔写 KVL。公共电阻流过的是两个网孔电流的代数差。统一取顺时针时，一条共享支路的电阻在两个方程里的非对角系数都是负值。

![两个网孔共享中间的电阻和电压源支路](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/mesh-analysis.png){: width="390" height="271" }

图中设左、右网孔电流分别为 $$I_a$$ 与 $$I_b$$，都取顺时针。中间支路向上的电流为 $$I_b-I_a$$。有：

$$
\begin{aligned}
(R_1+R_2)I_a-R_2I_b&=U_{s1}-U_{s2},\\
-R_2I_a+(R_2+R_3)I_b&=U_{s2}.
\end{aligned}
$$

只有一个网孔经过理想电流源时，该网孔电流可直接确定。若两个网孔共享理想电流源，就沿两个网孔的外边界列**超网孔** KVL，再用两网孔电流之差等于源电流补一个约束。

### 叠加定理与受控源

在线性电路中，支路电压或电流可以按独立源逐一计算，再按同一个参考方向相加。每次只保留一个独立源，其他独立电压源置零后视为短路，其他独立电流源置零后视为开路。受控源和其控制变量始终保留。先叠加得到总电压或总电流，随后才用它计算功率。

#### 例题 · 两个独立源

以下图底线作参考，求 4 Ω 电阻上端的电压。10 V 源单独作用时用分压得 4 V。4 A 电流源单独作用时从上节点抽取电流，并联电阻 $$6\parallel4=2.4\,\Omega$$，故电压为 −9.6 V。总电压为 −5.6 V。

![10 V 电压源、6 Ω 和 4 Ω 电阻与向下的 4 A 电流源](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/superposition-independent-sources.png){: width="510" height="201" }

#### 例题 · 保留受控电压源

下图中 $$i_1$$ 取经 6 Ω 电阻向右为正，右端电压 $$U$$ 等于中间节点电压减去 $$10i_1$$。10 V 源单独作用时，$$i_1=1\,\mathrm A$$，中间节点为 4 V，故 $$U=-6\,\mathrm V$$。4 A 源单独作用时，中间节点为 9.6 V，$$i_1=-1.6\,\mathrm A$$，故 $$U=25.6\,\mathrm V$$。总电压为 19.6 V。

![含电流控制电压源的叠加例题，输出电压取右端对底线](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/superposition-dependent-source.png){: width="510" height="249" }

### 戴维南、诺顿与最大功率传输

把线性网络与要分析的负载分开。在端口上测得的开路电压为 $$V_{\mathrm{oc}}$$，约定从正端流向外部短路线的电流为 $$I_{\mathrm{sc}}$$。戴维南模型为串联电压源，诺顿模型为并联电流源：

$$
\begin{aligned}
V_{\mathrm{Th}}&=V_{\mathrm{oc}},\\
I_{\mathrm N}&=I_{\mathrm{sc}},\\
R_{\mathrm N}&=R_{\mathrm{Th}}.
\end{aligned}
$$

![同一线性一端口网络的戴维南模型，电压源和电阻串联](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/thevenin-equivalent.png){: .normal width="285" height="165" }
![同一线性一端口网络的诺顿模型，电流源和电阻并联](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/norton-equivalent.png){: .normal width="285" height="81" }
{: .d-flex .flex-wrap .justify-content-center .gap-3 .align-items-center }

求 $$R_{\mathrm{Th}}$$ 时，将独立源置零。若网络仍含受控源，在端口加测试源，把测试电压除以流入网络的测试电流。若已知同一对端口的开路电压和可用的非零短路电流，也可取 $$R_{\mathrm{Th}}=V_{\mathrm{oc}}/I_{\mathrm{sc}}$$。只有受控源的电路可能同时给出零开路电压、零短路电流，此时测试源法仍可直接求端口阻抗。

接入可调电阻 $$R_{\mathrm L}$$ 时，若 $$R_{\mathrm{Th}}>0$$，负载功率在 $$R_{\mathrm L}=R_{\mathrm{Th}}$$ 达到最大：

$$
\begin{aligned}
P_{\mathrm L}&=\frac{V_{\mathrm{Th}}^2 R_{\mathrm L}}
{(R_{\mathrm{Th}}+R_{\mathrm L})^2},\\
P_{\max}&=\frac{V_{\mathrm{Th}}^2}{4R_{\mathrm{Th}}}.
\end{aligned}
$$

例如，$$V_{\mathrm{Th}}=12\,\mathrm V$$、$$R_{\mathrm{Th}}=3\,\Omega$$ 时，取 3 Ω 负载可得 12 W。正弦稳态中，若负载的电阻和电抗都可调、$$\Re(Z_{\mathrm{Th}})>0$$，最大平均功率条件为 $$Z_{\mathrm L}=Z_{\mathrm{Th}}^*$$。

## 开关暂态与二阶 RLC {#transient-analysis}

### 初值、终值与一阶响应

对切换前已处于直流稳态的电路，先用电容开路、电感短路求 $$v_C(0^-)$$ 和 $$i_L(0^-)$$。在无冲激的切换中，$$v_C(0^+)=v_C(0^-)$$，$$i_L(0^+)=i_L(0^-)$$。计算刚切换时的其余支路量，可把电容暂作已知电压源、电感暂作已知电流源。初始电压恰好为零的电容在该瞬间表现为短路，初始电流恰好为零的电感在该瞬间表现为开路。

若切换后会达到直流稳态，再用切换后的拓扑求 $$x(\infty)$$。一阶电路的完整响应为终值加衰减指数项，时间常数见[电容、电感与一阶响应](#first-order)。例如，初始电压 2 V 的 100 μF 电容通过 10 kΩ 电阻接向 5 V 电源，$$\tau=1\,\mathrm s$$，$$v_C(t)=5-3e^{-t/\tau}$$（V）。

### 二阶自然响应、阶跃响应与阻尼

二阶 RLC 通常需要两项初始信息。用原电路的 KVL 或 KCL，把连续的 $$v_C(0^+)$$、$$i_L(0^+)$$ 换成所求变量的初值 $$x(0^+)$$ 和初始斜率 $$x'(0^+)$$。对于恒定阶跃后能达到稳态的电路，可用 $$y=x-x(\infty)$$ 写对应的齐次方程：

$$
\begin{gathered}
y''+2\alpha y'+\omega_0^2y=0,\\
s_{1,2}=-\alpha\pm\sqrt{\alpha^2-\omega_0^2}.
\end{gathered}
$$

在简单串联 RLC 中，按 KVL 得 $$\alpha=R/(2L)$$。在简单并联 RLC 中，按 KCL 得 $$\alpha=1/(2RC)$$。两种电路的无阻尼角频率都是 $$\omega_0=1/\sqrt{LC}$$。比较 $$\alpha$$ 与 $$\omega_0$$ 可决定自然响应的形式。

| 阻尼情况 | 特征根 | 自然响应 $$y(t)$$ |
| --- | --- | --- |
| 过阻尼，$$\alpha>\omega_0$$ | 两个不等实根 | $$A e^{s_1t}+B e^{s_2t}$$ |
| 临界阻尼，$$\alpha=\omega_0$$ | 重根 $$-\alpha$$ | $$(A+Bt)e^{-\alpha t}$$ |
| 欠阻尼，$$\alpha<\omega_0$$ | 共轭复根 $$-\alpha\pm j\omega_d$$ | $$e^{-\alpha t}(A\cos\omega_d t+B\sin\omega_d t)$$ |

其中 $$\omega_d=\sqrt{\omega_0^2-\alpha^2}$$。自然响应取零的外加激励，仍可由切换前储存在电容和电感里的能量引起。对于能够达到直流终值的阶跃响应，将自然项加到该终值上。

#### 例题 · 无源并联 RLC

取 $$R=20\,\mathrm{k}\Omega$$、$$L=8\,\mathrm H$$、$$C=0.125\,\mu\mathrm F$$。设三条支路电流都向下为正，初值为 $$v_C(0^+)=0$$、$$i_L(0^+)=-12.25\,\mathrm{mA}$$。

![并联 RLC 自然响应算例，三支路共用电容端电压](/assets/notes/circuits-electronics/circuit-analysis/eeee1035-circuit-analysis/parallel-rlc-transient.png){: width="420" height="142" }

由 $$\alpha=200\,\mathrm{s^{-1}}$$、$$\omega_0=1000\,\mathrm{rad/s}$$ 可判为欠阻尼，$$\omega_d\approx979.8\,\mathrm{rad/s}$$。电阻初始电流为零，KCL 给出 $$i_C(0^+)=12.25\,\mathrm{mA}$$，故初始斜率为 $$i_C(0^+)/C=98\,000\,\mathrm{V/s}$$。代入初值后，余弦系数为零，正弦系数为 $$98\,000/\omega_d\approx100.0\,\mathrm V$$，因此 $$v(t)\approx100.0e^{-200t}\sin(979.8t)$$（V）。
