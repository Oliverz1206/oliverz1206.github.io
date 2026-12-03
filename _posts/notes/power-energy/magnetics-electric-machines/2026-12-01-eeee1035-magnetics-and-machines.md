---
title: "Magnetics & Machines | 磁路、变压器与电机"
date: 2026-12-01 00:00:00 +0800
note_order: 10
slug: magnetics-transformers-and-machines
categories: [Notes, "Power & Energy", "Magnetics & Electric Machines"]
tags: [notes, eeee1035, magnetic circuits, transformers, dc machines, induction machines]
description: 用磁场强度、磁通和磁链建立磁路模型，分析气隙、自感与互感、理想与实际变压器，再推导直流电机的反电动势与转矩、三相感应电机的旋转磁场、转差和等效电路功率流，附算例。
math: true
---

这篇笔记整理自我在 UNNC 二年级修读的 **EEEE1035 Power and Energy（H61PWE）** 课程的磁路与电机部分。变压器和电机都依靠磁场传递能量：变压器在两个电路之间，电机在电路与机械之间。分析时先用磁动势、磁阻和磁链建立磁路模型，再由电磁感应得到电压关系、由电磁力得到转矩。交流电路与功率的基础见[直流、交流电路与暂态]({% link _posts/notes/circuits-electronics/circuit-analysis/2026-12-01-eeee1035-circuit-analysis.md %})，三相系统见[电网、三相输电与可再生能源]({% link _posts/notes/power-energy/power-systems-renewables/2026-12-01-eeee1035-power-systems-and-renewables.md %})。

## 磁场、磁路与变压器 {#magnetics-transformers}

### 磁场强度、磁通与磁链

磁场强度 $$\boldsymbol H$$ 的单位是 A/m，磁通密度 $$\boldsymbol B$$ 的单位是 T（Wb/m²），磁化强度 $$\boldsymbol M$$ 的单位也是 A/m。一般关系为 $$\boldsymbol B=\mu_0(\boldsymbol H+\boldsymbol M)$$。对于线性、各向同性的介质，$$\boldsymbol B=\mu\boldsymbol H$$，其中 $$\mu=\mu_0\mu_r$$，相对磁导率 $$\mu_r$$ 为无量纲量。铁芯接近饱和时，$$B$$ 与 $$H$$ 的关系需要用磁化曲线描述。

安培环路定律将环路上的磁场强度与穿过环路的电流联系起来。无限长直导线在距轴线 $$r$$ 处产生 $$H=I/(2\pi r)$$。对理想长螺线管，或近似均匀的闭合铁芯磁路，$$H\approx NI/\ell$$，其中 $$\ell$$ 是磁场所沿的有效路径长度。$$NI$$ 本身是磁动势，单位为安匝。

几何形状缺少环路对称性时，也可把各段电流元的贡献用毕奥–萨伐尔定律积分。真空中，$$\hat{\boldsymbol r}$$ 从电流元指向场点，$$r$$ 为其距离：

$$
d\boldsymbol B=\frac{\mu_0 I}{4\pi}
\frac{d\boldsymbol\ell\times\hat{\boldsymbol r}}{r^2}
$$

磁通 $$\Phi$$ 是磁通密度在有向面上的通量。若磁场均匀且方向与面法线夹角为 $$\theta$$，则 $$\Phi=BA\cos\theta$$。每匝链过相同磁通时，$$N$$ 匝线圈的总磁链 $$\lambda=N\Phi$$。

$$
\Phi=\int_A\boldsymbol B\cdot d\boldsymbol A,
\qquad \lambda=\sum_k\Phi_k
$$

### 磁路、气隙与励磁电流

用磁路模型近似铁芯时，磁通对应电路中的电流，磁动势对应电压，磁阻对应电阻。对截面积均匀、磁导率可视为常数的一段磁路：

$$
\begin{aligned}
\mathcal F&=NI=\Phi\mathcal R,\\
\mathcal R&=\frac{\ell}{\mu A}.
\end{aligned}
$$

磁阻单位是 A·turn/Wb，也可写作 $$\mathrm{H}^{-1}$$。串联磁路各段近似链过同一磁通，磁阻相加。由于空气的磁导率远低于铁芯的磁导率，很短的气隙也可能贡献大部分总磁阻。气隙边缘的磁通扩散可用增大的有效截面积近似。

