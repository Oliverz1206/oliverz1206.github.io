---
title: Transistors | BJT 与场效应管
date: 2026-12-01 00:01:00 +0800
note_order: 11
slug: transistors
categories: [Notes, "Circuits & Electronics", "Semiconductor Devices"]
tags: [notes, h61inf, transistors, bjt, mosfet, analogue-electronics]
description: 整理 BJT 的工作区、偏置、交直流负载线和 h 参数模型，并比较 JFET、增强型 MOSFET 与耗尽型 MOSFET。
math: true
---

这篇笔记整理自我在 UNNC 二年级修读的 **EEEE1036 Information and Systems（H61INF）** 课程的器件部分（Part V）中的晶体管。分析晶体管电路分两步：先做直流分析求静态工作点（Q 点），判断器件处在哪个工作区；再在 Q 点附近用小信号模型求交流增益。BJT 用发射结、集电结的偏置判断状态，场效应管则看栅源电压和漏源电压。同一只晶体管既能工作在放大区做[放大器]({% link _posts/notes/circuits-electronics/analogue-circuits/2026-12-01-h61inf-amplifiers-and-op-amps.md %})，也能在截止和饱和之间切换，做开关和逻辑门。

## 双极型晶体管 BJT

### 结构与电流关系

以 NPN 管为例，发射区重掺杂，基区较薄。在正向放大区，发射结正偏，电子从发射区注入基区。少部分电子在基区复合，其余到达集电结附近，被反偏结的电场扫入集电区。外部基极电流主要补充基区复合所消耗的空穴。以三端常用的电流方向取正，$$I_E=I_C+I_B$$。

![NPN 晶体管的发射区、基区、集电区及耗尽区]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/npn-structure.png %}){: width="530" }

忽略漏电流时，共基极和共发射极的直流电流增益近似为

$$
\alpha_{\mathrm{DC}}\approx\frac{I_C}{I_E},\qquad
\beta_{\mathrm{DC}}\approx\frac{I_C}{I_B},\qquad
\alpha_{\mathrm{DC}}\approx\frac{\beta_{\mathrm{DC}}}{1+\beta_{\mathrm{DC}}}.
$$

小信号增益取工作点附近的增量比，例如 $$\beta_{\mathrm{ac}}=\left.\partial i_C/\partial i_B\right\rvert_{v_{CE}}$$。直流电流比和局部斜率可能接近，具体数值随器件、温度和工作点变化。$$I_{CBO}$$ 表示发射极开路时集电结的反向漏电流，$$I_{CEO}$$ 表示基极开路时的集电极–发射极漏电流。

### 特性曲线与工作区

共射输入曲线在固定 $$V_{CE}$$ 的条件下画出 $$I_B$$ 对 $$V_{BE}$$ 的关系。共射输出曲线每条对应一个固定的 $$I_B$$，横轴为 $$V_{CE}$$，纵轴为 $$I_C$$。共基输出曲线固定 $$I_E$$，画 $$I_C$$ 对集电结电压的关系，读图前需确认电流和电压的参考方向。

![固定不同集电极电压时的共射输入特性]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/common-emitter-input-curves.png %}){: width="300" }

![共射输出特性上的截止区、放大区和饱和区]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/common-emitter-output-curves.png %}){: width="430" }

![固定不同发射极电流时的共基输出特性]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/common-base-output-curves.png %}){: width="360" }

| NPN 工作区 | 发射结 | 集电结 | 电路分析 |
| --- | --- | --- | --- |
| 截止（cutoff） | 未明显正偏 | 通常为反偏 | 忽略漏电时 $$I_C\approx0$$。 |
| 正向放大（forward active） | 正偏 | 反偏 | 用 $$I_C\approx\beta_{\mathrm{DC}}I_B$$ 估算集电极电流。 |
| 饱和（saturation） | 正偏 | 正偏 | 集电极电流主要由外部回路决定，可用器件给定的 $$V_{CE(\mathrm{sat})}$$ 估算。 |

