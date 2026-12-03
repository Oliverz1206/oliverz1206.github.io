---
title: "Power Systems & Renewables | 电网、三相输电与可再生能源"
date: 2026-12-01 00:00:00 +0800
note_order: 10
slug: power-systems-and-renewables
categories: [Notes, "Power & Energy", "Power Systems & Renewables"]
tags: [notes, eeee1035, power-systems, three-phase, renewable energy, wind-power, photovoltaics]
description: 从发电、输电到配电的电网结构，三相电路的线、相关系与功率，HVAC 与 HVDC 的选用，再到能量与容量因子、风机的贝兹极限与控制、太阳能热发电与光伏 MPPT，附算例。
math: true
---

这篇笔记整理自我在 UNNC 二年级修读的 **EEEE1035 Power and Energy（H61PWE）** 课程的电网与能源部分。电能从发电厂经升压、输电、降压和配电送到用户；交流电网采用三相制，因为它用较少的导线传输同样的功率，且平衡负载的瞬时功率恒定。可再生电源受风速和日照波动影响，评估时要区分额定功率、实际发出的能量和容量因子。单相交流电路、相量和功率因数补偿见[直流、交流电路与暂态]({% link _posts/notes/circuits-electronics/circuit-analysis/2026-12-01-eeee1035-circuit-analysis.md %})，变压器与电机见[磁路、变压器与电机]({% link _posts/notes/power-energy/magnetics-electric-machines/2026-12-01-eeee1035-magnetics-and-machines.md %})。

## 电网概览 {#grid}

### 从发电到用电

传统电网由集中发电（bulk generation）、高压输电（transmission）、配电（distribution）和用户负载（load）组成。以燃煤机组为例，燃料加热水产生蒸汽，蒸汽驱动汽轮机和发电机。机组出力可以在设备约束下调度（dispatchable）。

分布式风电、光伏可通过电力电子变换器接入配电网。风光出力随天气变动，用户侧电源还可能向配电网反送功率。双向潮流管理、本地微电网、储能和电力市场能帮助协调本地发电与负载需求。

| 术语 | 含义 |
| --- | --- |
| HVAC / HVDC | 高压交流输电 / 高压直流输电 |
| Pylon / Switchgear / Transformer | 输电塔 / 开关设备 / 变压器 |
| Rectification / Inversion | 整流（AC → DC）/ 逆变（DC → AC） |
| DC–DC / AC–AC converter | 直流变换器 / 交流变换器 |
| RES | 可再生能源系统（renewable energy system） |

## 三相电路与输电方式 {#three-phase}

### 线电压、相电压与负载接法

平衡三相电源的三个相电压幅值相等，相位相隔 $$120^\circ$$。线电压 $$V_{\mathrm L}$$ 量在两根线之间，线电流 $$I_{\mathrm L}$$ 流过每根线。下面用 $$V_{\mathrm{ph}}$$ 和 $$I_{\mathrm{ph}}$$ 表示**每相负载元件两端电压**和**流过该元件的电流**。

![三相电源标示相线、中性点、线间电压和相线对中性点电压](/assets/notes/power-energy/power-systems-renewables/eeee1035-power-systems-and-renewables/three-phase-source.png){: width="560" height="259" }

| 负载接法 | 每相元件接在哪里 | 电压关系 | 电流关系 |
| --- | --- | --- | --- |
| 星形 Y | 相线与星点之间 | $$V_{\mathrm{ph}}=V_{\mathrm L}/\sqrt{3}$$ | $$I_{\mathrm{ph}}=I_{\mathrm L}$$ |
| 三角形 Δ | 任意两根相线之间 | $$V_{\mathrm{ph}}=V_{\mathrm L}$$ | $$I_{\mathrm{ph}}=I_{\mathrm L}/\sqrt{3}$$ |

![星形连接，三相负载共用一个星点](/assets/notes/power-energy/power-systems-renewables/eeee1035-power-systems-and-renewables/star-connection.png){: .normal width="250" height="282" }
![星形接法下相电流相隔 120 度的相量图](/assets/notes/power-energy/power-systems-renewables/eeee1035-power-systems-and-renewables/star-phasors.png){: .normal width="250" height="262" }
{: .d-flex .flex-wrap .justify-content-center .gap-3 .align-items-center }