#### 例题 · 带气隙铁芯

铁芯平均磁路长约 0.40 m、截面积 12 cm²、相对磁导率 4000。线圈有 400 匝，气隙长 0.50 mm，有效面积比铁芯大 5%。求气隙的磁通密度为 0.50 T 时的电流。

![带气隙的铁芯，标出 400 匝线圈、平均磁路和气隙的位置](/assets/notes/power-energy/magnetics-electric-machines/eeee1035-magnetics-and-machines/air-gap-magnetic-circuit.png){: width="360" height="351" }

取 $$\mu_0\approx4\pi\times10^{-7}\,\mathrm{H/m}$$。铁芯与气隙磁阻分别约为 $$6.63\times10^4$$ 和 $$3.16\times10^5\,\mathrm{A\cdot turn/Wb}$$，串联总磁阻约为 $$3.82\times10^5\,\mathrm{A\cdot turn/Wb}$$。题目给的是**气隙**磁通密度，因此使用气隙有效面积先求磁通，再算励磁电流：

$$
\begin{aligned}
\Phi&=0.50\cdot1.05\cdot12\times10^{-4}\\
&=6.30\times10^{-4}\,\mathrm{Wb},\\
I&=\Phi\mathcal R_{\mathrm{tot}}/N
\approx0.602\,\mathrm A.
\end{aligned}
$$

### 自感、互感与点标记

法拉第定律给出沿所选绕行方向的感应电动势 $$e=-d\lambda/dt$$，负号体现楞次定律。在电流流入电压正端的端口约定下，理想线圈的端电压降为 $$v=d\lambda/dt$$。线性线圈满足 $$\lambda=Li$$，所以 $$v=L\,di/dt$$。

两个线圈共用部分磁通时，线圈 1 的电流在圈 2 中产生磁链 $$\lambda_{21}$$。线性互易系统的互感幅值为

$$
M=\left\lvert\frac{\lambda_{21}}{i_1}\right\rvert
=\left\lvert\frac{\lambda_{12}}{i_2}\right\rvert.
$$

耦合系数 $$k=M/\sqrt{L_1L_2}$$ 介于 0 和 1 之间，反映两个绕组通过公共磁通耦合的程度。

点标记用来确定互感电压的极性。当一个线圈从点端流入的电流增大时，另一个线圈的点端出现相对非点端为正的感应电压。两个端口均采用被动符号约定时，两电流参考箭头同进点端或同出点端，互感项取正号。一进一出时，互感项取负号。

$$
\begin{aligned}
v_1&=R_1i_1+L_1\frac{di_1}{dt}\pm M\frac{di_2}{dt},\\
v_2&=R_2i_2+L_2\frac{di_2}{dt}\pm M\frac{di_1}{dt}.
\end{aligned}
$$

沿用同一套参考方向，在正弦稳态中把微分换成 $$j\omega$$，自感项成为 $$j\omega L_ki_k$$ 对应的相量项，互感项成为带同一正负号的 $$j\omega M$$ 乘对方线圈的电流相量。

### 理想变压器与阻抗折算

变压器靠一次与二次绕组的公共磁通传递能量。对正弦铁芯磁通，感应电压的 RMS 值为 $$E=4.44 fN\Phi_{\max}$$。同一铁芯在给定电压下，降低频率或减少匝数都会增大峰值磁通，铁芯更容易进入饱和。

设一次对二次的匝数比为 $$a=N_1/N_2$$。理想变压器忽略励磁电流、漏磁和损耗。对于二次侧负载电流 $$I_2$$，下列电压与电流关系取 RMS 幅值。二次侧阻抗折算到一次侧时，乘以匝数比的平方。

$$
\begin{aligned}
\frac{V_1}{V_2}&=a,&
\frac{I_1}{I_2}&=\frac{1}{a},\\
Z'_{\mathrm L}&=a^2 Z_{\mathrm L}.
\end{aligned}
$$

例如，240/120 V 的理想变压器连接 12 Ω 负载时，二次电流为 10 A，一次电流为 5 A，一次侧看入的阻抗为 48 Ω。若分析相量的正负和极性，应回到绕组点标记及电流参考方向。

### 实际变压器、损耗与试验读数