判断开关状态时，可以先按放大区计算 $$\beta_{\mathrm{DC}}I_B$$。若所得电流超过外部集电极回路能提供的电流，再按饱和模型计算。例如 $$V_{CC}=5\,\mathrm V$$、$$R_C=1\,\mathrm{k\Omega}$$、发射极接地，取 $$V_{CE(\mathrm{sat})}=0.2\,\mathrm V$$ 可得 $$I_C\approx4.8\,\mathrm{mA}$$。若 $$I_B=0.1\,\mathrm{mA}$$ 且 $$\beta_{\mathrm{DC}}=100$$，放大区模型会给出 $$10\,\mathrm{mA}$$，已超过回路所允许的电流。

### 偏置、耦合与负载线

输入、输出耦合电容在直流分析中视为开路，隔开信号源、放大级和负载各自的直流电平。在中频段，电容的容抗足够小时可近似短路。分压偏置用一对电阻设置基极电压。发射极电阻 $$R_E$$ 引入直流负反馈，有助于稳定 Q 点。发射极旁路电容可在中频降低发射极到交流地的阻抗，恢复一部分电压增益。

![共射放大器的输入、输出耦合电容与基极偏置电阻]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/capacitively-coupled-amplifier.png %}){: width="400" }

![采用基极分压偏置和发射极旁路电容的放大电路]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/voltage-divider-bias.png %}){: width="360" }

- **直流负载线**。对发射极直接接地的共射电路，$$V_{CE}=V_{CC}-I_C R_C$$，斜率为 $$-1/R_C$$。若存在 $$R_E$$，原式变为 $$V_{CE}=V_{CC}-I_C R_C-I_E R_E$$。再结合基极偏置求 Q 点。
- **交流负载线**。中频且发射极为交流地时，电源是交流地，耦合电容使负载 $$R_L$$ 接入，因此 $$R_p=R_C\parallel R_L$$。交流负载线经过 Q 点，满足 $$\Delta v_{CE}=-R_p\Delta i_C$$。沿这条线可估计从 Q 点摆动到截止或饱和之前的最大输出幅度。

![共射放大器的直流与交流负载线通过同一个 Q 点]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/bjt-load-lines.png %}){: width="225" }

### h 参数小信号模型

在 Q 点附近，对共射输入、输出特性做一阶展开。以下小写量表示相对于 Q 点的交流分量，电流以流入两端口为正。

$$
\begin{aligned}
v_{be}&=h_{ie}i_b+h_{re}v_{ce},\\
i_c&=h_{fe}i_b+h_{oe}v_{ce}.
\end{aligned}
$$

| 参数 | 在工作点的定义 | 物理量 |
| --- | --- | --- |
| $$h_{ie}$$ | $$\left.\partial v_{be}/\partial i_b\right\rvert_{v_{ce}}$$ | 短路输入电阻，单位 $$\Omega$$ |
| $$h_{re}$$ | $$\left.\partial v_{be}/\partial v_{ce}\right\rvert_{i_b}$$ | 开路反向电压比，无量纲 |
| $$h_{fe}$$ | $$\left.\partial i_c/\partial i_b\right\rvert_{v_{ce}}$$ | 短路正向电流增益，约为 $$\beta_{\mathrm{ac}}$$ |
| $$h_{oe}$$ | $$\left.\partial i_c/\partial v_{ce}\right\rvert_{i_b}$$ | 开路输出电导，单位 S，其倒数为小信号输出电阻 |

![共射 h 参数模型，含输入电阻、受控源和输出电阻]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/common-emitter-h-model.png %}){: width="570" }

忽略反向电压反馈时，可近似取 $$h_{ie}\approx r_{bb'}+r_\pi$$，其中 $$r_{bb'}$$ 是基区扩展电阻，$$r_\pi\approx\beta_{\mathrm{ac}}V_T/I_{CQ}$$。 若 $$h_{oe}R_p\ll1$$，输出电导对该负载下的增益影响很小，可在一阶估算中省去。下图的 $$r_{b'e'}$$ 对应 $$r_\pi$$。

> 发射结的动态电阻 $$r_e=V_T/I_E$$（常温下约 $$25\,\mathrm{mV}/I_E$$，1 mA 时约 25 Ω）是**从发射极看入**的电阻。从基极看入时，基极电流只有发射极电流的 $$1/(1+\beta)$$，电阻被放大为 $$r_\pi=(1+\beta)r_e\approx\beta V_T/I_C$$。课程一份教程的补充说明把 $$kT/(qI)$$ 直接当作 $$h_{ie}$$（“1 mA 时 $$h_{ie}=25\,\Omega$$”），少乘了 $$\beta$$。例如 $$\beta=100$$、$$I_C=1\,\mathrm{mA}$$ 时，$$h_{ie}$$ 约为 2.5 kΩ，不是 25 Ω。
{: .prompt-warning }