星形接法的线电压来自两个相电压相减，例如 $$\underline V_{AB}=\underline V_{AN}-\underline V_{BN}$$。平衡时，中性线电流为零。负载不平衡且中性线缺失或阻抗较大时，星点可能偏移，各相负载电压需分别求解。中性线和保护接地线承担不同功能。

![三角形连接，每相负载跨接两根相线](/assets/notes/power-energy/power-systems-renewables/eeee1035-power-systems-and-renewables/delta-connection.png){: .normal width="250" height="282" }
![三角形接法的线电流与支路电流相量图](/assets/notes/power-energy/power-systems-renewables/eeee1035-power-systems-and-renewables/delta-phasors.png){: .normal width="250" height="269" }
{: .d-flex .flex-wrap .justify-content-center .gap-3 .align-items-center }

三角形接法的线电流来自两条支路电流相减。若支路方向沿 $$AB$$、$$BC$$、$$CA$$ 依次取正，并取线电流流入负载，则 $$\underline I_A=\underline I_{AB}-\underline I_{CA}$$。表中的 $$\sqrt{3}$$ 关系只给 RMS 幅值。平衡时，相量相减还会带来 $$30^\circ$$ 的相位差。

### 三相功率和效率

设 $$\varphi$$ 是每相负载的电压与电流之差角。对平衡正弦三相系统，三相总功率是每相功率的三倍，两种接法都可用下面的线量公式：

$$
\begin{aligned}
\lvert\underline S\rvert &= 3V_{\mathrm{ph}}I_{\mathrm{ph}}
=\sqrt{3}\,V_{\mathrm L}I_{\mathrm L},\\
P &= \lvert\underline S\rvert\cos\varphi,\\
Q &= \lvert\underline S\rvert\sin\varphi.
\end{aligned}
$$

电机效率 $$\eta=P_{\mathrm{out}}/P_{\mathrm{in}}$$ 用机械输出功率和电气输入**有功**功率计算。以百分比表示时乘 $$100\%$$。功率因数的分母则是输入视在功率。

#### 例题 · 三角形连接的电动机

已知线电压 415 V、线电流 40 A、PF 为 0.8、效率为 74%。按感性电机计算，$$\sin\varphi=\sqrt{1-0.8^2}=0.6$$，所以 $$Q>0$$。

| 所求量 | 代入 | 结果 |
| --- | --- | --- |
| 相电流 | $$40/\sqrt{3}$$ | 23.09 A |
| 视在功率 | $$\sqrt{3}\cdot415\cdot40$$ | 28.75 kVA |
| 输入有功 | $$28.752\cdot0.8$$ | 23.00 kW |
| 无功功率 | $$28.752\cdot0.6$$ | 17.25 kvar |
| 机械输出功率 | $$23.002\cdot0.74$$ | 17.02 kW |
| 损耗功率 | $$23.002\cdot(1-0.74)$$ | 5.98 kW |

### HVAC 与 HVDC 的选用

平衡三相交流的总瞬时功率恒定，且可在一定设计条件下比等效单相输电节省导体材料。交流电网可用变压器改变电压等级。高压直流则可用于远距离、大容量输电、长距离海缆和异步电网互联，通常需要两端换流站，也需要能开断直流故障的保护设备。

在线路电阻、传输电压数值和有功功率都相同的简化支路模型下，$$I_{\mathrm{dc}}=P/V$$，$$I_{\mathrm{ac}}=P/(V\cos\varphi)$$，所以线路电阻损耗比为 $$P_{\mathrm{loss,dc}}/P_{\mathrm{loss,ac}}=\cos^2\varphi$$。实际系统的导体布置、交流电缆充电电流和换流站损耗都需要纳入比较。

交流线路的成本随距离增长更快，直流则要先付出两端换流站的固定成本，所以存在一个成本交点：架空线路通常在数百千米（常举约 800 km 为例），海缆或地下电缆因充电电流大，交点短得多（约 50 km）。具体数值取决于容量、电压等级和项目条件。

## 可再生能源 {#renewables}