真实绕组用串联电阻表示铜损，用串联漏抗表示仅链过本侧绕组的漏磁。并联的励磁电抗 $$X_m$$ 表示建立主磁通所需的电流，铁损电阻 $$R_c$$ 表示磁滞和涡流损耗。叠片铁芯限制涡流，磁滞回线则反映每个周期的磁滞能量损失。

![折算到一次侧的实际变压器近似等效电路，含励磁支路、绕组电阻和漏感](/assets/notes/power-energy/magnetics-electric-machines/eeee1035-magnetics-and-machines/transformer-equivalent.png){: width="590" height="260" }

二次侧电阻、漏抗和负载都可以按 $$a^2$$ 折算到一次侧，然后在同一侧计算。电压调整率比较相同一次侧电压下的二次侧空载、满载 RMS 电压，计算为 $$\mathrm{VR}=(V_{\mathrm{NL}}-V_{\mathrm{FL}})/V_{\mathrm{FL}}$$。容性负载下调整率可能为负。效率为 $$\eta=P_{\mathrm{out}}/(P_{\mathrm{out}}+P_{\mathrm{loss}})$$，其中 $$P_{\mathrm{out}}=V_2I_2\cos\varphi_2$$。在电压和频率近似恒定时，铁损近似固定，铜损随负载电流平方变化。常用近似下，铜损与铁损相等时效率达到峰值。

- **开路试验**在一侧施加额定电压，另一侧开路。测量侧的 $$P_{\mathrm{oc}}$$ 可近似视为铁损。由 $$I_c=P_{\mathrm{oc}}/V_{\mathrm{oc}}$$、$$I_m=\sqrt{I_{\mathrm{oc}}^2-I_c^2}$$ 得到 $$R_c=V_{\mathrm{oc}}/I_c$$ 和 $$X_m=V_{\mathrm{oc}}/I_m$$。
- **短路试验**用较低电压使测量侧达到所需电流，另一侧短路。励磁支路的影响可近似忽略。在测量侧，$$Z_{\mathrm{eq}}=V_{\mathrm{sc}}/I_{\mathrm{sc}}$$，$$R_{\mathrm{eq}}=P_{\mathrm{sc}}/I_{\mathrm{sc}}^2$$，$$X_{\mathrm{eq}}=\sqrt{Z_{\mathrm{eq}}^2-R_{\mathrm{eq}}^2}$$。

两次试验得到的参数各自属于实际测量的一侧。如果分别在高压侧和低压侧测量，画同一张等效电路前应先折算。

## 直流电机与三相感应电机 {#electric-machines}

### 直流电机的反电动势和转矩

定子励磁绕组或永磁体建立磁场。转子中的载流导体在磁场中受力，形成电磁转矩。电刷与换向器随转子转动切换电枢线圈中的电流方向，使平均转矩维持同向。转子导体切割磁场也会产生感应电动势，在电动机运行时其方向与驱动电流的外加电压相反。

设 $$\Phi$$ 为每极主磁通，$$I_a$$ 为电枢电流，$$\omega_m$$ 为转子的机械角速度。忽略电刷压降时，稳态电枢方程与转矩为：

$$
\begin{aligned}
V_a&=E+I_aR_a,\\
E&=k_e\Phi\omega_m,\\
T_{\mathrm{em}}&=k_t\Phi I_a.
\end{aligned}
$$

电磁转换功率为 $$EI_a=T_{\mathrm{em}}\omega_m$$，轴输出还要扣除摩擦、风阻等损耗。转子启动时 $$E=0$$，电枢电阻通常较小，需要限制启动电流。从接线看，他励电机由独立电源提供励磁，并励电机的励磁绕组与电枢并联，串励电机的励磁电流等于电枢电流。串励磁路未饱和时，转矩近似与电流平方成正比。恒磁通下，改变电枢电压可以平移转矩–转速直线。

#### 例题 · 永磁直流电机的转矩–转速曲线

取 $$R_a=0.35\,\Omega$$，把恒定磁通并入电动势和转矩常数后，两者在 SI 制下的数值都是 0.5。理想空载时 $$I_a=0$$。在 8 N·m 时，$$I_a=8/0.5=16\,\mathrm A$$，电枢电阻压降为 5.6 V。

