---
title: Transistor Amplifiers | BJT 与 MOSFET 放大器
date: 2026-12-02 00:05:00 +0800
note_order: 20
slug: transistor-amplifiers
categories: [Notes, "Circuits & Electronics", "Analogue Circuits"]
tags: [notes, eeee2057, bjt, mosfet, small-signal, amplifiers]
description: 先用分压偏置求 BJT 与 MOSFET 的静态工作点，再用混合 π 和 MOSFET 小信号模型求共射、共集、共基、共源、共漏和共栅放大器的增益与输入输出电阻，并考虑信号源内阻与最大不失真摆幅。
math: true
---

这篇笔记整理自我在 UNNC 三年级修读的 **EEEE2057 Electronic Processing and Communications（H62EPC）** 课程第一学期的晶体管放大器部分。分析分两步：先做直流分析求静态工作点，确认晶体管工作在放大区（BJT）或饱和区（MOSFET）；再在工作点附近线性化，用小信号模型求增益和阻抗。器件的工作区与基本偏置见 [EEEE1036 的晶体管篇]({% link _posts/notes/circuits-electronics/semiconductor-devices/2026-12-01-h61inf-transistors.md %})。

## 偏置与静态工作点
{: #biasing }

### BJT 分压偏置

直流分析时把所有电容视为开路。分压偏置电路中，$$R_1$$ 接在基极与地之间，$$R_2$$ 接在基极与 $$V_{CC}$$ 之间，发射极经 $$R_E$$ 接地。基极电流远小于分压电流时，

$$
\begin{gathered}
V_B\approx V_{CC}\frac{R_1}{R_1+R_2},\qquad V_E=V_B-V_{BE},\\
I_C\approx I_E=\frac{V_E}{R_E},\qquad V_{CE}=V_{CC}-I_CR_C-I_ER_E .
\end{gathered}
$$

$$R_E$$ 提供直流负反馈：$$I_C$$ 增大使 $$V_E$$ 升高、$$V_{BE}$$ 减小，从而把 $$I_C$$ 拉回，使工作点对 $$\beta$$ 和温度不敏感。交流时用旁路电容 $$C_E$$ 把 $$R_E$$ 短路，以免牺牲增益。输入、输出耦合电容隔断直流，使信号源和负载不影响偏置。

课程中小信号电阻写成 $$r_\pi=25/I_B(\mathrm{mA})$$，单位 Ω，即室温下 $$r_\pi=\beta V_T/I_C$$，$$V_T\approx25\,\mathrm{mV}$$。

### MOSFET 偏置

增强型 NMOS 工作在饱和区（$$V_{DS}\ge V_{GS}-V_t$$）时，课程使用

$$
I_D=K(V_{GS}-V_t)^2(1+\lambda V_{DS}),
$$

偏置计算时通常忽略 $$\lambda$$。小信号参数为

$$
g_m=\frac{\partial I_D}{\partial V_{GS}}=2K(V_{GS}-V_t)=2\sqrt{KI_D},\qquad r_{ds}\approx\frac{1}{\lambda I_D}.
$$

栅极几乎不取电流，所以栅极电压就是分压值 $$V_G=V_{DD}R_2/(R_1+R_2)$$（$$R_2$$ 接地时），源极电压 $$V_S=V_G-V_{GS}=I_DR_S$$。

## 小信号分析
{: #small-signal }

先求直流工作点，再用对应的小信号模型求增益和阻抗。中频分析把理想直流电源视为交流地，并把在该频段阻抗可忽略的耦合、旁路电容视为短路。$$R_{\mathrm{in}}$$ 从放大器输入端看入，$$R_{\mathrm{out}}$$ 在移去外接负载、把独立输入源置零后从输出端看入。下式用 $$\parallel$$ 表示并联。

把放大器输入端电压记为 $$v_i$$，接入负载后的电压增益记为 $$A_v=v_o/v_i$$。若信号源的开路电压为 $$v_s$$、串联内阻为 $$R_{\mathrm{sig}}$$，则总电压增益为

$$
\frac{v_o}{v_s}=A_v\frac{R_{\mathrm{in}}}{R_{\mathrm{sig}}+R_{\mathrm{in}}}.
$$

若输入电流为流入放大器的电流，输出电流为流入接地负载 $$R_L$$ 的电流，则 $$A_i=A_vR_{\mathrm{in}}/R_L$$。

### BJT 共射、共集与共基

BJT 的混合 $$\pi$$ 模型使用 $$g_m=I_C/V_T$$ 与 $$r_\pi=\beta/g_m$$，其中 $$I_C$$ 为静态集电极电流，$$V_T$$ 为热电压。以下忽略晶体管有限的输出电阻。用 $$R_B=R_1\parallel R_2$$ 表示偏置分压网络的交流等效电阻。

**共射极（CE）。** 发射极为交流地时，$$R_{\mathrm{in}}=R_B\parallel r_\pi$$，$$R_{\mathrm{out}}\approx R_C$$。受控电流源把输入电压转换为集电极电流，电阻负载给出反相增益 $$A_v=-g_m(R_C\parallel R_L)$$。

![共射极 BJT 放大器的混合 π 小信号等效电路](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-transistor-amplifiers/bjt-common-emitter.png){: width="540" }

**共集极（CC）。** 输出取自发射极。令 $$R_E'=R_E\parallel R_L$$，则

$$
\begin{gathered}
R_{\mathrm{in}}=R_B\parallel[r_\pi+(\beta+1)R_E'],\\
A_v=\frac{(\beta+1)R_E'}{r_\pi+(\beta+1)R_E'}.
\end{gathered}
$$

在上述小信号近似下，输出电阻为 $$R_E\parallel[(r_\pi+R_B\parallel R_{\mathrm{sig}})/(\beta+1)]$$。当发射极负载足够大时，电压增益接近 1，电路可作为发射极跟随器。

![共集极 BJT 放大器的小信号等效电路，输出取自发射极](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-transistor-amplifiers/bjt-common-collector.png){: width="540" }

**共基极（CB）。** 基极为交流地，发射极输入，集电极输出。从发射极看进晶体管的输入电阻约为 $$r_\pi/(\beta+1)$$，外接偏置支路也会影响总输入阻抗。在典型电阻负载下，电压增益为正，约为 $$g_m(R_C\parallel R_L)$$。

### MOSFET 共源、共漏与共栅

MOSFET 小信号模型使用受控电流源 $$g_mv_{gs}$$ 和漏源输出电阻 $$r_{ds}$$。中频模型中栅极电流近似为零，实际输入电阻可能由栅极偏置电阻决定。以下忽略体效应。

**共源极（CS）。** 源极为交流地时，$$R_{\mathrm{in}}\approx R_1\parallel R_2$$、$$R_{\mathrm{out}}=R_D\parallel r_{ds}$$。接入负载后，反相电压增益为 $$A_v=-g_m(R_D\parallel r_{ds}\parallel R_L)$$。

![共源 MOSFET 放大器的小信号等效电路，输出取自漏极](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-transistor-amplifiers/mosfet-common-source.png){: width="540" }

**共漏极（CD）。** 漏极为交流地，输出取自源极。令 $$R_S'=R_S\parallel r_{ds}\parallel R_L$$，则

$$
\begin{gathered}
A_v=\frac{g_mR_S'}{1+g_mR_S'},\\
R_{\mathrm{out}}\approx R_S\parallel r_{ds}\parallel\frac{1}{g_m},
\end{gathered}
$$

其中 $$R_S$$ 是源极偏置电阻。电压增益小于且可接近 1，因此也称作源极跟随器。

![共漏 MOSFET 放大器的小信号等效电路，输出取自源极](/assets/notes/circuits-electronics/analogue-circuits/eeee2057-transistor-amplifiers/mosfet-common-drain.png){: width="540" }

**共栅极（CG）。** 栅极为交流地，源极输入，漏极输出。若 $$r_{ds}$$ 的影响可忽略，源极看入晶体管的电阻约为 $$1/g_m$$，电压增益为正，约为 $$g_m(R_D\parallel R_L)$$。

| 组态 | 电压增益 | 输入电阻 | 输出电阻 | 用途 |
| --- | --- | --- | --- | --- |
| 共射 / 共源 | 大，反相 | 中（BJT）/ 很大（MOSFET） | 约 $$R_C$$ / $$R_D$$ | 电压放大 |
| 共集 / 共漏 | 略小于 1，同相 | 大 | 小 | 缓冲、驱动低阻负载 |
| 共基 / 共栅 | 大，同相 | 小 | 大 | 高频放大、电流缓冲 |

## 例题
{: #examples }

**共射放大器的增益与信号源内阻。** $$V_{CC}=10\,\mathrm V$$，$$R_1=2\,\mathrm{k\Omega}$$（基极到地），$$R_2=10\,\mathrm{k\Omega}$$，$$R_C=2\,\mathrm{k\Omega}$$，$$R_E=1\,\mathrm{k\Omega}$$（有旁路电容），$$R_L=80\,\mathrm{k\Omega}$$，$$\beta=100$$，$$V_{BE}=0.7\,\mathrm V$$。

1. $$V_B=10\times2/12\approx1.67\,\mathrm V$$，$$V_E=0.97\,\mathrm V$$，$$I_E\approx0.97\,\mathrm{mA}$$。
2. $$I_B=0.0097\,\mathrm{mA}$$，$$r_\pi=25/0.0097\approx2.58\,\mathrm{k\Omega}$$。
3. $$R_{\mathrm{in}}=R_1\parallel R_2\parallel r_\pi\approx1.01\,\mathrm{k\Omega}$$。
4. $$v_o=-\beta i_b(R_C\parallel R_L)$$，$$v_i=i_br_\pi$$，所以 $$A_v=-\beta(R_C\parallel R_L)/r_\pi\approx-100\times1.95/2.58\approx-75.6$$。负号表示输出与输入反相。
5. 信号源内阻 $$R_s=200\,\Omega$$ 时，$$v_o/v_s=A_vR_{\mathrm{in}}/(R_s+R_{\mathrm{in}})\approx-63$$。

**最大不失真摆幅的设计。** $$V_{CC}=12\,\mathrm V$$，$$R_1=6.8\,\mathrm{k\Omega}$$，$$R_2=22\,\mathrm{k\Omega}$$，$$R_E=560\,\Omega$$，$$\beta_{DC}=150$$，交流 $$\beta=160$$，$$V_{CE(\mathrm{sat})}=0.2\,\mathrm V$$，$$R_L=33\,\mathrm{k\Omega}$$。

1. $$V_B=12\times6.8/28.8\approx2.83\,\mathrm V$$，$$I_C\approx I_E=(2.83-0.7)/560\approx3.8\,\mathrm{mA}$$。
2. 课程把 $$V_{CE}$$ 取在饱和压降与电源电压的中点，$$V_{CE}=(0.2+12)/2=6.1\,\mathrm V$$，由 $$V_{CC}=I_CR_C+V_{CE}+I_ER_E$$ 得 $$R_C\approx993\,\Omega$$。
3. $$I_B=3.8/150\approx0.0253\,\mathrm{mA}$$，$$r_\pi\approx987\,\Omega$$，$$A_v=-160\times(R_C\parallel R_L)/r_\pi\approx-156$$。
4. $$R_{\mathrm{in}}=6.8\,\mathrm k\parallel22\,\mathrm k\parallel987\approx829\,\Omega$$。要求含信号源内阻后的增益大小不低于 100，$$156\times829/(829+R_s)\ge100$$，得 $$R_s\le464\,\Omega$$。

取中点只是直流负载线上的近似。$$V_{CE}$$ 的上限实际是 $$V_{CC}-I_ER_E$$，而且发射极旁路、接入负载后交流负载线比直流负载线更陡，严格的最大对称摆幅应在交流负载线上求。

**源极跟随器。** 要求 $$A_v\approx1$$。$$V_{DD}=12\,\mathrm V$$，$$R_1=2\,\mathrm{M\Omega}$$（接 $$V_{DD}$$），$$R_2=1\,\mathrm{M\Omega}$$（接地），$$K=400\,\mu\mathrm{A/V^2}$$，$$V_t=0.5\,\mathrm V$$，$$\lambda=0.01\,\mathrm V^{-1}$$，$$I_D=4\,\mathrm{mA}$$，$$R_L=10\,\mathrm{k\Omega}$$。

1. $$V_{GS}=0.5+\sqrt{4\,\mathrm{mA}/400\,\mu\mathrm{A/V^2}}\approx3.66\,\mathrm V$$，$$V_G=4\,\mathrm V$$，$$V_S\approx0.34\,\mathrm V$$，$$R_S=V_S/I_D\approx84\,\Omega$$。
2. $$g_m=2\sqrt{KI_D}\approx2.53\,\mathrm{mS}$$，$$r_{ds}=1/(\lambda I_D)=25\,\mathrm{k\Omega}$$。
3. 去掉负载后 $$R_S'=R_S\parallel r_{ds}\approx84\,\Omega$$，$$A_v=g_mR_S'/(1+g_mR_S')\approx0.17$$。

增益远小于 1，是个很差的缓冲器，原因是 $$g_mR_S'\ll1$$。不改变偏置的前提下，应选跨导更大的器件，或改用 BJT 的共集电路。直接增大 $$R_S$$ 会改变偏置点。

## 计算与验证
{: #checks }

| 已知条件或目标 | 独立核对 |
| --- | --- |
| BJT 工作点 | 求出 $$V_{CE}$$ 后确认大于 $$V_{CE(\mathrm{sat})}$$，晶体管在放大区 |
| MOSFET 工作点 | 两个 $$V_{GS}$$ 解中取大于 $$V_t$$ 的那个，并检查 $$V_{DS}\ge V_{GS}-V_t$$ |
| 小信号增益 | 共射、共源反相；跟随器增益在 0 与 1 之间 |
| 信号源内阻的影响 | 总增益等于 $$A_v$$ 乘以输入端分压比 $$R_{\mathrm{in}}/(R_s+R_{\mathrm{in}})$$ |
| 电容的作用 | 直流分析开路，中频分析短路 |
