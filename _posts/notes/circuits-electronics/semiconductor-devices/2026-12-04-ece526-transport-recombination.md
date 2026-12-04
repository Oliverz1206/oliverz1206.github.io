---
title: "Carrier Transport and Recombination | 漂移、扩散与复合"
date: 2026-12-04 00:00:00 +0800
note_order: 41
slug: carrier-transport
categories: [Notes, "Circuits & Electronics", "Semiconductor Devices"]
tags: [notes, ece526, semiconductor-devices]
description: 漂移与扩散电流、迁移率与速度饱和、准费米能级、三类复合机制，以及用连续性方程和边界条件求少子分布。
math: true
---

上一篇[能带、掺杂与平衡载流子]({% link _posts/notes/circuits-electronics/semiconductor-devices/2026-12-04-ece526-carrier-statistics.md %})求出了平衡浓度；这里回答载流子怎样运动、如何产生与消失。全部器件的电流方程都由三组关系拼成：电流方程（漂移加扩散）、连续性方程（守恒）和泊松方程（静电）。

## 漂移：迁移率、电导率与速度饱和

载流子在电场中加速，又被散射打断，平均下来以漂移速度运动。低场下速度正比于电场：$$v_p=\mu_p\mathcal E$$，$$v_n=-\mu_n\mathcal E$$。迁移率 $$\mu=q\tau_c/m^*$$，其中 $$\tau_c$$ 为平均散射时间。电流密度为

$$
J_{\rm drift}=q(n\mu_n+p\mu_p)\mathcal E=\sigma\mathcal E,\qquad \rho=\frac{1}{\sigma}.
$$

电子和空穴虽然运动方向相反，但电荷符号也相反，所以两者的漂移电流都与电场同向。

迁移率受两类散射限制：

| 散射机制 | 随温度 | 随掺杂 | 说明 |
| --- | --- | --- | --- |
| 晶格（声子）散射 | 温度升高时增强，$$\mu_L\propto T^{-3/2}$$ 量级 | 无关 | 轻掺杂、室温以上主导 |
| 电离杂质散射 | 温度升高时减弱，$$\mu_I\propto T^{3/2}/N_I$$ | 随总电离杂质数增强 | 重掺杂、低温主导 |

两者按 $$1/\mu=1/\mu_L+1/\mu_I$$ 近似合成（Matthiessen 规则）。所以迁移率随温度往往先升后降；随掺杂单调下降。硅低掺杂时 $$\mu_n\approx1400$$、$$\mu_p\approx450$$ cm²/(V·s)。常见的“掺杂–迁移率”“温度–迁移率”“掺杂–电阻率”经验图彼此不完全自洽，原因是迁移率本身难以精确测量；实际换算以电阻率–掺杂曲线为准。

高场下载流子从电场获得的能量来不及交给晶格，速度趋于饱和，硅中约 $$10^7$$ cm/s。这时电流不再随电压线性增长。若电压增大后电流增长变慢，可能的原因依次是：速度饱和；焦耳热升温使声子散射增强、迁移率下降；串联电阻或接触分压。区分它们可以用脉冲测量排除自热，用多长度样品分离接触电阻。

## 扩散与爱因斯坦关系

热运动使载流子从高浓度处流向低浓度处，扩散电流正比于浓度梯度：

$$
J_{n,\rm diff}=qD_n\frac{\mathrm dn}{\mathrm dx},\qquad J_{p,\rm diff}=-qD_p\frac{\mathrm dp}{\mathrm dx}.
$$

电子带负电，所以电子扩散电流指向电子浓度增大的方向；空穴则相反。总电流为四项之和：

$$
J_n=qn\mu_n\mathcal E+qD_n\frac{\mathrm dn}{\mathrm dx},\qquad
J_p=qp\mu_p\mathcal E-qD_p\frac{\mathrm dp}{\mathrm dx}.
$$

非简并、局部热平衡时，扩散系数与迁移率由爱因斯坦关系联系：

$$
\frac{D}{\mu}=\frac{kT}{q}=U_T .
$$

