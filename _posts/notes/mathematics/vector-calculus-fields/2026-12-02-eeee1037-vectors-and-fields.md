---
title: "Vectors & EM Fields | 向量、静电场与电磁波"
date: 2026-12-01 00:02:00 +0800
note_order: 10
slug: vectors-and-electromagnetic-fields
categories: [Notes, "Mathematics", "Vector Calculus & Fields"]
tags: [notes, eeee1037, vectors, electrostatics, magnetostatics, electromagnetic-waves]
description: 从向量的点积、叉积与投影出发，用库仑定律和高斯定律求静电场与电势，分析稳恒电流的磁场与磁力，再由电磁感应和麦克斯韦方程推导平面电磁波。
math: true
---

这篇笔记整理自我在 UNNC 二年级修读的 **EEEE1037 Engineering Mathematics** 课程春季部分的向量与电磁场内容。电场和磁场都是向量场：点积用来算功和通量，叉积给出洛伦兹力和右手定则的方向。静电场由电荷分布决定，可用高斯定律利用对称性求解；稳恒电流产生磁场；变化的磁场又感应出电场，麦克斯韦方程把两者联系起来并预言了电磁波。多元微积分和曲线坐标的系统处理见 [EEEE2058 向量微积分]({% link _posts/notes/mathematics/vector-calculus-fields/2026-12-02-eeee2058-vector-calculus.md %})。

## 向量、投影与右手定则

在右手直角坐标中，基矢满足 $$\mathbf e_x\times\mathbf e_y=\mathbf e_z$$。平面向量可用 $$x=r\cos\theta$$、$$y=r\sin\theta$$ 从极坐标转换。向量加法逐分量相加，也可把箭头首尾相接，从第一支箭头的起点指向最后的终点。

![四个向量的箭头依次首尾相接，合向量从第一支箭头起点指向最后一支箭头终点](/assets/notes/mathematics/vector-calculus-fields/eeee1037-vectors-and-fields/vector-addition.jpeg){: width="300" }

向量 $$\mathbf a=(a_x,a_y,a_z)$$ 的模长为 $$\sqrt{a_x^2+a_y^2+a_z^2}$$。非零向量除以模长得到同向单位向量。点积用于求投影，例如沿单位向量 $$\mathbf n$$ 的有向分量为 $$\mathbf a\cdot\mathbf n$$。叉积的方向由右手定则确定，交换两向量会使结果变号。

$$
\begin{aligned}
\mathbf a\cdot\mathbf b&=\sum_{i=1}^3 a_i b_i
 =\|\mathbf a\|\|\mathbf b\|\cos\theta,\\
\|\mathbf a\times\mathbf b\|&=\|\mathbf a\|\|\mathbf b\|\sin\theta .
\end{aligned}
$$

例如 $$\mathbf a=(1,2,0)$$、$$\mathbf b=(0,1,0)$$，点积为 2，叉积为 $$\mathbf e_z$$。计算磁场力时用叉积确定方向，计算通量时用点积取表面法向分量。梯度、散度、旋度和坐标变换的计算见 [EEEE2058 向量微积分]({% link _posts/notes/mathematics/vector-calculus-fields/2026-12-02-eeee2058-vector-calculus.md %})。

## 静电场、电势与磁场

### 库仑定律与高斯定律

设 $$\hat{\mathbf r}$$ 从源电荷 $$q_s$$ 指向观察点，距离为 $$r$$。真空中其电场为 $$\mathbf E=q_s\hat{\mathbf r}/(4\pi\varepsilon_0r^2)$$。多个源电荷的电场按向量相加，试探电荷 $$q$$ 受力 $$\mathbf F=q\mathbf E$$。负试探电荷的受力方向与电场相反。

令面积元 $$\mathrm d\mathbf A$$ 的方向为闭合曲面的外法向。高斯定律给出总电通量。

$$
\oint_{\partial V}\mathbf E\cdot\mathrm d\mathbf A
=\frac{Q_{\mathrm{enc}}}{\varepsilon_0}.
$$

**均匀带电实心球。** 总电荷 $$Q>0$$ 均匀分布于半径 $$a$$ 的球内。取同心半径 $$r$$ 的高斯面，球面上电场径向且大小相同，通量为 $$4\pi r^2E$$。球内高斯面包围的电荷为 $$Q(r/a)^3$$，球外为 $$Q$$。因此

$$
E(r)=\begin{cases}
\dfrac{Qr}{4\pi\varepsilon_0 a^3},&0\le r\le a,\\[6pt]
\dfrac{Q}{4\pi\varepsilon_0 r^2},&r>a .
\end{cases}
$$

球心场为零，球面两侧结果相接，球外按 $$1/r^2$$ 衰减。无限长均匀线电荷用同轴柱面，场强大小为 $$\lvert\lambda\rvert/(2\pi\varepsilon_0r)$$，其中 $$\lambda$$ 为线电荷密度。真空中孤立无限薄均匀带电片的两侧场强大小均为 $$\lvert\sigma\rvert/(2\varepsilon_0)$$。静电平衡导体内部的电场为零，其表面紧外的法向电场为 $$\sigma/\varepsilon_0$$。

### 电势、电场做功与储能

在静电场中，积分只取决于两端。沿从 $$A$$ 到 $$B$$ 的路径，

$$
V_B-V_A=-\int_A^B\mathbf E\cdot\mathrm d\boldsymbol\ell.
$$

