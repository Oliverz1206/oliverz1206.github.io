---
title: Vector Calculus | 场算子与曲线坐标
date: 2026-12-02 00:03:00 +0800
note_order: 20
slug: vector-calculus
categories: [Notes, "Mathematics", "Vector Calculus & Fields"]
tags: [notes, eeee2058, engineering-mathematics, vector-calculus, coordinate-systems]
description: 从向量与偏导出发，计算梯度、散度和旋度，并在极坐标、柱坐标与球坐标下改写积分和向量分量。
math: true
---

这篇笔记整理自我在 UNNC 三年级修读的 **EEEE2058 Modelling: Methods and Tools** 课程春季部分的多元微积分。电磁学中的电势、电场和磁场都是定义在空间中的场：每一点对应一个数的是**标量场**（如温度、电势），对应一个向量的是**向量场**（如电场、流速）。求标量场的变化率用梯度，求向量场的局部净流出用散度，求局部环流用旋度。坐标变换时，位置变量、向量基底和积分微元都要按所用坐标系改写。需要求满足这些算子方程的场时，可继续读[常微分方程与偏微分方程]({% link _posts/notes/mathematics/linear-algebra-odes-numerical-methods/2026-12-02-eeee2058-differential-equations.md %})。

## 向量代数与偏导

在直角坐标的正交单位基底中，向量加减逐分量做，模长为 $$\|\mathbf A\|=\sqrt{A_x^2+A_y^2+A_z^2}$$。零向量写作 $$\mathbf 0$$，它没有确定的方向。对非零实向量 $$\mathbf A, \mathbf B$$，点积可用来求投影与夹角，叉积的模等于两向量张成的平行四边形的面积。

$$
\begin{aligned}
\mathbf A\cdot\mathbf B
  &=A_xB_x+A_yB_y+A_zB_z\\
  &=\|\mathbf A\|\,\|\mathbf B\|\cos\theta,\\
\mathbf A\times\mathbf B
  &=\begin{vmatrix}
    \mathbf e_x&\mathbf e_y&\mathbf e_z\\
    A_x&A_y&A_z\\
    B_x&B_y&B_z
    \end{vmatrix}.
\end{aligned}
$$

叉积的方向由右手定则确定。交换向量次序会变号。若两向量平行，叉积为零。

对 $$f(x,y)=\sin(xy)+y^2/2$$，求 $$x$$ 的偏导时固定 $$y$$，求 $$y$$ 的偏导时固定 $$x$$。这给出 $$f_x=y\cos(xy)$$ 和 $$f_y=x\cos(xy)+y$$。混合偏导在二阶偏导于邻域内连续时可以交换顺序。

沿路径 $$x=x(t),\,y=y(t)$$ 求变化率时，需要计入两条依赖关系。

$$
\frac{\mathrm{d}}{\mathrm{d}t} f(x(t),y(t))
=f_x\frac{\mathrm{d}x}{\mathrm{d}t}
+f_y\frac{\mathrm{d}y}{\mathrm{d}t}.
$$

例如 $$f(x,y)=x^2+y^3$$、$$x(t)=\sqrt t$$、$$y(t)=t^2$$，在 $$t>0$$ 时全导数为 $$1+6t^5$$。直接代入得到 $$t+t^6$$，可以用来核对结果。若 $$x,y,z$$ 都依赖于 $$u,v,w$$，对任一新变量做偏导时，同样沿各条依赖关系求和，并固定另外两个新变量。

## 梯度、散度与旋度

| 运算 | 输入与输出 | 如何解释 |
| --- | --- | --- |
| 梯度 $$\nabla f$$ | 标量场 → 向量场 | 梯度非零时，方向指向增长最快处，模是最大方向导数 |
| 散度 $$\nabla\cdot\mathbf F$$ | 向量场 → 标量场 | 正值表示局部单位体积净流出，负值表示净流入 |
| 旋度 $$\nabla\times\mathbf F$$ | 向量场 → 向量场 | 沿某个法向的分量是局部单位面积的有向环流 |

在直角坐标系中，

$$
\begin{aligned}
\nabla f&=(f_x,f_y,f_z),\\
\nabla\cdot\mathbf F&=\partial_xF_x+\partial_yF_y+\partial_zF_z,\\
\nabla\times\mathbf F&=
   (\partial_yF_z-\partial_zF_y)\mathbf e_x\\
   &\quad+(\partial_zF_x-\partial_xF_z)\mathbf e_y\\
   &\quad+(\partial_xF_y-\partial_yF_x)\mathbf e_z.
\end{aligned}
$$

单位方向 $$\mathbf u$$ 上的方向导数为 $$\nabla f\cdot\mathbf u$$。散度定理把体积内散度的积分等同于边界上的净外向通量。旋度的法向与环流方向按右手定则配对。

以 $$\mathbf F=(-y,x,z)$$ 为例，前两个分量使场绕 $$z$$ 轴转动，第三个分量随高度增长。代入得到 $$\nabla\cdot\mathbf F=1$$、$$\nabla\times\mathbf F=2\mathbf e_z$$。这个例子也可用来检查旋度各项的符号。

