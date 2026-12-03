---
title: "Matrices & First-Order ODEs | 矩阵方程与一阶暂态"
date: 2026-12-01 00:02:00 +0800
note_order: 10
slug: matrices-and-first-order-odes
categories: [Notes, "Mathematics", "Linear Algebra, ODEs & Numerical Methods"]
tags: [notes, eeee1037, linear-algebra, matrices, differential-equations, transients]
description: 用矩阵尺寸、行列式、逆矩阵和高斯消元求解电路方程组，再用一阶常微分方程预测 RC、RL 电路开关后的电压和电流。
math: true
---

这篇笔记整理自我在 UNNC 二年级修读的 **EEEE1037 Engineering Mathematics** 课程春季部分的矩阵与微分方程内容。电路的节点或网孔方程可以整体写成 $$A\mathbf x=\mathbf b$$，用行列式判断是否有唯一解，再用逆矩阵或消元求出；开关切换后，电容电压和电感电流的变化由一阶常微分方程描述，完整响应只需要初值、终值和时间常数。矩阵方程的电路背景见[网络分析与无源滤波器]({% link _posts/notes/circuits-electronics/circuit-analysis/2026-12-01-network-analysis-and-filters.md %})，同一学期的测量数据和电磁场分别见[测量数据、不确定度与拟合]({% link _posts/notes/mathematics/probability-statistics-data/2026-12-02-eeee1037-measurement-data.md %})和[向量、静电场与电磁波]({% link _posts/notes/mathematics/vector-calculus-fields/2026-12-02-eeee1037-vectors-and-fields.md %})。

## 矩阵与线性方程组

### 尺寸决定哪些运算成立

矩阵的尺寸用行数乘列数表示。单行或单列矩阵可当作向量。对于方阵，对角矩阵的非对角元素全为零，单位矩阵在此基础上令每个对角元素为 1。上三角矩阵的主对角线下方全为零，下三角矩阵则相反。对称矩阵满足 $$A^{\mathsf T}=A$$。

加减法要求尺寸相同，逐元素运算。标量乘法把每个元素乘以同一个数。矩阵乘法要让左矩阵的列数等于右矩阵的行数。若 $$A$$ 为 $$m\times n$$、$$B$$ 为 $$n\times p$$，则 $$AB$$ 为 $$m\times p$$，其第 $$i,j$$ 项由左侧第 $$i$$ 行与右侧第 $$j$$ 列相乘再求和。

$$
(AB)_{ij}=\sum_{k=1}^{n} A_{ik}B_{kj}.
$$

转置交换行列，所以 $$(AB)^{\mathsf T}=B^{\mathsf T}A^{\mathsf T}$$。交换相乘次序一般会改变结果，有时交换后尺寸就不匹配。

### 行列式、逆矩阵与消元

从方阵 $$A$$ 中删去第 $$i$$ 行和第 $$j$$ 列，剩余子矩阵的行列式称为余子式 $$M_{ij}$$。代数余子式为 $$C_{ij}=(-1)^{i+j}M_{ij}$$。沿第 $$i$$ 行展开，得 $$\det A=\sum_j A_{ij}C_{ij}$$。将代数余子式矩阵转置，得到伴随矩阵。

$$
\operatorname{adj}(A)=C^{\mathsf T},\qquad
A^{-1}=\frac{\operatorname{adj}(A)}{\det A}
\quad(\det A\ne0).
$$

交换两行使行列式变号。一行乘常数会把行列式乘以该常数。把一行的倍数加到另一行时，行列式保持原值。三角矩阵的行列式是对角元素的乘积。

解 $$A\mathbf x=\mathbf b$$ 时，可以用增广矩阵做高斯消元再回代。若主元为零，先看下方是否可换入非零主元。消元得到 $$0=c$$ 且 $$c\ne0$$ 时，方程组无解。若没有矛盾行但存在自由变量，则有无穷多解。对于 $$\det A\ne0$$ 的方阵，解唯一。MATLAB 可直接用 `A\b` 求解。

**网孔电流例题。** 设两个网孔各按顺时针取电流，共享 $$1\,\Omega$$ 电阻。左网孔环路总电阻为 $$3\,\Omega$$，右网孔为 $$2\,\Omega$$，左网孔有沿所取方向的 5 V 电压升。共享支路电流按左网孔方向计为 $$i_1-i_2$$，因此列式为

$$
\begin{pmatrix}3&-1\\-1&2\end{pmatrix}
\begin{pmatrix}i_1\\i_2\end{pmatrix}
=\begin{pmatrix}5\\0\end{pmatrix}.
$$

第二行给出 $$i_1=2i_2$$，代回第一行得到 $$i_1=2\,\mathrm A$$、$$i_2=1\,\mathrm A$$。共享电阻上的实际电流为 1 A，方向与左网孔的参考方向相同。

## 一阶微分方程与 RC、RL 暂态

### 连续的状态量由开关前决定

在被动符号约定下，电容和电感的元件关系及储能为

$$
\begin{aligned}
i_C&=C\,\frac{\mathrm dv_C}{\mathrm dt},&
W_C&=\tfrac12 Cv_C^2,\\
v_L&=L\,\frac{\mathrm di_L}{\mathrm dt},&
W_L&=\tfrac12 Li_L^2.
\end{aligned}
$$

在没有冲激电流或冲激电压的常规开关题中，$$v_C(0^+)=v_C(0^-)$$，$$i_L(0^+)=i_L(0^-)$$。先按开关前的电路求 $$0^-$$，再把该状态量带入开关后的电路。若开关前已达到直流稳态，可用电容开路、电感短路求 $$0^-$$。其他支路的电压和电流应按 $$0^+$$ 的新拓扑计算。

### 终值和时间常数取自开关后电路

对开关后保持恒定激励的稳定一阶电路，状态量 $$x$$ 满足

$$
x(t)=x(\infty)+[x(0^+)-x(\infty)]e^{-t/\tau},
\quad t\ge0.
$$

求直流终值时，用开关后拓扑，电容按开路、电感按短路。求时间常数时，从储能元件的端口看进去，独立电压源置零后等效为短路，独立电流源置零后等效为开路。有受控源时保留它，必要时用测试源求等效电阻。对单储能元件的一阶 RC 和 RL 电路分别有 $$\tau=R_{\mathrm{eq}}C$$、$$\tau=L/R_{\mathrm{eq}}$$。经过一个时间常数，距终值的差剩约 36.8%。

**带初始电压的 RC 充电。** 初始电容电压为 2 V，开关合上后接至 5 V 电源，经 $$2\,\mathrm{k}\Omega$$ 给 $$100\,\mu\mathrm F$$ 电容充电。时间常数为 0.20 s。由基尔霍夫电压定律，$$RC\,v_C'+v_C=5$$。

$$
\begin{aligned}
v_C(t)&=5-3e^{-t/0.20}\quad\mathrm V,\\
i_C(t)&=1.5e^{-t/0.20}\quad\mathrm{mA}.
\end{aligned}
$$

开关闭合时电容电压仍为 2 V，电流为 1.5 mA。直流终值是 5 V，电流趋于零。若开关后激励随时间变化，先在各时间段列微分方程，再用积分因子或「齐次解加特解」求解，并在开关处分段衔接。方法见 [EEEE2058 常微分方程笔记]({% link _posts/notes/mathematics/linear-algebra-odes-numerical-methods/2026-12-02-eeee2058-differential-equations.md %})。