![保留基区电阻、基极到发射极的小信号电阻和受控电流源的模型]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/bjt-simplified-model.png %}){: width="380" }

### 从等效电路求增益

直流等效时保留偏置电源，断开耦合及旁路电容。交流等效时，将理想直流电压源置零，按频段决定电容能否短接，再把晶体管换成小信号模型。图中的 $$R_s$$ 是信号源内阻，$$R_B$$ 表示偏置网络对交流地的等效电阻。

![带信号源内阻、基极偏置电阻、集电极电阻和负载的共射小信号等效电路]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/common-emitter-ac-equivalent.png %}){: width="580" }

对发射极为交流地的共射电路，$$v_o=v_{ce}=-i_cR_p$$。若忽略 $$h_{re}$$ 而保留 $$h_{oe}$$，则

$$
\frac{i_c}{i_b}=\frac{h_{fe}}{1+h_{oe}R_p},\qquad
\frac{v_o}{v_{be}}=-\frac{h_{fe}R_p}{h_{ie}(1+h_{oe}R_p)}.
$$

负号表示共射级反相。上式的输入电压是基极对发射极的电压，若要求相对于信号源的总增益，还要计入 $$R_s$$ 与放大级输入电阻的分压。负载电流则按指定方向用 $$v_o/R_L$$ 计算。

共基时，基极是交流公共端，发射极输入、集电极输出。也可用同样的两端口方程，参数改用 $$h_{ib},h_{rb},h_{fb},h_{ob}$$。若把端口电流定义为流入器件，$$h_{fb}\approx-\alpha_{\mathrm{ac}}$$，因此电压增益为正。

![基极为交流公共端的共基放大器]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/common-base-amplifier.png %}){: width="340" }

![共基极放大器的 h 参数小信号等效电路]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/common-base-ac-equivalent.png %}){: width="530" }

| 接法 | 输入与输出 | 常见特点 |
| --- | --- | --- |
| 共射（CE） | 基极输入，集电极输出 | 有电流和电压增益，电压反相。 |
| 共集（CC） | 基极输入，发射极输出 | 射极跟随器，电压增益接近 1，输入电阻高、输出电阻低。 |
| 共基（CB） | 发射极输入，集电极输出 | 输入电阻低，电流增益幅值略低于 1，可有较高电压增益，适合宽带应用。 |

## BJT 作开关与逻辑门
{: #bjt-switch }

开关应用只用两个工作区，在两者之间切换，避免停留在放大区。

| 状态 | 条件 | 相当于 |
| --- | --- | --- |
| 截止 | $$I_B=0$$，$$I_C\approx0$$，$$V_{CE}$$ 最大（约 $$V_{CC}$$） | 断开的开关 |
| 饱和 | $$I_B$$ 足够大，$$I_C$$ 由外电路限定，$$V_{CE}=V_{CE(\mathrm{sat})}\approx0.2\,\mathrm V$$ | 闭合的开关 |

为确保饱和，基极电流要满足 $$\beta_{\mathrm{DC}}I_B>I_{C(\mathrm{sat})}$$，并留出裕量，因为 $$\beta$$ 随器件和温度变化。

- **反相器（NOT）**：输入经基极电阻接 NPN 管基极，集电极经电阻接 $$V_{CC}$$，从集电极取输出。输入高电平时管子饱和，输出约 0.2 V；输入低电平时管子截止，输出被电阻上拉到 $$V_{CC}$$。
- **与门**：两只管子**串联**，两个输入都为高时电流才能流过，在发射极电阻上得到高电平。
- **或门**：两只管子**并联**，任一输入为高即可导通。

课件把这类电路称为 TTL 门。严格说，标准 TTL（如 74 系列）的输入级是多发射极晶体管，这里的电路只是用 BJT 开关演示逻辑功能的简化版本。

**H 桥**用两只 PNP 管（基极拉低时导通）和两只 NPN 管（基极拉高时导通）组成两个半桥，电机接在两个半桥的输出之间。两个输入相同时，电机两端电压相同，电机不转；两个输入相反时，电流按一个方向流过电机，交换输入即可反转。

## 场效应管 FET

### N 沟道 JFET

结型场效应管（JFET）用反偏的栅极 PN 结控制沟道宽度。N 沟道 JFET 通常工作在 $$V_{GS}\le0$$。$$V_{GS}$$ 越负，耗尽区越宽，漏电流越小。$$I_{DSS}$$ 是 $$V_{GS}=0$$ 时在输出特性饱和区的漏电流。$$V_{GS(\mathrm{off})}<0$$ 是使沟道趋于截止的栅源电压。

![N 沟道 JFET 的栅极 PN 结以及源极和漏极之间的沟道]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/n-channel-jfet-structure.png %}){: width="470" }