电势能变化为 $$\Delta U=q(V_B-V_A)$$，电场做功为 $$-\Delta U$$。电场垂直于等势面，指向电势降低的方向。在均匀电场中，粒子加速度为 $$q\mathbf E/m$$。若从静止开始且只受电场力，速度也可由 $$mv^2/2=q(V_A-V_B)$$ 求得。

电容满足 $$Q=CV$$，储能为 $$W_C=CV^2/2$$。忽略边缘效应时，平行板电容为 $$C=\varepsilon A/d$$，其中 $$A$$ 是单块极板面积，$$d$$ 为板间距，$$\varepsilon$$ 为填充介质的介电常数。

### 稳恒电流的磁场与磁力

对真空中的稳恒电流，毕奥–萨伐尔定律把每一段电流对观察点的贡献相加。距离向量从电流元指向观察点。

$$
\mathrm d\mathbf B=\frac{\mu_0 I}{4\pi}
\frac{\mathrm d\boldsymbol\ell\times\hat{\mathbf r}}{r^2}.
$$

当对称性足够时，可用安培环路定律 $$\oint\mathbf B\cdot\mathrm d\boldsymbol\ell=\mu_0 I_{\mathrm{enc}}$$。无限长直导线外的场强为 $$\mu_0 I/(2\pi r)$$，方向绕电流按右手定则确定。理想长螺线管内部远离端部时，$$B\approx\mu_0 nI$$，其中 $$n$$ 是单位长度匝数。

移动电荷所受的洛伦兹力为 $$q(\mathbf E+\mathbf v\times\mathbf B)$$。磁力垂直于速度，单独作用时改变运动方向。均匀磁场中，垂直速度分量 $$v_\perp$$ 产生圆周运动，半径 $$r=mv_\perp/(\lvert q\rvert B)$$。若还有平行分量，轨迹为螺旋线。均匀磁场中直导线所受力为 $$I\boldsymbol\ell\times\mathbf B$$，其中 $$\boldsymbol\ell$$ 沿电流方向。

## 电磁感应、麦克斯韦方程与电磁波

### 定好绕向再判断感应电动势

线圈的磁通 $$\Phi_B=\int\mathbf B\cdot\mathrm d\mathbf A$$，先用右手定则配对回路正绕向与面积正法向。对每匝磁通相同的 $$N$$ 匝线圈，感应电动势为

$$
\mathcal E=-N\frac{\mathrm d\Phi_B}{\mathrm dt}.
$$

负号表示回路闭合时，感应电流产生的磁场抵抗原磁通的变化。磁通可以因为磁场强度、面积或夹角变化而改变。在匀强磁场中，长度为 $$\ell$$ 的滑动导杆若与速度和磁场两两垂直，电动势的大小为 $$B\ell v$$。

**用功率核对方向和数量级。** 导杆以 $$3\,\mathrm{m/s}$$ 在 $$0.5\,\mathrm T$$ 的磁场中滑动，有效长度 $$0.2\,\mathrm m$$，回路电阻 $$2\,\Omega$$。电动势为 0.30 V，电流为 0.15 A。磁力大小 $$BI\ell=0.015\,\mathrm N$$，方向阻碍运动。忽略其他损耗并保持恒速，外力功率 $$Fv=0.045\,\mathrm W$$，等于电阻功率 $$I^2R$$。

### 从场方程得到平面波

用总电荷密度 $$\rho$$ 和总电流密度 $$\mathbf J$$ 表示真空形式的麦克斯韦方程。

$$
\begin{aligned}
\nabla\cdot\mathbf E&=\rho/\varepsilon_0,\\
\nabla\cdot\mathbf B&=0,\\
\nabla\times\mathbf E&=-\partial_t\mathbf B,\\
\nabla\times\mathbf B&=\mu_0\mathbf J+
\mu_0\varepsilon_0\partial_t\mathbf E.
\end{aligned}
$$

最后一式中的电场时间变化项说明，即使跨过充电电容器的极板间隙、没有传导电流穿过该处，变化的电通量仍贡献磁场环流。无源真空中，对法拉第定律取旋度，再代入安培–麦克斯韦定律，并用 $$\nabla\cdot\mathbf E=0$$，得到

$$
\nabla^2\mathbf E=\mu_0\varepsilon_0\partial_t^2\mathbf E,
\qquad c=\frac{1}{\sqrt{\mu_0\varepsilon_0}}.
$$

真空行波在传播方向上满足 $$\lambda=c/f$$，波数为 $$k=2\pi/\lambda$$。在均匀、各向同性、无损介质中，相速度为 $$1/\sqrt{\mu\varepsilon}$$。对真空平面行波，$$\mathbf E$$ 和 $$\mathbf B$$ 彼此垂直，也都垂直于传播方向，幅值比 $$E_0/B_0=c$$。可用 $$\mathbf E\times\mathbf B$$ 定传播方向，用电场矢量端点的轨迹判断线偏振或圆偏振。

坡印廷矢量 $$\mathbf S=(\mathbf E\times\mathbf B)/\mu_0$$ 表示真空中的能量通量。对正弦平面波，

$$
\langle S\rangle
=\frac{E_0B_0}{2\mu_0}
=\frac{E_0^2}{2\mu_0c}.
$$

正入射时，完全吸收表面的平均辐射压力为 $$\langle S\rangle/c$$，完全反射时为 $$2\langle S\rangle/c$$。
