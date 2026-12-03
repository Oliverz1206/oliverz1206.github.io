---
title: AC Machines | 旋转磁场、同步电机与感应电机
date: 2026-12-02 00:02:00 +0800
note_order: 22
slug: ac-machines
categories: [Notes, "Power & Energy", "Magnetics & Electric Machines"]
tags: [notes, eeee2056, synchronous machines, induction machines, electric drives]
description: 由三相分布绕组推导旋转磁场与同步转速，建立同步电机的每相等效电路、功角关系、相量图与 V 形曲线，再用转差和戴维南等效求感应电机的功率流、转矩特性与调速方法。
math: true
---

这篇笔记整理自我在 UNNC 三年级修读的 **EEEE2056 Electrical Energy Conditioning and Control（H62ECC）** 课程第二学期的交流电机部分。同步电机和感应电机的定子完全相同，都用三相绕组产生旋转磁场，区别在转子：同步电机的转子自带磁场，跟着旋转磁场同步转动；感应电机的转子靠转差感应电流。直流电机的模型见[直流电机篇]({% link _posts/notes/power-energy/magnetics-electric-machines/2026-12-02-eeee2056-dc-machines.md %})。

## 为什么用交流电机
{: #why-ac }

直流电机有几项固有限制：直流系统的开断和保护困难，船上或车上没有直流电源时需要专门的变换器，调速范围有限，电刷和换向器导致效率较低、维护量大，也不适合高速运行。交流电机利用旋转磁场，效率高，调速范围宽，结构坚固、维护少，功率从几十瓦到上千兆瓦都有应用。代价是励磁与电枢的解耦比直流电机困难，需要更复杂的控制。

发电领域几乎全部使用同步发电机，单机容量可达 1500 MW。全世界发电量的六成以上由电机消耗，其中约九成用于感应电机。

## 旋转磁场
{: #rotating-field }

### 分布绕组的磁动势

假设各相电流在时间上按正弦变化，各相绕组的匝数沿气隙圆周按正弦分布。实际槽数有限，绕组只能近似正弦分布，但这个假设足以描述基波。

![三相交流电机的定子绕组接线](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image33.jpeg){: width="433" }

A 相绕组密度为 $$N_a(\theta)=N\cos\theta$$，电流为 $$i_a=I\sin\omega t$$，它产生的磁动势随空间和时间变化：

$$
\mathcal F_a(\theta,t)=NI\cos\theta\sin\omega t=\frac{NI}{2}\left[\sin(\omega t+\theta)+\sin(\omega t-\theta)\right].
$$

单相绕组产生的是脉振磁场，可以分解为两个方向相反的旋转波。B、C 相在空间和时间上依次相差 $$2\pi/3$$，三相相加时反向旋转的分量互相抵消，正向分量叠加：

$$
\mathcal F(\theta,t)=\frac{3NI}{2}\sin(\omega t-\theta).
$$

这是一个幅值恒定、为单相峰值 1.5 倍的行波，以角速度 $$\omega$$ 沿气隙旋转。产生无须辅助设备的稳定旋转磁场，至少需要三相（或两相正交）供电。三相系统在输电上也比单相更节省导线。

![单相定子绕组中的交流电流随时间变化](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image36.webp){: width="346" }

![三相绕组各相产生的磁场矢量方向](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image41.png){: width="206" }

### 同步转速

一对极的电机，磁场每个电周期转一圈。增加极数后，磁动势波在同样的气隙周长上重复多次，机械转速相应降低。设 $$P$$ 为极数，$$p=P/2$$ 为极对数，

$$
n_s=\frac{120f_e}{P},\qquad \omega_s=\frac{\omega_e}{p}=\frac{2\omega_e}{P}.
$$

50 Hz 时，2 极、4 极、6 极、8 极电机的同步转速分别为 3000、1500、1000、750 r/min。

![定子绕组电流与两极气隙磁场动画](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image37.webp){: width="165" }

![定子绕组电流与四极气隙磁场动画](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image38.webp){: width="165" }

![两极电机的气隙磁动势空间分布动画](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image39.webp){: width="329" }

![四极电机的气隙磁动势空间分布动画](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image40.webp){: width="329" }

定子绕组提供电负荷 $$A$$。转子用永磁体或直流励磁绕组形成多极磁场，提供磁负荷 $$B$$。两者都以同步速旋转并保持正交时，才产生非零的平均转矩。

## 同步电机
{: #synchronous-machines }

### 转子结构与励磁方式

| 转子 | 结构 | 应用 |
| --- | --- | --- |
| 隐极（圆柱形） | 无明显磁极，导体嵌在槽中形成磁极，气隙均匀，磁阻随转子位置几乎不变 | 大型汽轮发电机，通常 50 MW 以上 |
| 凸极 | 有明显磁极，气隙和磁阻随转子位置变化大 | 中小型发电机、多数电动机、低速大功率电动机 |

![凸极转子与圆柱转子的对比](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image35.png){: width="426" }

按励磁方式，发电机可分为三类。单级发电机通过滑环和电刷向转子送入直流励磁。两级（无刷）发电机用一台旋转电枢式励磁机，经轴上的旋转整流器给主磁场供电，主磁场电流由较小的励磁机磁场电流控制，但仍需外部电源。三级（独立）发电机再在轴上加一台永磁副励磁机，不需要任何外部电源即可运行。

### 阻尼绕组与起动

转子上可以加装鼠笼式的阻尼绕组。稳态同步运行时阻尼条与旋转磁场相对静止，没有感应电流，不影响损耗。暂态中转子比同步速慢时，阻尼条感应出电流和加速转矩；比同步速快时产生减速转矩，从而抑制振荡。并网运行的发电机都需要阻尼绕组，代价是电机更大更复杂。

同步电动机不能自起动。转子有惯性，接通电源时旋转磁场立即以同步速转动，转子跟不上，平均转矩为零。常用的办法是先断开励磁，利用阻尼绕组像感应电动机那样起动到接近同步速，再接通直流励磁牵入同步；也可以用变频电源从低频逐步升高频率。

### 每相等效电路

转子磁场在定子每相中感应出内电动势 $$E_A=Ki_f\omega_m$$。端电压与 $$E_A$$ 不同，原因有电枢反应（定子电流产生的磁场叠加在转子磁场上）、电枢电阻、漏电感和凸极效应。电枢反应电压可用电抗 $$X_m$$ 表示，与漏电抗 $$x_s$$ 合并为同步电抗 $$X_s=x_s+X_m$$。

$$
\begin{gathered}
\text{发电机：}\quad \mathbf V_s=\mathbf E_A-jX_s\mathbf I_s-R_s\mathbf I_s,\\
\text{电动机：}\quad \mathbf V_s=\mathbf E_A+jX_s\mathbf I_s+R_s\mathbf I_s .
\end{gathered}
$$

![同步电机的转子励磁回路与定子每相等效电路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image42.png){: width="495" }

### 功角关系

$$\mathbf E_A$$ 与 $$\mathbf V_s$$ 之间的夹角 $$\delta$$ 称为负载角（功角）。忽略 $$R_s$$ 时，由相量图可得 $$X_sI_s\cos\varphi=E_A\sin\delta$$，三相功率与转矩为

$$
\begin{gathered}
P=3V_sI_s\cos\varphi=\frac{3V_sE_A}{X_s}\sin\delta,\\
T=\frac{P}{\omega_s}=\frac{3V_sE_A}{X_s\omega_s}\sin\delta .
\end{gathered}
$$

$$\delta=90^\circ$$ 时功率最大，称为失步（pull-out）极限。负载超过这个值，转子就会失去同步。课程约定从 $$\mathbf V_s$$ 量到 $$\mathbf E_A$$，逆时针为正：发电机 $$\mathbf E_A$$ 超前 $$\mathbf V_s$$，$$\delta>0$$；电动机 $$\mathbf E_A$$ 滞后 $$\mathbf V_s$$，$$\delta<0$$。

![内部电动势、端电压与负载角](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image43.png){: width="179" }

![同步电动机的负载角，端电压超前内部电动势](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image44.png){: width="178" }

![同步发电机的负载角，内部电动势超前端电压](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image45.png){: width="167" }

### 相量图与功率因数控制

画相量图的顺序：把容易测量的端电压 $$\mathbf V_s$$ 放在正实轴上，按功率因数画出电流，加上与电流同相的电阻压降和超前电流 90° 的电抗压降，得到 $$\mathbf E_A$$。电动机与发电机的区别在于电流的参考方向。

![同步电动机与发电机的相量图对比](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image46.png){: width="692" }

接在恒压电网上时，改变励磁电流就改变 $$E_A$$，从而改变无功功率和功率因数。

| 运行状态 | 欠励 $$E_A<V_s$$ | 过励 $$E_A>V_s$$ |
| --- | --- | --- |
| 电动机 | 从电网吸收滞后电流，补充气隙磁通 | 向电网提供无功，电流超前 |
| 发电机 | 输出超前电流（吸收无功） | 输出滞后电流（向电网提供无功） |

![同步电动机的电压、电流和同步电抗压降相量](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image47.jpeg){: width="321" }

![过励同步电动机的相量图](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image48.png){: width="265" }

过励同步电动机向电网提供无功功率，可以兼作功率因数补偿装置（同步调相机）。

**负载变化（励磁不变）。** 电动机负载增大时，转子先短暂减速，负载角增大，电磁转矩随之增加，转子又回到同步速，最终以更大的负载角运行。由于 $$E_A$$ 不变，相量 $$\mathbf E_A$$ 的端点沿圆弧移动，电流的无功分量随之改变：原来超前的功率因数会逐渐变得不那么超前，乃至滞后。

![励磁恒定时同步电动机在不同负载下的相量图](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image49.png){: width="460" }

**励磁变化（负载不变）。** 有功功率不变时，$$E_A\sin\delta$$ 和 $$I_s\cos\varphi$$ 都保持不变，$$\mathbf E_A$$ 的端点沿水平线移动，电流的有功分量不变。励磁电流从小到大，电枢电流先减小，在功率因数为 1 时最小，然后再增大，电流由滞后变为超前。把电枢电流对励磁电流作图，得到 V 形曲线，功率越大，曲线越往上移。

![有功功率恒定时改变励磁电流的相量图](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image50.png){: width="436" }

![不同负载下同步电动机的励磁电流与电枢电流 V 形曲线](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image51.png){: width="300" }

![同步发电机过励和欠励时的相量图](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image52.jpg){: width="478" }

### 电压调整率

励磁和转速不变时，发电机从满载到空载的端电压升高量与满载端电压之比称为电压调整率：

$$
\text{调整率}=\frac{E-V}{V}\times100\%,
$$

$$E$$ 是空载端电压，$$V$$ 是满载端电压，只比较大小。超前功率因数负载时调整率可以为负。

### 开路、短路试验与参数

![同步发电机的开路、短路特性与同步阻抗](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image53.png){: width="301" }

1. **开路特性（OCC）。** 额定转速、开路时测端电压随励磁电流的变化。$$E_A=Ki_f\omega_m$$，起初成正比，铁芯饱和后弯曲。
2. **短路特性（SCC）。** 额定转速、三相短路时测电枢电流随励磁电流的变化。短路时磁路不饱和，电流与励磁电流成正比。
3. **直流电阻试验。** 在两个出线端之间加直流电压。星形接法下电流流经两相，$$V/I=2R_s$$。三角形接法下是一相与另外两相串联后的并联，$$V/I=R\parallel2R=2R_s/3$$。

在同一励磁电流下，同步阻抗 $$Z_s=E_{A}/I_{sc}$$，$$X_s=\sqrt{Z_s^2-R_s^2}$$。开路电压读数通常是线电压，星形接法要先除以 $$\sqrt3$$ 换成相值。短路电流在星形接法中就是相电流；三角形接法下线电流还要除以 $$\sqrt3$$。

### 例题

**发电机端电压随功率因数变化。** 480 V、50 Hz、星形连接的六极同步发电机，每相 $$X_s=1\,\Omega$$，忽略 $$R_s$$，满载电流 60 A。空载端电压调到 480 V，所以 $$E_A=277\,\mathrm V$$ 保持不变。转速 $$120\times50/6=1000\,\mathrm{r/min}$$。

由相量图 $$E_A^2=(V_s+X_sI_s\sin\varphi)^2+(X_sI_s\cos\varphi)^2$$：

| 负载功率因数 | 相电压 | 线电压 |
| --- | --- | --- |
| 0.8 滞后 | $$\sqrt{277^2-48^2}-36\approx236.8\,\mathrm V$$ | 410 V |
| 1.0 | $$\sqrt{277^2-60^2}\approx270.4\,\mathrm V$$ | 468 V |
| 0.8 超前 | $$\sqrt{277^2-48^2}+36\approx308.8\,\mathrm V$$ | 535 V |

滞后负载使端电压明显下降，超前负载反而使其升高。0.8 滞后时输出功率 $$3\times236.8\times60\times0.8\approx34.1\,\mathrm{kW}$$，加上 1.5 kW 机械损耗和 1.0 kW 铁损，效率约 93.2%。

**同步电动机加负载。** 208 V、三角形连接、50 Hz 同步电动机，$$X_s=2\,\Omega$$，忽略 $$R_s$$，机械损耗 1.5 kW，铁损 1.0 kW。

1. 轴负载 15 hp、功率因数 0.8 超前时，输入功率 $$11.19+2.5=13.69\,\mathrm{kW}$$。相电流 $$13.69\,\mathrm{kW}/(3\times208\times0.8)\approx27.4\,\mathrm A$$，超前 36.87°，线电流约 47.5 A。$$\mathbf E_A=\mathbf V_s-jX_s\mathbf I_s\approx244.9\angle-10.3^\circ\,\mathrm V$$。
2. 负载增至 30 hp，输入功率 24.88 kW。励磁不变，$$E_A$$ 仍为 244.9 V，由 $$P=3V_sE_A\sin\lvert\delta\rvert/X_s$$ 得 $$\delta\approx-19.0^\circ$$。
3. $$\mathbf I_s=(\mathbf V_s-\mathbf E_A)/(jX_s)\approx41.6\angle16.4^\circ\,\mathrm A$$，线电流约 72 A，功率因数约 0.96 超前。负载加倍后，功率因数从 0.8 超前变得接近 1。

## 感应电机
{: #induction-machines }

### 结构与转差

感应电机的定子是三相绕组，转子有两种：鼠笼式（导条两端由端环短接，结构简单、坚固、成本低）和绕线式（三相绕组经滑环引出，可以外接电阻）。

![鼠笼式转子的端环和导条](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image34.png){: width="318" }

旋转磁场扫过转子导条，感应出电动势和电流，电流与磁场相互作用产生转矩，转子顺着磁场方向转动。感应电机像一台旋转的变压器：定子是原边，转子是副边。转子转速 $$n_r$$ 必须低于同步转速 $$n_s$$，若两者相等，导条相对磁场静止，没有感应电流，也就没有转矩。

$$
s=\frac{n_s-n_r}{n_s}=\frac{\omega_s-\omega_r}{\omega_s},\qquad f_r=sf_e .
$$

电动运行时 $$0<s\le1$$：$$s=1$$ 是堵转（起动瞬间），$$s\to0$$ 接近空载。转子转速高于同步速时 $$s<0$$，电机进入发电状态。

### 等效电路

转子感应电动势和漏电抗都与转子频率成正比：$$E_R=sE_{R0}$$，$$X_R=sX_{R0}$$，下标 0 表示堵转值。转子电流

$$
I_R=\frac{sE_{R0}}{R_R+jsX_{R0}}=\frac{E_{R0}}{R_R/s+jX_{R0}},
$$

于是全部转差效应都集中到电阻 $$R_R/s$$ 上，电源电压和电抗都按堵转值计算。再按有效匝比 $$a_{\mathrm{eff}}$$ 折算到定子侧，$$R_r=a_{\mathrm{eff}}^2R_R$$，$$X_r=a_{\mathrm{eff}}^2X_{R0}$$，就得到与变压器相同形式的每相等效电路。

![含理想变压器的感应电机每相等效电路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image54.png){: width="593" }

![用转差率表示电阻的感应电机转子等效电路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image55.png){: width="325" }

![将转子参数折算到定子侧后的感应电机等效电路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image56.jpeg){: width="405" }

$$R_s$$、$$X_s$$ 为定子电阻和漏抗，$$R_C$$ 表示铁损，$$X_M$$ 为励磁电抗。感应电机有气隙，磁路磁阻较大，需要较大的励磁电流，所以即使空载，定子电流也明显滞后于电压。空载时 $$s\to0$$，$$R_r/s\to\infty$$，转子支路近似开路，输入功率主要是铁损和机械损耗。

![感应电机空载时的等效励磁支路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image57.png){: width="242" }

### 功率流

![感应电机的功率流向与各项损耗](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image58.jpg){: width="605" }

$$
\begin{gathered}
P_{\mathrm{in}}=3V_sI_s\cos\varphi=\sqrt3V_LI_L\cos\varphi,\\
P_g=P_{\mathrm{in}}-3I_s^2R_s-P_{\mathrm{core}}=3I_r^2\frac{R_r}{s},\\
P_{\mathrm{rcl}}=3I_r^2R_r=sP_g,\qquad P_m=(1-s)P_g,\\
T_e=\frac{P_m}{\omega_r}=\frac{P_g}{\omega_s}.
\end{gathered}
$$

气隙功率按 $$s:(1-s)$$ 分成转子铜耗和转换的机械功率，所以转差越大，转子发热越多，效率越低。$$R_r/s$$ 可以拆成 $$R_r$$ 与 $$R_r(1-s)/s$$ 串联，后者消耗的功率就是 $$P_m$$。输出功率再扣除摩擦、风阻和杂散损耗，$$P_o=T_L\omega_r$$。转子频率低，转子铁损通常可以忽略。

### 转矩–转速特性

把定子侧（忽略 $$R_C$$）做戴维南等效：

$$
\mathbf V_{TH}=\mathbf V_s\frac{jX_M}{R_s+j(X_s+X_M)},\qquad
Z_{TH}=\frac{jX_M(R_s+jX_s)}{R_s+j(X_s+X_M)} .
$$

$$\lvert\mathbf V_{TH}\rvert$$ 可近似为 $$V_sX_M/(X_s+X_M)$$。代入气隙功率：

$$
T_e=\frac{3V_{TH}^2R_r/s}{\omega_s\left[(R_{TH}+R_r/s)^2+(X_{TH}+X_r)^2\right]} .
$$

![戴维南等效前的感应电机电路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image59.jpeg){: width="342" }

![戴维南等效后的感应电机电路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image60.jpeg){: width="324" }

$$R_r/s$$ 上的功率最大时转矩最大，由最大功率传输条件得

$$
s_{\max}=\frac{R_r}{\sqrt{R_{TH}^2+(X_{TH}+X_r)^2}} .
$$

最大转矩与 $$R_r$$ 无关，但 $$R_r$$ 越大，出现最大转矩的转差越大，所以绕线式转子外接电阻可以提高起动转矩。低转差时 $$R_r/s$$ 远大于电抗，转子电流和转矩近似与转差成正比；高转差时电抗占主导，电流趋于饱和。

![感应电机的转速、扭矩与电流曲线](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-ac-machines/image61.png){: width="569" }

最大（失步）转矩通常为额定转矩的 2–3 倍，起动转矩小于最大转矩。额定转矩是能连续运行的最大转矩，超过它转子电流过大，发热不允许。起动电流常为额定电流的 5–8 倍，电机应尽快加速到工作点。

### 例题

400 V、20 hp、50 Hz、四极、星形连接的感应电动机，折算到定子的每相参数为 $$R_s=0.610\,\Omega$$、$$R_r=0.310\,\Omega$$、$$X_s=1.049\,\Omega$$、$$X_r=0.439\,\Omega$$、$$X_M=24.9\,\Omega$$，旋转损耗 1050 W（含铁损），转差 2.2%。

1. 转速 $$1500\times(1-0.022)=1467\,\mathrm{r/min}$$。
2. 相电压 230.9 V，输入阻抗 $$Z=R_s+jX_s+jX_M\parallel(R_r/s+jX_r)$$，求得 $$I_s\approx17.5\angle-33.4^\circ\,\mathrm A$$，功率因数约 0.83 滞后。
3. $$P_{\mathrm{in}}\approx10.13\,\mathrm{kW}$$，定子铜耗 0.56 kW，$$P_g\approx9.57\,\mathrm{kW}$$，$$P_m\approx9.36\,\mathrm{kW}$$，$$P_o\approx8.31\,\mathrm{kW}$$。
4. $$T_e=P_g/\omega_s\approx60.9\,\mathrm{N\cdot m}$$，$$T_L=P_o/\omega_r\approx54.1\,\mathrm{N\cdot m}$$，效率约 82%。
5. 戴维南等效：$$V_{TH}\approx221.5\,\mathrm V$$，$$Z_{TH}\approx0.561+j1.020\,\Omega$$。$$s_{\max}\approx0.198$$，对应约 1203 r/min，最大转矩约 221 N·m。起动（$$s=1$$）转矩约 101 N·m，起动时转子电流约 130 A，约为该工作点定子电流的 7.4 倍。

### 调速

| 方法 | 原理 | 特点 |
| --- | --- | --- |
| 改变极数 | 改变同步转速 | 只能分级调速，需特制定子绕组（多套绕组或换极接法），只用于鼠笼转子 |
| 改变端电压 | 转矩与 $$V^2$$ 成正比，工作点转差增大 | 调速范围窄，效率和功率因数差，用于小功率风机和泵 |
| 改变转子电阻 | 改变出现最大转矩的转差 | 只适用于绕线转子，转子损耗大 |
| 改变频率 | 改变同步转速 | 需要变频器，调速范围宽、效率高 |

变频调速时，气隙磁通 $$\phi_g\propto V_s/f$$。基速以下若只降频不降压，磁通会进入饱和，电流畸变、铜耗和铁损都增加，所以要保持 $$V/f$$ 恒定，此时电机可输出恒定转矩。基速以上电压已达额定值，继续升频会使磁通下降，进入弱磁区，转矩能力下降，近似恒功率运行。

## 计算与验证
{: #checks }

| 已知条件或目标 | 独立核对 |
| --- | --- |
| 同步转速与转差 | 先由 $$120f/P$$ 求同步转速，转子转速应略低于它 |
| 同步电机相量图 | 电动机 $$\mathbf E_A$$ 滞后 $$\mathbf V_s$$，发电机超前；过励时 $$E_A>V_s$$ |
| 同步电机功率 | $$3V_sI_s\cos\varphi$$ 与 $$3V_sE_A\sin\delta/X_s$$ 应相等 |
| 感应电机功率流 | $$P_{\mathrm{rcl}}=sP_g$$，$$P_m=(1-s)P_g$$，再与 $$T\omega$$ 对照 |
| 三相数据 | 星形与三角形的相值、线值换算不要混淆，直流电阻试验的系数分别是 2 和 2/3 |