常用的乘积法则可以直接按分量验证，例如

$$
\nabla\cdot(\Omega\mathbf A)=\Omega\,\nabla\cdot\mathbf A+\mathbf A\cdot\nabla\Omega,
$$

只需对 $$\partial_x(\Omega A_x)$$ 等三项分别用一元乘积求导法则再相加。**例：** $$\phi=2x^2-y^2-z^2$$ 的梯度为 $$(4x,-2y,-2z)$$，散度 $$4-2-2=0$$，所以 $$\phi$$ 满足拉普拉斯方程。电势 $$V=5xyz$$ 对应的电场 $$\mathbf E=-\nabla V=-5(yz,xz,xy)$$。

当场具有连续二阶偏导时，梯度的旋度和旋度的散度都为零。梯度的散度给出标量拉普拉斯算子。直角坐标单位基底固定，向量拉普拉斯可对三个分量分别应用。

$$
\begin{aligned}
\nabla\times(\nabla f)&=\mathbf 0,\\
\nabla\cdot(\nabla\times\mathbf F)&=0,\\
\nabla^2 f&=f_{xx}+f_{yy}+f_{zz}.
\end{aligned}
$$

### 电磁场中的例子

微分形式的麦克斯韦方程把源和局部场变化联系起来。在下式中，$$\rho$$ 是自由电荷密度，$$\mathbf J$$ 是自由电流密度。

$$
\begin{aligned}
\nabla\cdot\mathbf D&=\rho,&
\nabla\times\mathbf H&=\mathbf J+\partial_t\mathbf D,\\
\nabla\cdot\mathbf B&=0,&
\nabla\times\mathbf E&=-\partial_t\mathbf B.
\end{aligned}
$$

在线性各向同性介质的对应模型下，可用 $$\mathbf D=\varepsilon\mathbf E$$、$$\mathbf B=\mu\mathbf H$$。欧姆导体的传导电流密度满足 $$\mathbf J=\sigma\mathbf E$$。

## 极坐标、柱坐标和球坐标

约定 $$\varphi$$ 为 $$xy$$ 平面内从正 $$x$$ 轴量起的方位角，球坐标的 $$\theta$$ 从正 $$z$$ 轴量起。令 $$r$$ 为平面或柱坐标中的径向距离，$$R$$ 为球坐标中的径向距离。全圆方位角取 $$0\le\varphi<2\pi$$，球坐标极角取 $$0\le\theta\le\pi$$。

![极坐标网格中同心圆表示固定半径，射线表示固定方位角](/assets/notes/mathematics/vector-calculus-fields/eeee2058-vector-calculus/polar-grid.png){: width="300" style="background-color: #fff;" }

| 坐标系 | 直角坐标表示 | 面积或体积微元 |
| --- | --- | --- |
| 极坐标 $$(r,\varphi)$$ | $$x=r\cos\varphi,\ y=r\sin\varphi$$ | $$\mathrm{d}A=r\,\mathrm{d}r\,\mathrm{d}\varphi$$ |
| 柱坐标 $$(r,\varphi,z)$$ | $$x=r\cos\varphi,\ y=r\sin\varphi$$，高度仍为 $$z$$ | $$\mathrm{d}V=r\,\mathrm{d}r\,\mathrm{d}\varphi\,\mathrm{d}z$$ |
| 球坐标 $$(R,\theta,\varphi)$$ | $$x=R\sin\theta\cos\varphi,\ y=R\sin\theta\sin\varphi,\ z=R\cos\theta$$ | $$\mathrm{d}V=R^2\sin\theta\,\mathrm{d}R\,\mathrm{d}\theta\,\mathrm{d}\varphi$$ |

换元时，先画出积分区域，再用新变量写边界。把被积函数改写后，乘坐标变换的雅可比行列式绝对值。底面半径为 $$a$$、高为 $$H$$ 的直圆锥可写作 $$0\le z\le H(1-r/a)$$、$$0\le r\le a$$。其体积为

$$
V=\int_0^{2\pi}\int_0^a\int_0^{H(1-r/a)}
r\,\mathrm{d}z\,\mathrm{d}r\,\mathrm{d}\varphi
=\frac13\pi a^2 H.
$$

对半径为 $$a$$ 的整球，三个球坐标积分分别给出 $$a^3/3$$、$$2$$ 和 $$2\pi$$，因此体积为 $$4\pi a^3/3$$。只取上半球时 $$\theta$$ 从 0 到 $$\pi/2$$，$$\int_0^{\pi/2}\sin\theta\,\mathrm d\theta=1$$，半径为 1 的半球体积为 $$2\pi/3$$。外径 $$D$$、内径 $$d$$ 的圆环面积同理为 $$\int_0^{2\pi}\int_{d/2}^{D/2}r\,\mathrm dr\,\mathrm d\varphi=\pi(D^2-d^2)/4$$。

### 尺度因子和单位基底