| 电枢电压 | 理想空载角速度 | 8 N·m 时的角速度 |
| --- | --- | --- |
| 100 V | 200 rad/s | 188.8 rad/s |
| 75 V | 150 rad/s | 138.8 rad/s |
| 50 V | 100 rad/s | 88.8 rad/s |

![恒磁通直流电机在三个电枢电压下的转矩–转速特性](/assets/notes/power-energy/magnetics-electric-machines/eeee1035-magnetics-and-machines/dc-motor-torque-speed.png){: width="490" height="320" }

### 三相旋转磁场与转差率

对称三相电流通入在空间错开的定子绕组，形成旋转磁场。设频率为 $$f$$、磁极数为 $$P_{\mathrm{poles}}$$，同步转速 $$n_s$$ 以 rpm 表示，机械转子转速为 $$n_r$$。

$$
\begin{aligned}
n_s&=\frac{120f}{P_{\mathrm{poles}}},\\
s&=\frac{n_s-n_r}{n_s},\\
f_r&=sf \qquad (0\le s\le1).
\end{aligned}
$$

鼠笼转子的导条和端环形成闭合回路，旋转磁场与转子之间的相对运动在转子里感应电流，电流与气隙磁场作用产生转矩。静止时 $$s=1$$。达到同步转速时 $$s=0$$，理想稳态下转子感应电动势与感应转矩为零。带负载作电动机运行时，正常工作点通常在同步转速以下的低转差区。

![感应电机的转矩和定子电流随转速变化，标出起动转矩、最大转矩和同步转速](/assets/notes/power-energy/magnetics-electric-machines/eeee1035-magnetics-and-machines/induction-motor-torque-speed.png){: width="590" height="250" }

### 感应电机等效电路与功率流

在按定子频率建立的每相等效电路中，折算后的转子支路为 $$R'_2/s+jX'_2$$，其中 $$X'_2$$ 是折算后的堵转漏抗。转子电阻项可分成 $$R'_2$$ 与 $$R'_2(1-s)/s$$。前者对应转子铜损，后者对应电磁功率转为机械功率的部分。

设 $$P_{\mathrm{ag}}$$ 为跨过气隙传到转子的三相总有功功率，$$I'_2$$ 为折算后的每相转子 RMS 电流。对电动运行状态：

$$
\begin{aligned}
P_{\mathrm{ag}}&=3(I'_2)^2R'_2/s,\\
P_{\mathrm{Cu,2}}&=sP_{\mathrm{ag}},\\
P_{\mathrm{conv}}&=(1-s)P_{\mathrm{ag}},\\
T_{\mathrm{em}}&=P_{\mathrm{ag}}/\omega_s.
\end{aligned}
$$

$$\omega_s=2\pi n_s/60$$ 是同步**机械**角速度。轴输出功率等于转换机械功率减去摩擦和风阻等机械损耗。定子铜损与铁损发生在气隙功率之前，求整机效率时也要计入。

![感应电机的功率流，从定子输入到气隙功率、转子损耗、机械功率及轴输出](/assets/notes/power-energy/magnetics-electric-machines/eeee1035-magnetics-and-machines/induction-motor-power-flow.png){: width="590" height="223" }

#### 例题 · 感应电机的转差和功率

一台 50 Hz、四极感应机以 1440 rpm 运转，气隙功率为 10 kW。同步转速为 1500 rpm，$$s=(1500-1440)/1500=4\%$$，转子电流频率为 2 Hz。转子铜损为 0.40 kW，转换机械功率为 9.60 kW。由 $$\omega_s=2\pi\cdot1500/60$$ 得电磁转矩约为 63.7 N·m。

转差也可以用转速差表示。例如 50 Hz 感应电机额定转速 705 rpm，最接近的同步转速为 750 rpm（8 极），转差为 45 rpm，即 $$45\cdot2\pi/60\approx4.71$$ rad/s，转差率 $$s=45/750=6\%$$。

更完整的电机分类和等效模型见 EEEE2056 的[直流电机篇]({% link _posts/notes/power-energy/magnetics-electric-machines/2026-12-02-eeee2056-dc-machines.md %})和[交流电机篇]({% link _posts/notes/power-energy/magnetics-electric-machines/2026-12-02-eeee2056-ac-machines.md %})。
