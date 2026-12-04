---
title: "Deep-Submicron Devices & the CMOS Inverter | 深亚微米器件与 CMOS 反相器"
date: 2026-12-03 00:10:00 +0800
note_order: 50
slug: deep-submicron-devices-and-inverter
categories: [Notes, "Circuits & Electronics", "Digital IC Design"]
tags: [notes, adic, digital IC design, mosfet, velocity saturation, leakage, finfet, inverter, energy-delay]
description: 博士层第一篇。整理短沟道 MOS 的统一电流模型、等效电阻推导、阈值的三种短沟道效应、八类漏电与温度反转、电容分解和 FinFET/GAA 的演进，再定量分析反相器的开关阈值、增益与最低电源电压、负载电容构成、延时对电压和输入斜率的依赖、反相器链最优扇出，以及能量最优尺寸与最小 EDP 电压。
math: true
---

本篇属于博士层，对应上海交大 ADIC 第 2–3 讲（Rabaey 第 3、5 章，Weste 第 2、4 章）。硕士层的长沟道模型与 RC 模型见 [MOS 器件、CMOS 门与版图]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-ece539-mos-devices-and-layout.md %})。这里关心的是：短沟道器件的电流、电容和漏电与长沟道假设差在哪里，这些差别如何改变反相器的设计结论。