令 $$\mathbf p(q_1,q_2,q_3)$$ 表示空间位置。沿单一坐标变化而得到的切向量是 $$\partial_{q_i}\mathbf p$$。其长度 $$h_i=\|\partial_{q_i}\mathbf p\|$$ 是尺度因子，对应单位基底为 $$\mathbf e_i=(\partial_{q_i}\mathbf p)/h_i$$。在坐标正规且两两正交的区域，体积倍率 $$\lvert J\rvert=h_1h_2h_3$$。柱坐标的尺度因子为 $$(1,r,1)$$，球坐标为 $$(1,R,R\sin\theta)$$。

例如柱坐标中，

$$
\begin{aligned}
\mathbf e_r&=\cos\varphi\,\mathbf e_x+\sin\varphi\,\mathbf e_y,\\
\mathbf e_{\varphi}&=-\sin\varphi\,\mathbf e_x+\cos\varphi\,\mathbf e_y.
\end{aligned}
$$

球坐标的三个单位基底为

$$
\begin{aligned}
\mathbf e_R&=(\sin\theta\cos\varphi,\ \sin\theta\sin\varphi,\ \cos\theta),\\
\mathbf e_\theta&=(\cos\theta\cos\varphi,\ \cos\theta\sin\varphi,\ -\sin\theta),\\
\mathbf e_\varphi&=(-\sin\varphi,\ \cos\varphi,\ 0).
\end{aligned}
$$

逐对求点积可得 $$\mathbf e_R\cdot\mathbf e_\theta=\sin\theta\cos\theta(\cos^2\varphi+\sin^2\varphi)-\sin\theta\cos\theta=0$$，另外两对同样为零，且各自模长为 1，这就证明了球坐标是正交坐标系。

因此向量的柱坐标分量可以用 $$\mathbf F\cdot\mathbf e_r$$、$$\mathbf F\cdot\mathbf e_\varphi$$、$$\mathbf F\cdot\mathbf e_z$$ 求得。位置公式用于变换函数的自变量，分量投影则用于变换向量在新基底中的表示。

**例。** 把 $$\mathbf A=z\,\mathbf e_x-2x\,\mathbf e_y$$ 写成球坐标。先用基底求投影，再把 $$x=R\sin\theta\cos\varphi$$、$$z=R\cos\theta$$ 代入：

$$
\begin{aligned}
A_R&=z\sin\theta\cos\varphi-2x\sin\theta\sin\varphi
=R\sin\theta\cos\varphi\,(\cos\theta-2\sin\theta\sin\varphi),\\
A_\theta&=z\cos\theta\cos\varphi-2x\cos\theta\sin\varphi
=R\cos\theta\cos\varphi\,(\cos\theta-2\sin\theta\sin\varphi),\\
A_\varphi&=-z\sin\varphi-2x\cos\varphi
=-R(\cos\theta\sin\varphi+2\sin\theta\cos^2\varphi).
\end{aligned}
$$

只代入位置而不投影到新基底，是这类题最常见的错误：那样得到的仍是直角坐标分量，只是自变量换了。

之所以要用多种坐标系，是因为边界的形状决定了哪种坐标最方便：同轴电缆、导线周围的场适合柱坐标，点电荷和天线辐射适合球坐标。在合适的坐标系里，边界恰好是某个坐标等于常数的面，场往往只依赖一个坐标，积分和微分方程都大为简化。

### 用尺度因子写算子

下式中的 $$F_i$$ 表示沿单位基底 $$\mathbf e_i$$ 的分量。对右手正交曲线坐标，

$$
\begin{aligned}
J_h&=h_1h_2h_3,\\
\nabla f&=\sum_{i=1}^3 \frac{\mathbf e_i}{h_i}\partial_{q_i} f,\\
\nabla\cdot\mathbf F&=\frac{1}{J_h}\sum_{i=1}^3
  \partial_{q_i}\left(\frac{J_h}{h_i}F_i\right).
\end{aligned}
$$

$$
\nabla\times\mathbf F=\frac{1}{J_h}
\begin{vmatrix}
h_1\mathbf e_1 & h_2\mathbf e_2 & h_3\mathbf e_3\\
\partial_{q_1} & \partial_{q_2} & \partial_{q_3}\\
h_1 F_1 & h_2 F_2 & h_3 F_3
\end{vmatrix}.
$$

展开时，第二行的偏导作用于对应的第三行因子。直角坐标取 $$h_1=h_2=h_3=1$$。对上面的例子 $$\mathbf F=(-y,x,z)$$，柱坐标分量为 $$(0,r,z)$$。代入柱坐标形式，散度仍为 $$\partial_z z=1$$，旋度的轴向分量为 $$r^{-1}\partial_r(r^2)=2$$。

把梯度代入散度公式，就得到同一坐标系下的标量拉普拉斯算子。

$$
\nabla^2 f=\frac{1}{J_h}\sum_{i=1}^3
\partial_{q_i}\left(\frac{J_h}{h_i^2}\partial_{q_i}f\right).
$$