### 能量形式与守恒
{: #energy-and-power }

能量是做功的能力，单位焦耳：1 J 是 1 N 的力推动物体移动 1 m 所做的功，量纲为 $$[\mathrm{ML^2T^{-2}}]$$。功率是单位时间内做的功，单位瓦特。电费按**能量**（kWh）计，设备铭牌上的额定值是**功率**（kW；1 hp ≈ 745.7 W）。

能量可以在势能 $$mgh$$、动能 $$\tfrac12mv^2$$（转动为 $$\tfrac12J\omega^2$$）、电能、化学能、热能、光能等形式之间转换，总量守恒，每次转换都有损耗，效率为有用输出与输入之比。例如 10 kg 的水桶在 16 m 高处具有 $$10\times9.81\times16=1569.6$$ J 的势能；不计空气阻力，落地时全部转为动能，速度为 $$\sqrt{2gh}\approx17.7$$ m/s。

### 能量、额定功率与容量因子

风能、太阳能、水能、生物质能、潮汐能和地热能都可用于发电。风光资源的时空分布会影响选址、并网和调度。比较一段时间内的发电量时，用**容量因子**把实际发电量与设备按额定功率持续运行所能发出的电量相比较：

$$
\mathrm{CF}=\frac{E_{\mathrm{actual}}}{P_{\mathrm{rated}}\Delta t}
=\frac{P_{\mathrm{avg}}}{P_{\mathrm{rated}}}
$$

容量因子由统计时段内的发电量决定。转换效率描述给定条件下，输入能量有多少变成了输出能量。

#### 例题 · 屋顶光伏的容量因子

额定 3.85 kW 的屋顶光伏每年发电 2,900 kWh。按 365 天计算，$$\mathrm{CF}=2900/(3.85\cdot8760)\approx8.60\%$$。

### 风能与贝兹极限

叶轮扫掠面积为 $$A=\pi R^2$$。以自由来流速度 $$U$$ 和空气密度 $$\rho$$ 计，扫掠面积上的风功率为质量流率 $$\rho AU$$ 乘以单位质量的动能 $$U^2/2$$。转子从中取走的份额用功率系数 $$C_p$$ 表示。

$$
\begin{aligned}
P_{\mathrm{wind}}&=\tfrac12\rho AU^3,\\
P_{\mathrm{rotor}}&=C_p P_{\mathrm{wind}}.
\end{aligned}
$$

![理想致动盘的上游、盘面和下游流管，尾流速度降低而截面扩大](/assets/notes/power-energy/power-systems-renewables/eeee1035-power-systems-and-renewables/wind-actuator-disk.jpg){: width="340" height="250" }

在理想致动盘模型中，令 $$V_1$$、$$V_2$$ 分别为远上游、远下游的速度，$$V_d$$ 为盘面速度。质量守恒给出 $$A_1V_1=AV_d=A_2V_2$$。盘面推力乘盘面速度等于流体损失的动能率：

$$
\begin{gathered}
\dot m(V_1-V_2)V_d=\tfrac12\dot m(V_1^2-V_2^2),\\
V_d=\frac{V_1+V_2}{2}
\end{gathered}
$$

设 $$x=V_2/V_1$$，以 $$\tfrac12\rho AV_1^3$$ 为参考风功率，则 $$C_p=\tfrac12(1+x)(1-x^2)$$。该式在 $$x=1/3$$ 达到最大值 $$16/27\approx59.26\%$$，即贝兹极限。实际电功率还受叶片气动损失、传动和发电机效率影响。

### 叶尖速比、变速箱与风机控制

叶尖速比 $$\lambda=\omega_m R/U$$，转速 $$n=60\omega_m/(2\pi)$$（rpm）。对给定叶轮，$$C_p$$ 随叶尖速比和桨距角 $$\beta$$ 改变。叶片几何和实度也会影响这条曲线。三叶片是常见的工程设计，兼顾气动效率、载荷和平衡。

低于额定风速且叶轮转速可调时，风机可用最大功率点跟踪（MPPT）把 $$\lambda$$ 保持在最佳值附近。转速达到上限后，最佳叶尖速比可能无法维持。达到额定功率后，通过变桨限制功率。低于切入风速或高于切出风速，机组停止发电。

![一台风机的功率曲线，标出切入风速、额定功率平台和切出风速](/assets/notes/power-energy/power-systems-renewables/eeee1035-power-systems-and-renewables/wind-turbine-power-curve.png){: width="560" height="361" }

#### 例题 · 转速和升速比

风轮直径 60 m，风速 12 m/s，叶尖速比 7，发电机为 50 Hz、8 极同步机。先求风轮角速度 $$\omega_m=7\cdot12/30=2.8\,\mathrm{rad/s}$$，即 26.74 rpm。发电机极对数 $$p=8/2=4$$，由 $$f=pn/60$$ 得 $$n_g=750\,\mathrm{rpm}$$。所需升速比 $$n_g/n_{\mathrm{rotor}}\approx28.05$$，即约 28∶1。

#### 例题 · 贝兹极限功率与直驱发电机

风轮直径 63 m，风速 12 m/s，空气密度 1.2 kg/m³，转速 25 rpm。按贝兹极限，最大输出为 $$\tfrac{16}{27}\cdot\tfrac12\cdot1.2\cdot\pi\cdot31.5^2\cdot12^3\approx1.92\,\mathrm{MW}$$。叶尖速比 $$\lambda=(25\cdot2\pi/60)\cdot31.5/12\approx6.87$$。

**直驱**（direct drive）发电机不用变速箱，发电机与风轮同轴、同转速。若要直接发出 50 Hz，由 $$f=pn/60$$ 得极对数 $$p=60\cdot50/25=120$$，即 240 极。直驱省去了变速箱的维护和损耗，代价是低速多极发电机直径大、重量大；实际机组通常经电力电子变换器并网，不要求发电机本身恰好输出 50 Hz。

#### 例题 · 反求叶轮直径

额定电功率 8 MW，额定风速 12 m/s，取 $$\rho=1.2\,\mathrm{kg/m^3}$$，题目给出的有效功率系数 $$C_p=0.36$$ 已计入电气损耗。由 $$P=C_p\rho\pi R^2U^3/2$$ 得：

$$
\begin{aligned}
D&=2\sqrt{\frac{2P}{C_p\rho\pi U^3}}\\
&=2\sqrt{\frac{2\cdot8\times10^6}{0.36\cdot1.2\cdot\pi\cdot12^3}}\\
&\approx 165.2\,\mathrm m
\end{aligned}
$$

### 太阳能热发电与光伏

**聚光太阳能热发电（CSP）**用定日镜把太阳直射辐射集中到接收器，产生的热量可用于驱动汽轮机。**光伏（PV）**利用半导体结将辐射直接转换为电能。

#### 例题 · 塔式太阳能电站效率

624 面定日镜每面 120 m²，假设每平方米镜面接收 1 kW 辐照功率，电站输出 11 MW。题设下的入射功率约为 $$624\cdot120\cdot1=74\,880\,\mathrm{kW}$$，估算效率为 $$11\,000/74\,880\approx14.7\%$$。

#### 入射角、光伏电池与 MPPT

对于直射光，若 $$G$$ 是垂直于光束方向的辐照度，面积 $$A$$ 的板面与光束的入射角（相对法线）为 $$\theta_i$$，则接收到的直射辐照功率为 $$GA\cos\theta_i$$。机械太阳跟踪通过调整组件朝向减小入射角。

![太阳光束与接收面的几何关系，展示板面倾角如何影响接收的直射辐照](/assets/notes/power-energy/power-systems-renewables/eeee1035-power-systems-and-renewables/solar-incidence.png){: width="300" height="278" }

理想单二极管等效模型把光伏电池表示为光生电流源与二极管并联。短路时 $$V=0$$、电流为 $$I_{\mathrm{sc}}$$，开路时 $$I=0$$、电压为 $$V_{\mathrm{oc}}$$。两种状态下的端口输出功率都为零。可用多个电池串联提高组件输出电压。

![光伏电池等效电路，光生电流在二极管和外部负载之间分流](/assets/notes/power-energy/power-systems-renewables/eeee1035-power-systems-and-renewables/pv-equivalent-circuit.png){: width="430" height="255" }

![不同辐照度下的光伏电池伏安曲线，标出短路电流、开路电压和最大功率矩形](/assets/notes/power-energy/power-systems-renewables/eeee1035-power-systems-and-renewables/pv-current-voltage-curves.png){: width="570" height="335" }

光伏 **MPPT** 通过电力电子变换器调节组件的电气工作点，使 $$P=VI$$ 尽量接近当前辐照度和温度下的最大值。日照跟踪控制的是板面朝向，MPPT 控制的是工作电压与电流。

#### 例题 · 光伏容量因子和额定效率

年发电量 2,850 kWh，额定功率 3.9 kW，受光面积 21 m²。容量因子为 $$2850/(3.9\cdot8760)\approx8.34\%$$。取额定工况下的辐照度为 1 kW/m²，估算额定转换效率为 $$3.9/(21\cdot1)\approx18.6\%$$。
