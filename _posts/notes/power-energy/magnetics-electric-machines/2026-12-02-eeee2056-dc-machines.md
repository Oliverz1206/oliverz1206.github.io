---
title: DC Machines | 直流电机的模型与调速
date: 2026-12-02 00:03:00 +0800
note_order: 21
slug: dc-machines
categories: [Notes, "Power & Energy", "Magnetics & Electric Machines"]
tags: [notes, eeee2056, dc machines, electric drives]
description: 从换向器的作用和电枢、励磁两个回路出发，建立直流电机的电动势与转矩方程，比较他励、并励、串励、复励和永磁电机的机械特性，并分析起动、调速与电枢反应。
math: true
---

这篇笔记整理自我在 UNNC 三年级修读的 **EEEE2056 Electrical Energy Conditioning and Control（H62ECC）** 课程第二学期的直流电机部分。直流电机的磁场和电枢电流可以分别控制，转矩与电流成正比，所以它是理解所有电机控制的起点：交流电机的矢量控制，本质上就是让交流电机表现得像一台他励直流电机。磁路、转矩与电负荷等基础见[磁路与能量转换篇]({% link _posts/notes/power-energy/magnetics-electric-machines/2026-12-02-eeee2056-magnetics.md %})。

## 结构与换向
{: #construction }

直流电机最简单的形式有两套绕组。

| 部件 | 位置 | 作用 |
| --- | --- | --- |
| 励磁绕组 | 定子磁极 | 产生主磁场，即转矩公式中的 $$B$$，伏安容量小 |
| 电枢绕组 | 转子槽内 | 承载负载电流，完成能量转换 |
| 换向器 | 转子轴上的铜片 | 随转子旋转切换电枢导体的电流方向 |
| 电刷 | 固定的碳刷 | 把外电路电流引入旋转的换向器 |

转子转动时，槽中导体从一个 N 极下转到下一个 S 极下，$$B$$ 的符号随之改变。若导体电流方向不变，转矩就会反向。换向器在导体越过磁极分界时把该导体的电流反向，使每个磁极下导体的电流方向保持不变，电枢电流分布与主磁场始终正交，产生单向的最大转矩。这一过程称为换向（commutation）。

## 等效电路与基本方程
{: #equations }

![直流电机的励磁回路和电枢等效电路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-dc-machines/image20.png){: width="371" }

励磁回路可等效为电阻 $$R_f$$ 与电感 $$L_f$$ 串联。电枢回路为电阻 $$R_a$$、电感 $$L_a$$ 和反电动势 $$E_a$$ 串联，$$E_a$$ 代表全部转化为机械能的那部分功率。磁路不饱和时磁通与励磁电流成正比，于是

$$
\begin{gathered}
E_a=K_ai_f\omega_m,\qquad T_e=K_ai_fi_a,\\
E_ai_a=T_e\omega_m ,
\end{gathered}
$$

其中 $$K_a$$ 为电机常数。稳态时电动机 $$V_t=E_a+R_aI_a$$，发电机 $$V_t=E_a-R_aI_a$$。若有电刷压降，再从 $$V_t$$ 中扣除。

**起动问题。** 起动瞬间 $$\omega_m=0$$，$$E_a=0$$，全部电压加在很小的 $$R_a$$ 上，电流可达额定值的许多倍，会损坏换向器和电源。解决方法是用可调直流电源从低电压起动，或在电枢回路串入起动电阻，随转速升高逐级切除。

**计算例：从铭牌求参数。** 一台并励直流电动机额定 40 hp、650 r/min，电源 240 V、140 A，额定励磁电流 2.89 A，弱磁最高转速时励磁电流 0.8 A。

1. 输出功率 $$40\times746\approx29.8\,\mathrm{kW}$$，$$\omega_m=68.07\,\mathrm{rad/s}$$，额定转矩约 438 N·m。输入功率 33.6 kW，效率约 89%。
2. 电枢电流 $$I_a=140-2.89=137.1\,\mathrm A$$，$$K_a=T_e/(I_fI_a)\approx1.105$$，$$E_a=K_aI_f\omega_m\approx217.4\,\mathrm V$$。
3. $$R_a=(240-217.4)/137.1\approx0.165\,\Omega$$。励磁绕组电阻 $$240/2.89\approx83\,\Omega$$。弱磁到 0.8 A 时励磁回路总电阻为 300 Ω，所以励磁调节电阻的范围为 0–217 Ω。

这里用 $$E_aI_a=T_e\omega_m$$ 把输出功率当作电磁功率，忽略了机械损耗。

## 励磁方式与机械特性
{: #connections }

| 类型 | 接法 | 特点 | 典型应用 |
| --- | --- | --- | --- |
| 他励 | 励磁与电枢分别供电 | 两个回路独立，便于精确控制 | 调速驱动 |
| 并励 | 励磁与电枢并联在同一电源 | 近似恒速，起动转矩中等（约 1.5 倍额定） | 风机、离心泵、机床 |
| 串励 | 励磁与电枢串联，$$I_f=I_a$$ | 起动转矩大，转速随负载变化大 | 牵引、起重、搅拌和切割工具 |
| 复励 | 并励和串励绕组都有 | 积复励介于并励与串励之间；差复励难以起动 | 电梯、轧机、冲床 |
| 永磁 | 定子用永磁体 | 无励磁损耗，机械特性线性 | 小型驱动、电池供电设备 |

![并励、串励和复励直流电机的特性与应用对比](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-dc-machines/image21.png){: width="518" }

### 他励与并励

![他励直流电机的励磁与电枢接线](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-dc-machines/image22.png){: width="306" }

$$i_f$$ 固定时，由 $$V_t=E_a+R_ai_a$$ 和转矩方程消去 $$i_a$$：

$$
\omega_m=\frac{V_t}{K_ai_f}-\frac{R_a}{(K_ai_f)^2}T_e .
$$

转速随转矩线性下降，斜率由 $$R_a$$ 决定。$$R_a$$ 很小，所以从空载到满载转速只下降几个百分点，这就是“近似恒速”的含义。

并励电机的励磁与电枢接在同一端电压上，$$I_f=V_t/R_f$$。电动机运行时 $$I_t=I_a+I_f$$，发电机运行时电枢电流流出，$$I_a=I_t+I_f$$。高负载时电枢反应削弱磁通，机械特性会偏离直线。

![并励直流电动机等效电路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-dc-machines/image23.png){: width="232" }

![电枢反应对并励直流电动机转速与扭矩特性的影响](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-dc-machines/image24.png){: width="289" }

![并励直流电动机和发电机的等效电路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-dc-machines/image25.png){: width="493" }

**调速方法。** 他励和并励电机有三种调速方法。

1. 调节励磁电阻，即弱磁。$$i_f$$ 减小使空载转速 $$V_t/(K_ai_f)$$ 升高，用于额定转速以上，此时转矩能力随磁通下降。
2. 调节电枢电压。空载转速正比于 $$V_t$$，斜率不变，用于额定转速以下。
3. 在电枢回路串电阻。斜率增大，损耗大，较少使用。

### 串励

![串励直流电动机等效电路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-dc-machines/image26.png){: width="216" }

$$I_f=I_a$$，未饱和时 $$T_e=K_aI_a^2$$，$$E_a=K_aI_a\omega_m$$，$$V_t=E_a+(R_a+R_{fw})I_a$$。消去 $$I_a=\sqrt{T_e/K_a}$$ 得

$$
\omega_m=\frac{V_t}{\sqrt{K_aT_e}}-\frac{R_a+R_{fw}}{K_a}.
$$

转速大致与 $$1/\sqrt{T_e}$$ 成正比。低速时电流大、磁通也大，起动转矩很大。空载时转矩趋于零，转速可升到危险的高值，所以串励电机不能空载运行。改变端电压可以调速。

![串励直流电动机的转速与扭矩曲线](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-dc-machines/image27.png){: width="262" }

串励电机也能用单相交流电运行，称为通用电机（universal motor）。励磁与电枢串联，电流同相，电压反向时两者同时反向，力的方向不变。交流运行会带来铁损，所以定子和转子磁极都必须叠片。

### 复励

![复励直流电机的串励和并励绕组接线](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-dc-machines/image28.png){: width="328" }

复励电机端电压方程为 $$V_t=E_a+I_aR_a+I_tR_s$$，$$I_t=I_a+I_f$$。积复励时串励绕组的磁通与并励磁通相加：起动转矩高于并励、低于串励，空载时又不会飞车。差复励时两者相减，负载增大使磁通减小、转速反而上升，起动时必须先短接串励绕组，按并励方式起动。

![差复励、并励、积复励和串励电机的转速与扭矩曲线](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-dc-machines/image29.png){: width="302" }

### 永磁直流电机与无刷电机

![永磁式直流电机的磁极与等效电路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-dc-machines/image30.png){: width="256" }

永磁体取代励磁绕组后，磁通恒定，$$E_a=K_c\omega_m$$，$$T_e=K_ci_a$$，

$$
T_e=K_c\frac{V_a-K_c\omega_m}{R_a}.
$$

机械特性是一族平行直线，改变 $$V_a$$ 使直线平移。

![永磁式直流电机在不同电枢电压下的扭矩与转速曲线](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-dc-machines/image31.png){: width="396" }

| 优点 | 缺点 |
| --- | --- |
| 体积小 | 磁场不可调，只能靠电枢电压调速 |
| 无励磁损耗，效率高 | 过大电枢电流或高温可能使磁体退磁 |
| 磁场恒定，起动转矩高 | 为防退磁需要较多磁钢，成本高 |
| 转矩–转速特性线性 | 磁钢用量少时需要更多磁极 |

既然永磁体只需放在一侧，就可以把它放在转子上，把电枢绕组放在固定的定子上，用电子开关按转子位置依次给各相绕组通电，代替机械换向器。这就是无刷直流电机：没有电刷磨损和换向火花，但需要位置检测和功率电子驱动。

## 电枢反应
{: #armature-reaction }

电枢电流本身也产生磁场。负载电流越大，这个磁场越强，对主磁场的影响有两方面：

1. **交磁（磁场畸变）。** 一个极尖下电枢磁动势与主磁动势相加，另一个极尖下相减，气隙磁场分布被扭曲。
2. **去磁。** 电机通常工作在磁化曲线拐点附近。相加的一侧因饱和只增加很少的磁通，相减的一侧磁通减少很多，所以每极总磁通下降。

![主磁极磁场与电枢磁场的分布](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-dc-machines/image32.png){: width="346" }

导体速度与磁力线平行、感应电动势为零的平面称为磁中性面。空载时它与电刷位置一致。带负载后，发电机的中性面沿旋转方向偏移，电动机的中性面逆旋转方向偏移，偏移量随负载变化。

后果有两类。中性面偏移后，电刷短接的换向片之间存在电压，产生环流，换向片离开电刷时打出火花，造成电刷寿命缩短、换向器表面点蚀和维护成本增加。磁通下降则使发电机端电压降低，使电动机转速升高，严重时可能失控飞车。常见的补偿措施有移动电刷、加装换向极和补偿绕组。

## 例题
{: #examples }

**并励发电机。** 并励发电机向负载输出 450 A、230 V，励磁电阻 50 Ω，电枢电阻 0.03 Ω，铁损与机械损耗忽略，转速 1500 r/min。

1. $$I_f=230/50=4.6\,\mathrm A$$，$$I_a=450+4.6=454.6\,\mathrm A$$。
2. $$E_a=230+454.6\times0.03\approx243.6\,\mathrm V$$。
3. 电磁功率 $$E_aI_a\approx110.8\,\mathrm{kW}$$，输出 103.5 kW，效率约 93.4%。
4. 轴上转矩 $$110.8\,\mathrm{kW}/157.1\,\mathrm{rad/s}\approx705\,\mathrm{N\cdot m}$$。

**并励电动机转矩加倍。** 220 V 并励电动机在 $$I_a=50\,\mathrm A$$ 时转速 500 r/min，$$R_a=0.2\,\Omega$$，励磁不变时负载转矩加倍。

1. $$T_e\propto I_a$$，所以 $$I_a=100\,\mathrm A$$。
2. $$E_{a1}=220-10=210\,\mathrm V$$，$$E_{a2}=220-20=200\,\mathrm V$$。
3. 磁通不变时转速正比于 $$E_a$$，$$n_2=500\times200/210\approx476\,\mathrm{r/min}$$。转矩加倍，转速只降低约 5%。

**他励发电机降速。** 他励发电机电枢电阻 0.1 Ω，电刷总压降 2 V，1000 r/min 时向负载输出 100 A、250 V。励磁不变而转速降到 700 r/min。

1. $$E_{a1}=250+2+100\times0.1=262\,\mathrm V$$，磁通不变时 $$E_{a2}=262\times0.7=183.4\,\mathrm V$$。
2. 若负载电阻不变（$$2.5\,\Omega$$），$$I_2=(183.4-2)/(2.5+0.1)\approx69.8\,\mathrm A$$，端电压约 174.4 V。

求降速后的电流必须先说明负载按什么规律变化。课程的解答假设机械功率 $$E_aI_a$$ 不变，得到的电流会增大，这与固定负载电阻的情况不同。

**由电动势求转矩。** 并励电机在 1500 r/min 时电动势 400 V，电枢电流 100 A。电磁功率 40 kW，转矩 $$40\,\mathrm{kW}/157.1\,\mathrm{rad/s}\approx255\,\mathrm{N\cdot m}$$。这里假设磁通不变、忽略机械损耗。

## 计算与验证
{: #checks }

| 已知条件或目标 | 独立核对 |
| --- | --- |
| 判断电动或发电 | 电动机 $$E_a<V_t$$，电流流入电枢；发电机 $$E_a>V_t$$，电流流出 |
| 并励电机的电流 | 线电流与电枢电流相差励磁电流，方向随运行状态改变 |
| 转速变化 | 磁通不变时 $$n\propto E_a$$，电流不变时 $$T\propto\phi$$ |
| 功率核对 | $$E_aI_a$$ 应等于 $$T_e\omega_m$$，再加铜耗等于输入功率 |
| 串励电机 | 只能在磁路未饱和时使用 $$T\propto I_a^2$$ |