## 二极管：数字电路中的寄生元件
{: #diode }

数字 IC 中的 pn 结主要以寄生形式出现：源漏与衬底之间的结、阱与衬底之间的结。正常工作时它们反偏，只贡献电容和漏电。

- 理想二极管方程 $$I_D=I_S\left(e^{V_D/\phi_T}-1\right)$$，$$\phi_T=kT/q\approx26$$ mV（300 K）；反偏时 $$I_D\approx-I_S$$。
- 突变结的耗尽区与结电容：

$$
C_j=\frac{C_{j0}}{\left(1-V_D/\phi_0\right)^m},\qquad
C_{j0}=A_D\sqrt{\frac{\varepsilon_{si}q}{2}\,\frac{N_AN_D}{N_A+N_D}\,\frac{1}{\phi_0}},
$$

  $$m=0.5$$ 为突变结，$$m\approx0.33$$ 为线性缓变结。反偏电压越大，耗尽区越宽，结电容越小。
- 正偏时还有少子存储形成的扩散电容 $$C_D=\tau_T\,dI_D/dV_D$$，数字电路中应避免结正偏。

计算漏端结电容时，反偏电压在翻转过程中变化，可用一个与电压范围相关的等效系数把非线性电容线性化。

## 短沟道 MOS 的静态模型
{: #mos-model }

### 阈值电压与三种短沟道效应

$$
V_T=V_{T0}+\gamma\left(\sqrt{\lvert-2\phi_F+V_{SB}\rvert}-\sqrt{\lvert2\phi_F\rvert}\right).
$$

在此基础上，几何尺寸和偏置还会改变阈值：

| 效应 | 现象 | 原因 |
| --- | --- | --- |
| 短沟道效应（$$V_T$$ 滚降） | $$L$$ 缩短，$$V_T$$ 下降 | 源漏耗尽区占据了沟道下方更多电荷，栅需控制的电荷减少 |
| 漏致势垒降低（DIBL） | $$V_{DS}$$ 增大，$$V_T$$ 下降 | 漏端电场降低源端势垒，漏极像“第二个栅” |
| 窄沟道效应 | $$W$$ 变窄，$$V_T$$ 上升 | 栅场边缘的额外耗尽电荷（与 STI 隔离的结构有关，现代工艺中也可能出现反向窄沟道效应） |

DIBL 使阈值依赖于漏压，因此“关态电流”不只取决于栅压，也取决于电源电压。这是后面堆叠效应和电源降压降漏电的物理基础。

### 速度饱和与统一模型

载流子速度在横向电场超过临界电场 $$\xi_c$$（约 1.5 V/µm）后趋于饱和速度 $$v_{sat}\approx10^5$$ m/s。沟道长度在 0.25 µm 量级时，电源电压下的平均电场早已超过 $$\xi_c$$，器件在 $$V_{DS}=V_{DSAT}<V_{GS}-V_T$$ 时就进入饱和，饱和电流也比平方律预测的小。

Rabaey 用一个分段统一的手算模型同时覆盖截止、线性、速度饱和与夹断饱和：

$$
I_D=k'\frac WL\left(V_{GT}V_{min}-\frac{V_{min}^2}{2}\right)\left(1+\lambda V_{DS}\right),\qquad
V_{min}=\min\left(V_{GT},V_{DS},V_{DSAT}\right),
$$

$$V_{GT}=V_{GS}-V_T$$，$$V_{GT}\le0$$ 时 $$I_D=0$$。三种取最小值的情形分别对应线性区、速度饱和和夹断饱和。长沟道器件 $$V_{DSAT}$$ 很大，自动退化为平方律。速度饱和区中电流对 $$V_{GT}$$ 近似线性，这正是 Sakurai 的 α 幂律模型 $$I_{D}\propto V_{GT}^{\alpha}$$ 中 $$\alpha$$ 介于 1 与 2 之间的原因；先进工艺中 $$\alpha$$ 接近 1–1.3。

### 等效电阻

翻转时器件从 $$V_{DS}=V_{DD}$$ 走到 $$V_{DD}/2$$，对这段区间的瞬时电阻求平均：

$$
R_{eq}=\frac{1}{V_{DD}/2}\int_{V_{DD}/2}^{V_{DD}}\frac{V}{I_{DSAT}(1+\lambda V)}\,dV
\approx\frac34\,\frac{V_{DD}}{I_{DSAT}}\left(1-\frac79\lambda V_{DD}\right),
$$

$$
I_{DSAT}=k'\frac WL\left(\left(V_{DD}-V_T\right)V_{DSAT}-\frac{V_{DSAT}^2}{2}\right).
$$

两个推论：

- $$R_{eq}\propto L/W$$，加宽器件按比例降低电阻；
- $$V_{DD}\gg V_T+V_{DSAT}/2$$ 时 $$R_{eq}$$ 几乎不随 $$V_{DD}$$ 变化（分子分母都正比于 $$V_{DD}$$）；$$V_{DD}$$ 接近 $$V_T$$ 时 $$R_{eq}$$ 急剧增大。这决定了降压节能的边界。

### 亚阈值导通与漏电

$$V_{GS}<V_T$$ 时电流由扩散主导，按指数变化：

$$
I_D=I_S\,e^{\frac{V_{GS}-V_T}{n\phi_T}}\left(1-e^{-V_{DS}/\phi_T}\right)\left(1+\lambda V_{DS}\right),\qquad n=1+\frac{C_d}{C_{ox}}.
$$

亚阈值摆幅 $$S=n\phi_T\ln10$$，理想值（$$n=1$$）在 300 K 时为 60 mV/dec，平面体硅器件典型值 70–100 mV/dec。关态电流 $$I_{off}\approx I_0\,10^{-V_T/S}$$，所以 $$V_T$$ 每降低一个 $$S$$，漏电增大 10 倍。

亚阈值漏电随下列因素增大：$$V_T$$ 降低（指数）、$$V_{DS}$$ 或 $$V_{DD}$$ 升高（DIBL）、温度升高（$$\phi_T$$ 增大且 $$V_T$$ 降低）。

纳米器件的漏电机制可归为八类：pn 结反偏漏电、弱反型（亚阈值）电流、DIBL、栅致漏极漏电（GIDL）、穿通、窄沟道效应、栅氧隧穿、热载流子注入。课件给出的趋势是：电源电压低时以亚阈值加结漏电为主，电源升高后 DIBL 和 GIDL 依次变得显著。

### 温度依赖与温度反转

升温有两个相反的作用：迁移率下降使电流减小，$$V_T$$ 下降使电流增大。

- 超阈值（$$V_{DD}\gg V_T$$）时电流以漂移为主，迁移率效应占优，**高温更慢**；
- 亚阈值和近阈值时电流以扩散为主，$$V_T$$ 下降的指数效应占优，**高温更快**；
- 两者交汇的电压附近延时几乎不随温度变化，称为温度反转点（零温度系数点）。

因此低电压设计的最坏时序角是低温，而不是传统的高温；而漏电在任何电压下都随温度上升。

### 工艺偏差

工艺角用 NMOS/PMOS 各自的快慢组合表示：TT、FF、SS、FS（快 NMOS、慢 PMOS）、SF。全局偏差影响整片晶圆，局部失配影响相邻器件，后者的阈值标准差近似遵循 Pelgrom 关系 $$\sigma_{\Delta V_T}=A_{VT}/\sqrt{WL}$$，所以最小尺寸器件（例如 SRAM 单元）对失配最敏感。电压缩放后 $$V_{DD}-V_T$$ 变小，同样的 $$V_T$$ 偏差造成的延时偏差更大。

## MOS 电容的分解
{: #capacitance }

| 类别 | 组成 | 估算 |
| --- | --- | --- |
| 结构电容 | 栅–源、栅–漏交叠 $$C_{GSO},C_{GDO}$$ | $$C_{ox}x_dW$$，$$x_d$$ 为横向扩散长度 |
| 栅–沟道电容 | $$C_{GCS},C_{GCD},C_{GCB}$$ | 见下表 |
| 结电容 | 源漏对体的底面与侧壁 | $$C_{diff}=C_jL_SW+C_{jsw}\left(2L_S+W\right)$$（三面侧壁） |

| 工作区 | $$C_{GCB}$$ | $$C_{GCS}$$ | $$C_{GCD}$$ | 合计 |
| --- | --- | --- | --- | --- |
| 截止 | $$C_{ox}WL$$ | 0 | 0 | $$C_{ox}WL$$ |
| 线性 | 0 | $$C_{ox}WL/2$$ | $$C_{ox}WL/2$$ | $$C_{ox}WL$$ |
| 饱和 | 0 | $$\tfrac23C_{ox}WL$$ | 0 | $$\tfrac23C_{ox}WL$$ |

数字电路主要工作在截止和饱和区。阈值附近电容变化剧烈，手算时避免把工作点放在那里。源漏寄生电阻 $$R_S=R_\square L_S/W+R_C$$ 随尺寸缩小越来越显著，会削弱有效栅压。

## 先进器件
{: #advanced-devices }

| 阶段 | 关键技术 | 解决的问题 |
| --- | --- | --- |
| 90 nm 起 | 应变硅：拉应变提高电子迁移率，压应变（SiGe 源漏）提高空穴迁移率 | 在不缩小尺寸的情况下提高驱动电流 |
| 45 nm 起 | 高 k 栅介质 + 金属栅 | 栅氧物理厚度可以变大，栅漏电大幅降低；消除多晶硅耗尽 |
| 22 nm 起（Intel 2011） | FinFET / 三栅：栅从三面包围鳍形沟道 | 增强栅控，减小 DIBL 和亚阈值摆幅，降低漏电；有效宽度按鳍数量化 |
| 3 nm / 2 nm 级 | 全环绕栅（GAA）纳米片：栅四面包围堆叠的水平纳米片 | 进一步增强栅控，纳米片宽度可调，恢复连续的器件宽度 |
| 2 nm 级以后 | 背面供电（BSPDN）、互补 FET（CFET） | 把电源网络移到晶圆背面以缓解布线拥塞和 IR 压降；CFET 把 NMOS 与 PMOS 竖直堆叠 |

平面器件缩短沟道后，源漏越来越近，栅对沟道的控制被漏端分走，表现为 $$V_T$$ 滚降、DIBL 增大和亚阈值摆幅变差，晶体管无法有效关断。多栅结构的意义就在于把栅控重新拿回来。

近年的量产节点可以作为参照：英特尔 18A 首次同时采用 RibbonFET（GAA）和 PowerVia 背面供电，Panther Lake 计算模块于 2025 年 10 月开始量产（[Intel](https://www.intel.com/content/www/us/en/newsroom/news/client-computing/intel-unveils-panther-lake-architecture-first-ai-pc-platform-built-on-18a.html)）；台积电 N2 是其首个纳米片 GAA 节点，2025 年第四季度开始量产，并在供电网络中加入了高密度 MIM 电容（[Tom's Hardware](https://tomshardware.com/tech-industry/semiconductors/tsmc-begins-quietly-volume-production-of-2nm-class-chips-first-gaa-transistor-for-tsmc-claims-up-to-15-percent-improvement-at-iso-power)）。课件引用的 ISSCC 2021 三星 3 nm GAA 报告给出相对上一代约 30% 性能、50% 功耗、45% 面积的改进。

## 反相器的静态特性
{: #inverter-dc }

### 开关阈值

$$V_{in}=V_{out}=V_M$$ 时两管都饱和。忽略沟道长度调制、假设两管都速度饱和：

$$
V_M=\frac{\left(V_{Tn}+\dfrac{V_{DSATn}}{2}\right)+r\left(V_{DD}+V_{Tp}+\dfrac{V_{DSATp}}{2}\right)}{1+r},\qquad
r=\frac{k_pV_{DSATp}}{k_nV_{DSATn}}=\frac{v_{satp}W_p}{v_{satn}W_n}.
$$

式中按 Rabaey 的约定 $$V_{Tp}$$、$$V_{DSATp}$$ 取负值。$$V_{DD}$$ 远大于阈值与 $$V_{DSAT}$$ 时，$$V_M\approx rV_{DD}/(1+r)$$。$$r=1$$ 得到 $$V_M=V_{DD}/2$$。$$V_M$$ 对尺寸比不敏感，只随 $$W_p/W_n$$ 的对数缓慢变化，所以靠尺寸大幅移动阈值并不现实（施密特触发器用反馈来做这件事）。

### 增益、噪声容限与最低工作电压

把 VTC 在 $$V_M$$ 附近用斜率为 $$g$$ 的直线近似，可得

$$
V_{IH}=V_M-\frac{V_M}{g},\qquad V_{IL}=V_M+\frac{V_{DD}-V_M}{g},\qquad
NM_H=V_{DD}-V_{IH},\quad NM_L=V_{IL}.
$$

（$$g<0$$。）增益由沟道长度调制决定：

$$
g\approx-\frac{1+r}{\left(V_M-V_{Tn}-V_{DSATn}/2\right)\left(\lambda_n-\lambda_p\right)}.
$$

$$\lambda$$ 越小、器件输出电阻越大，增益越高。电源电压降低时增益逐渐下降。反相器作为再生电路的条件是 $$V_M$$ 处 $$\lvert g\rvert>1$$。亚阈值区的分析（Swanson–Meindl）给出最低工作电压

$$
V_{DD,min}=2\phi_T\ln\left(1+n\right)=2\frac{kT}{q}\ln\left(2+\frac{C_d}{C_{ox}}\right).
$$

理想器件（$$n=1$$）为 $$2\phi_T\ln2\approx36$$ mV，$$n=1.5$$ 时约 48 mV。实际电路受工艺偏差和噪声限制，可靠工作电压远高于此，但这个极限说明了 CMOS 逻辑在原理上可以工作到极低电压。

## 负载电容
{: #load-cap }

反相器输出节点上的电容由四部分组成：

| 分量 | 来源 | 处理 |
| --- | --- | --- |
| $$C_{gd12}$$ | 本级两管的栅漏交叠电容 | 输入和输出反向摆动，Miller 效应使其等效加倍：$$2(C_{GDOn}W_n+C_{GDOp}W_p)$$ |
| $$C_{db1},C_{db2}$$ | 本级两管的漏结电容 | 按结面积与周长计算，并用电压范围的等效系数线性化 |
| $$C_{g3},C_{g4}$$ | 下一级两管的栅电容 | $$(C_{GSO}+C_{GDO})W+C_{ox}WL$$，下一级的 Miller 效应通常忽略 |
| $$C_w$$ | 导线电容 | 与长度成正比 |

前两项属于**本征电容** $$C_{int}$$，随本级尺寸缩放；后两项属于**外部电容** $$C_{ext}$$。记 $$C_{int}=\gamma C_g$$（$$\gamma$$ 为自载系数，典型值接近 1）。

## 反相器的延时
{: #inverter-delay }

$$
t_{pHL}=0.69R_{eqn}C_L,\qquad t_{pLH}=0.69R_{eqp}C_L,\qquad t_p=\frac{t_{pHL}+t_{pLH}}{2}=0.69C_L\frac{R_{eqn}+R_{eqp}}{2}.
$$

### 对电源电压的依赖

代入等效电阻：

$$
t_{pHL}\approx0.52\,\frac{C_LV_{DD}}{(W/L)_nk_n'V_{DSATn}\left(V_{DD}-V_{Tn}-V_{DSATn}/2\right)}.
$$

$$V_{DD}$$ 较高时延时几乎不变；$$V_{DD}$$ 接近 $$V_{Tn}+V_{DSATn}/2$$ 时延时迅速增大。降压的收益在功耗，代价在这里。

### 对输入斜率的依赖

实际输入不是阶跃。一个常用经验式是

$$
t_p\approx\sqrt{t_{p,step}^2+\left(\frac{t_r}{2}\right)^2},
$$

输入越慢，延时越大，同时短路电流持续时间越长。这也是保持各级边沿速率相近的另一个理由。

### PMOS/NMOS 比

令 $$\beta=W_p/W_n$$，$$r=R_{eqp}/R_{eqn}$$（同尺寸时 PMOS 与 NMOS 的电阻比）。上升与下降对称要求 $$\beta=r$$，但这不是平均延时最小的点。对 $$t_p$$ 求极值：

$$
\beta_{opt}=\sqrt{r\left(1+\frac{C_w}{C_{dn1}+C_{gn2}}\right)}.
$$

导线电容可以忽略时 $$\beta_{opt}\approx\sqrt r$$，与硕士层得到的“平方根规则”一致。

### 尺寸放大的极限

把驱动反相器放大 $$S$$ 倍，$$R_{eq}=R_{ref}/S$$，$$C_{int}=SC_{iref}$$：

$$
t_p=0.69R_{ref}C_{iref}\left(1+\frac{C_{ext}}{SC_{iref}}\right)=t_{p0}\left(1+\frac{C_{ext}}{SC_{iref}}\right).
$$

$$t_{p0}$$ 是只驱动自身本征电容的**本征延时**，与尺寸无关。$$S$$ 增大时延时趋近 $$t_{p0}$$，过度放大只增加面积和输入电容，延时几乎不再改善。

## 反相器链的最优设计
{: #inverter-chain }

记第 $$j$$ 级的输入电容为 $$C_{g,j}$$，有效扇出 $$f_j=C_{g,j+1}/C_{g,j}$$：

$$
t_{p,j}=t_{p0}\left(1+\frac{f_j}{\gamma}\right),\qquad
t_p=t_{p0}\sum_{j=1}^{N}\left(1+\frac{f_j}{\gamma}\right),\quad \prod_jf_j=F=\frac{C_L}{C_{g,1}}.
$$

**每级扇出相等时最优。** 由算术–几何平均不等式，$$\sum f_j\ge N\left(\prod f_j\right)^{1/N}$$，等号在所有 $$f_j$$ 相等时成立。于是 $$f=F^{1/N}$$，每级延时相同，$$t_p=Nt_{p0}\left(1+F^{1/N}/\gamma\right)$$。

**最优级数。** 令 $$N=\ln F/\ln f$$，

$$
t_p=\frac{t_{p0}\ln F}{\gamma}\cdot\frac{f+\gamma}{\ln f},\qquad
\frac{\partial t_p}{\partial f}=0\ \Rightarrow\ f=e^{\,1+\gamma/f}.
$$

$$\gamma=0$$（忽略自载）时 $$f=e\approx2.72$$；$$\gamma=1$$ 时 $$f\approx3.6$$；$$\gamma=2$$ 时约 4.3。延时在最优点附近很平坦，实践中取 $$f\approx4$$。

![不同自载系数下反相器链总延时随每级扇出的变化](/assets/notes/circuits-electronics/digital-ic-design/adic-device-and-inverter/inverter-chain-fanout.png){: width="600" }

例：$$F=64$$、$$\gamma=1$$，以 $$t_{p0}$$ 为单位：1 级 65，2 级 18，3 级 15，4 级 15.3（$$f=2.8$$）。逻辑努力方法中的“每级努力约 4”就是这个结论在一般逻辑门上的推广，见 [组合逻辑优化]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-adic-combinational-logic.md %})。

## 功耗与能量指标
{: #power }

### 三个分量

$$
P_{tot}=P_{dyn}+P_{dp}+P_{stat}=\left(C_LV_{DD}^2+V_{DD}I_{peak}t_{sc}\right)f_{0\to1}+V_{DD}I_{leak}.
$$

- **动态功耗**：一次 0→1 翻转从电源取能量 $$C_LV_{DD}^2$$，其中 $$\tfrac12C_LV_{DD}^2$$ 存入电容、另一半在上拉管中耗散；下一次放电时电容中的能量耗散在下拉管中。这一结果与电阻大小无关。
- **短路功耗**：负载大时输出变化慢，输入翻转结束前输出几乎未变，短路管两端电压小，短路电流小；负载小时输出先变，短路管承受接近全电源电压，短路电流大。输入与输出边沿速率相等时短路功耗通常不到动态功耗的 10–15%；$$V_{DD}<V_{Tn}+\lvert V_{Tp}\rvert$$ 时短路电流消失。
- **静态功耗**：截止器件的亚阈值漏电、结漏电与栅漏电。

### 能量最优的尺寸

在给定延时约束下，可以用尺寸换电压：先按性能约束放大尺寸，使延时有余量，再降低 $$V_{DD}$$ 把余量用掉。Rabaey 的分析把延时约束写成 $$V_{DD}$$ 与每级扇出 $$f$$ 的关系，再把能量 $$E\propto V_{DD}^2C_{g1}\left[(1+\gamma)(1+f)+F\right]$$ 表成 $$f$$ 的函数。结论是能量存在一个最小点：$$f$$ 太小则需要高电压才能满足延时；$$f$$ 太大则尺寸带来的电容抵消了降压的收益。**为能量而做的过度尺寸放大是浪费**；F 越大，通过尺寸换电压能节省的能量越多。

### PDP 与 EDP

- 功耗–延时积 $$PDP=P_{av}t_p$$，即每次操作的能量，降低电压就能降低，但会牺牲速度；
- 能量–延时积 $$EDP=PDP\cdot t_p=P_{av}t_p^2$$，同时惩罚能量和延时，更适合作为门电路的品质因数。

忽略漏电时，设 $$t_p\propto V_{DD}/(V_{DD}-V_{TE})$$，$$V_{TE}=V_T+V_{DSAT}/2$$：

$$
EDP\propto\frac{V_{DD}^3}{V_{DD}-V_{TE}},\qquad \frac{d\,EDP}{dV_{DD}}=0\ \Rightarrow\ V_{DD,opt}=\frac32V_{TE}.
$$

这个最优电压只取决于阈值，与负载无关。考虑漏电后，过低的电压会让漏电能量上升，最优点进一步右移；能量本身的最小点则位于近阈值或亚阈值区，见 [低功耗与能效设计]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-adic-low-power-design.md %})。

## 计算与验证
{: #checks }

| 已知条件或目标 | 独立核对 |
| --- | --- |
| 统一模型 | $$V_{min}=V_{DS}$$ 时得线性区公式；$$V_{min}=V_{GT}$$ 时得平方律 |
| 等效电阻 | 高电压时 $$R_{eq}$$ 近似与 $$V_{DD}$$ 无关；近 $$V_T$$ 时发散 |
| 亚阈值摆幅 | $$n=1$$、300 K 时为 60 mV/dec |
| 温度反转 | 超阈值高温慢，亚阈值高温快 |
| $$V_{DD,min}$$ | $$2\times26\ \text{mV}\times\ln2\approx36$$ mV |
| 饱和区栅电容 | $$C_{GCS}=\tfrac23C_{ox}WL$$，$$C_{GCD}=0$$ |
| 反相器链 | $$f=e^{1+\gamma/f}$$；$$\gamma=1$$ 时 $$f\approx3.6$$ |
| 最小 EDP | $$V_{DD}=1.5V_{TE}$$ |