在饱和区且 $$V_{GS(\mathrm{off})}\le V_{GS}\le0$$ 时，可用近似式

$$
I_D\approx I_{DSS}\left(1-\frac{V_{GS}}{V_{GS(\mathrm{off})}}\right)^2.
$$

![JFET 的转移曲线从栅源截止电压处上升至零栅压时的饱和电流]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/jfet-transfer-curve.png %}){: width="310" }

在固定 $$V_{GS}$$ 下，提高 $$V_{DS}$$ 会使漏端附近的沟道变窄。直到夹断后，漏电流主要受 $$V_{GS}$$ 控制，输出曲线趋平。提高 $$V_{DS}$$ 到器件击穿区会使电流急剧上升。读图时可分别找出低漏压的欧姆区、夹断后的饱和区和更高漏压下的击穿区。

![固定不同栅源电压的 JFET 输出曲线在高漏源电压处趋平]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/jfet-output-curves.png %}){: width="350" }

### N 沟道 MOSFET

MOSFET 的栅极由绝缘层隔开。电路图通常标出栅极 G、漏极 D、源极 S 以及体端 B。分立器件常在内部把体端与源极相连。以下按长沟道、体端接源极、$$V_{DS}\ge0$$ 的近似讨论，定义 $$V_{OV}=V_{GS}-V_{TH}$$。

| 工作区 | 条件 | 沟道与漏电流 |
| --- | --- | --- |
| 截止区 | $$V_{OV}\le0$$ | 在基本模型中，$$I_D\approx0$$。 |
| 线性区（triode） | $$V_{OV}>0$$ 且 $$0\le V_{DS}<V_{OV}$$ | 沟道沿全长导通。低 $$V_{DS}$$ 下可近似作受栅压控制的电阻。 |
| 饱和区 | $$V_{OV}>0$$ 且 $$V_{DS}\ge V_{OV}$$ | 沟道近漏端夹断，$$I_D$$ 主要由 $$V_{GS}$$ 决定，忽略沟道长度调制时 $$I_D\propto V_{OV}^2$$。 |

**增强型**的 $$V_{TH}>0$$，零栅压时近似截止。**耗尽型**的 $$V_{TH}<0$$，零栅压时已有沟道，施加负栅压可减小漏电流，降到阈值附近时截止。转移特性看 $$I_D$$ 如何随 $$V_{GS}$$ 变化，输出特性则在多个固定的 $$V_{GS}$$ 下分别画出 $$I_D$$ 对 $$V_{DS}$$ 的曲线。

![增强型 MOSFET 的转移曲线在正阈值电压之后上升]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/enhancement-mosfet-transfer-curve.png %}){: width="330" }

![增强型 MOSFET 输出曲线，斜率随漏源电压上升而减小]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/enhancement-mosfet-output-curves.png %}){: width="370" }

![耗尽型 MOSFET 的转移曲线在零栅压处已有漏电流]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/depletion-mosfet-transfer-curve.png %}){: width="330" }

![耗尽型 MOSFET 在负栅压、零栅压和正栅压下的输出曲线]({% link assets/notes/circuits-electronics/semiconductor-devices/h61inf-transistors/depletion-mosfet-output-curves.png %}){: width="410" }

[Information and Systems 课程笔记]({{ '/tags/h61inf/' | relative_url }}) · [半导体与二极管]({% link _posts/notes/circuits-electronics/semiconductor-devices/2026-12-01-h61inf-diodes.md %})