例如 $$\mu_n=1400$$ cm²/(V·s) 对应 $$D_n\approx36$$ cm²/s。

**平衡时费米能级处处相等。** 平衡时没有净电流，且电子电流和空穴电流**各自**为零。在掺杂不均匀的样品中，浓度梯度驱动的扩散恰好被内建电场驱动的漂移抵消。把 $$n=n_ie^{(E_F-E_i)/kT}$$ 代入电流方程可得

$$
J_n=n\mu_n\frac{\mathrm dE_F}{\mathrm dx},
$$

所以 $$J_n=0$$ 等价于 $$E_F$$ 为常数。非均匀掺杂必然伴随能带弯曲和内建电场，这正是 PN 结的出发点。

## 非平衡：准费米能级

光照或注入时，$$np\ne n_i^2$$，一个费米能级不够用。若电子和空穴各自在能带内很快热化，可分别定义准费米能级 $$F_n$$、$$F_p$$：

$$
n=n_ie^{(F_n-E_i)/kT},\qquad p=n_ie^{(E_i-F_p)/kT},\qquad np=n_i^2e^{(F_n-F_p)/kT}.
$$

$$F_n-F_p$$ 衡量偏离平衡的程度。电流方程推广为 $$J_n=n\mu_n\,\mathrm dF_n/\mathrm dx$$、$$J_p=p\mu_p\,\mathrm dF_p/\mathrm dx$$：准费米能级的斜率驱动电流。在大量载流子所在的区域，即使电流很大，准费米能级也几乎是平的。

**小注入**指过剩载流子浓度远小于多数载流子浓度。此时多数载流子浓度几乎不变，只需跟踪少数载流子，方程变成线性的。

## 产生与复合

| 机制 | 能量去向 | 何时重要 |
| --- | --- | --- |
| 带间辐射复合 | 光子 | 直接带隙材料；LED 与激光器的工作机制 |
| Shockley–Read–Hall（SRH） | 经禁带中的陷阱能级分两步交给晶格 | 硅中的主导机制；由缺陷和杂质决定 |
| Auger 复合 | 交给第三个载流子，再以热的形式耗散 | 高载流子浓度（重掺杂、高注入） |

SRH 机制分四个过程：陷阱俘获电子、发射电子、俘获空穴、发射空穴。对单一陷阱能级 $$E_t$$，净复合率为

$$
U_{\rm SRH}=\frac{np-n_i^2}{\tau_p(n+n_1)+\tau_n(p+p_1)},\qquad
n_1=n_ie^{(E_t-E_i)/kT},\ p_1=n_ie^{(E_i-E_t)/kT}.
$$

$$\tau_n=1/(\sigma_nv_{th}N_t)$$、$$\tau_p=1/(\sigma_pv_{th}N_t)$$ 由陷阱密度和俘获截面决定。三点结论：

1. 平衡时分子为零，没有净复合。
2. 有注入时（$$np>n_i^2$$）$$U>0$$，净复合；反偏耗尽区中 $$n,p\ll n_i$$，$$U\approx-n_i/(\tau_n+\tau_p)<0$$，变成净产生。这是反偏漏电的一个主要来源。
3. 能级越接近 $$E_i$$，$$n_1$$、$$p_1$$ 越小，复合率越大。所以禁带中央的深能级（如 Au、Fe）是最有效的复合中心。

n 型材料小注入时，$$U\approx\Delta p/\tau_p$$：少子寿命直接由陷阱决定。

## 连续性方程

载流子只能通过边界流入流出，或在体内产生与复合。一维时

$$
\frac{\partial n}{\partial t}=\frac{1}{q}\frac{\partial J_n}{\partial x}+G-R,\qquad
\frac{\partial p}{\partial t}=-\frac{1}{q}\frac{\partial J_p}{\partial x}+G-R .
$$

符号的来源：电子带负电，若电子从左边流入多于从右边流出，电流方向是从右向左，即 $$\partial J_n/\partial x>0$$。

对 n 型准中性区的少数空穴，在小注入、电场可忽略时，代入扩散电流得到少子扩散方程：

$$
\frac{\partial\Delta p}{\partial t}=D_p\frac{\partial^2\Delta p}{\partial x^2}-\frac{\Delta p}{\tau_p}+G_L .
$$

这个方程配上不同的边界条件，就能解出大部分少子扩散问题。

| 情形 | 方程 | 解 |
| --- | --- | --- |
| 均匀光照撤去后的瞬态 | $$\mathrm d\Delta p/\mathrm dt=-\Delta p/\tau_p$$ | $$\Delta p(t)=\Delta p(0)e^{-t/\tau_p}$$ |
| 均匀稳态光照 | $$0=G_L-\Delta p/\tau_p$$ | $$\Delta p=G_L\tau_p$$ |
| 一端注入、半无限长 | $$D_p\Delta p''=\Delta p/\tau_p$$ | $$\Delta p(x)=\Delta p_0e^{-x/L_p}$$，$$L_p=\sqrt{D_p\tau_p}$$ |
| 一端注入、$$x=d$$ 处理想接触 | 同上，$$\Delta p(d)=0$$ | $$\Delta p_0\,\sinh[(d-x)/L_p]/\sinh(d/L_p)$$ |

扩散长度 $$L_p$$ 是少子在复合前平均扩散的距离。$$D_p=10$$ cm²/s、$$\tau_p=1\ \mu$$s 时 $$L_p\approx31.6\ \mu$$m。

当 $$d\ll L_p$$ 时，sinh 解退化为直线，复合可以忽略，电流 $$J_p=qD_p\Delta p_0/d$$ 由几何长度决定，而不是由寿命决定。这一“短二极管”极限是 BJT 薄基区和薄发射区的基础。

**例题。** n 型硅掺杂 $$10^{17}\ \mathrm{cm^{-3}}$$，左端光照使 $$x=0$$ 处过剩空穴维持在 $$10^{15}\ \mathrm{cm^{-3}}$$，右端 $$L=500$$ nm 处是理想复合接触。这里 $$\Delta p_0$$ 只有多子浓度的 1%，满足小注入；$$L$$ 远小于扩散长度，浓度近似线性下降。若取 $$D_p\approx10$$ cm²/s，

$$
J_p\approx qD_p\frac{\Delta p_0}{L}=\frac{1.6\times10^{-19}\times10\times10^{15}}{5\times10^{-5}}\approx32\ \mathrm{A/cm^2}.
$$

（$$D_p$$ 应按 $$10^{17}$$ 掺杂下的空穴迁移率换算，取值不同时结果按比例变化。）

## 表面复合

表面的悬挂键在禁带中引入大量能级，是另一种复合通道。用表面复合速度 $$S$$（cm/s）描述，边界条件是扩散流等于表面复合流：

$$
-D_p\frac{\mathrm d\Delta p}{\mathrm dx}\Big|_{\rm surface}=S\,\Delta p_s .
$$

$$S\to0$$ 对应理想钝化表面（零梯度），$$S\to\infty$$ 对应理想欧姆接触（$$\Delta p_s=0$$）。用光电导衰减测得的“有效寿命”同时包含体寿命和表面损失：$$1/\tau_{\rm eff}\approx1/\tau_{\rm bulk}+1/\tau_{\rm surf}$$。样品越薄，表面项越重要。比较不同厚度的样品，或改变表面钝化，才能把两者分开。

## 易错点

- 电子扩散电流的方向与电子运动方向相反；写方程时先确定电流正方向，再写符号。
- “稳态”只要求浓度不随时间变化，并不要求没有电流或没有复合。
- 反偏漏电增大，可能是 SRH 产生，也可能是陷阱辅助隧穿或带间隧穿。仅凭电流大小无法区分，需要看温度依赖（产生电流约随 $$n_i$$ 变化，激活能约 $$E_g/2$$；隧穿对温度不敏感）和电场依赖。
- 迁移率公式 $$\mu=q\tau/m^*$$ 中，应变使简并能谷分裂，载流子集中到有效质量较小的能谷，同时减少能谷间散射，从而提高迁移率；带隙变窄本身并不减少散射，不能作为迁移率提高的理由。
