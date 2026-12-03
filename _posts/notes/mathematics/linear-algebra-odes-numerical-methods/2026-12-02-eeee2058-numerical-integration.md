---
title: Numerical Integration | 数值积分与插值
date: 2026-12-02 00:04:00 +0800
note_order: 21
slug: numerical-integration
categories: [Notes, "Mathematics", "Linear Algebra, ODEs & Numerical Methods"]
tags: [notes, eeee2058, engineering-mathematics, numerical-integration, interpolation]
description: 从等距或不等距采样数据估计积分，比较矩形、梯形和辛普森法，并用拉格朗日插值解释积分权重。
math: true
---

这篇笔记整理自我在 UNNC 三年级修读的 **EEEE2058 Modelling: Methods and Tools** 课程春季部分的数值方法。工程中常常只有采样数据而没有解析式，例如由电压波形求平均值、由功率曲线求能量。数值积分用有限个采样点估计曲线下的带符号面积。选择方法时，先看采样点能否重新选取、间距是否相同，再看函数在各小区间上是否平滑。秋季的变换方法见[傅里叶、拉普拉斯与 Z 变换]({% link _posts/notes/mathematics/algebra-calculus-transforms/2026-12-02-eeee2058-transforms.md %})，春季的其他主题见[向量微积分与坐标变换]({% link _posts/notes/mathematics/vector-calculus-fields/2026-12-02-eeee2058-vector-calculus.md %})、[常微分方程与偏微分方程]({% link _posts/notes/mathematics/linear-algebra-odes-numerical-methods/2026-12-02-eeee2058-differential-equations.md %})和[工程概率]({% link _posts/notes/mathematics/probability-statistics-data/2026-12-02-eeee2058-engineering-probability.md %})。

## 矩形法、梯形法与辛普森法

在 $$[a,b]$$ 上取 $$n$$ 个等长小区间，步长 $$h=(b-a)/n$$，节点 $$x_j=a+jh$$，样值 $$f_j=f(x_j)$$。节点共有 $$n+1$$ 个。

### 矩形法

每个区间用一个高度代表函数值。左端点法使用 $$f_0,\ldots,f_{n-1}$$，右端点法使用 $$f_1,\ldots,f_n$$。如果可以在每段的中点取样，也可以选中点法。

![采样点附近用分段常数近似原曲线](/assets/notes/mathematics/linear-algebra-odes-numerical-methods/eeee2058-numerical-integration/rectangular-rule.png){: width="299" style="background-color: #fff;" }

$$
\begin{aligned}
L_n&=h\sum_{j=0}^{n-1} f_j,\\
R_n&=h\sum_{j=1}^{n} f_j,\\
M_n&=h\sum_{j=0}^{n-1} f(x_j+h/2).
\end{aligned}
$$

左、右端点法对常数精确。对递增函数，左端点法低估，右端点法高估。中点法对一次函数也精确。

### 梯形法

每段连接相邻样值，积分近似为各梯形的带符号面积之和。等距时，两个端点各只计一次，内部节点各计两次。

$$
T_n=\frac h2\left[f_0+2\sum_{j=1}^{n-1} f_j+f_n\right].
$$

对不等距样值，每段单独使用其宽度，取 $$\sum_{j=0}^{n-1}(x_{j+1}-x_j)(f_j+f_{j+1})/2$$。MATLAB 的 `trapz(x,f)` 就是按实际采样位置做这项计算。梯形法对一次函数精确。凸函数的弦在曲线上方，因而梯形法高估其积分。

### 辛普森法

每两个等长小区间取三个点作二次插值，在成对区间上积分后相加。复合 Simpson 1/3 法要求 **小区间数 $$n$$ 为偶数，样点数 $$n+1$$ 为奇数**。

$$
S_n=\frac h3\left[
f_0+4\sum_{\substack{1\le j<n\\j\ \mathrm{odd}}} f_j
+2\sum_{\substack{1\le j<n\\j\ \mathrm{even}}} f_j+f_n
\right].
$$

沿节点依次读出的权重为 1、4、2、4、…、2、4、1。二次插值给出局部权重。等距且关于中点对称时，三次项的奇对称部分积分与加权和都为零，因此该法对三次及以下多项式精确。

## 误差估计与采样

在固定积分区间、函数具有所需的连续导数时，几种复合公式的误差阶如下。

| 方法 | 误差阶 | 误差上界需要的导数 |
| --- | --- | --- |
| 左或右矩形 | $$O(h)$$ | 一阶 |
| 中点、梯形 | $$O(h^2)$$ | 二阶 |
| 辛普森 | $$O(h^4)$$ | 四阶 |

若 $$M_2=\max_{[a,b]}\lvert f''\rvert$$，$$M_4=\max_{[a,b]}\lvert f^{(4)}\rvert$$，记真实积分为 $$I$$，则常用的两个上界为

$$
\begin{aligned}
\lvert I-T_n\rvert&\le \frac{(b-a)h^2}{12}M_2,\\
\lvert I-S_n\rvert&\le \frac{(b-a)h^4}{180}M_4.
\end{aligned}
$$

若要求 Simpson 误差最多为 $$\varepsilon$$，可先用上界解出允许的最大 $$h$$，再把 $$(b-a)/h$$ 向上取整到满足要求的偶数。例如在 $$[-1,5]$$ 上已知 $$\lvert f^{(4)}\rvert<6$$，要求误差小于 0.001：$$6\cdot h^4\cdot6/180\le0.001$$ 给出 $$h\le0.266$$，于是 $$n\ge6/0.266=22.6$$，取偶数 $$n=24$$。误差由主项控制时，步长减半后，梯形法误差约缩小到原来的四分之一，辛普森法约缩小到十六分之一。

当函数可以反复求值时，可把一个区间二分，比较细分前后的 Simpson 估计，优先细分变化快的区间。若主误差项按四阶缩放，细估计的误差量级可用 $$\lvert S_{2n}-S_n\rvert/15$$ 估计。若只有固定的一组样值，计算无法恢复点与点之间漏采的峰值。已知有跳变时，可在跳变位置将区间分开再估计。高阶误差上界应在满足光滑条件的分段上使用。

### 用三点检查权重和误差

取 $$f(x)=x^4$$，在 $$x=0,\,1/2,\,1$$ 取样。三个样值为 $$0,\,1/16,\,1$$。真实积分为 $$1/5$$，梯形法和辛普森法给出

$$
\begin{aligned}
T_2&=\frac14(0+2/16+1)=\frac9{32},\\
S_2&=\frac16(0+4/16+1)=\frac5{24}.
\end{aligned}
$$

辛普森法的绝对误差为 $$1/120$$。由于 $$f^{(4)}=24$$，代入误差上界也得到 $$1/120$$。

## 拉格朗日插值

给定互异节点 $$x_0,\ldots,x_n$$，拉格朗日基函数 $$\ell_j(x)$$ 在自己的节点上取 1，在其他节点上取 0。把每个基函数乘以对应样值再求和，就得到通过全部节点的次数至多为 $$n$$ 的多项式。

$$
\begin{aligned}
\ell_j(x)&=\prod_{\substack{0\le m\le n\\m\ne j}}
\frac{x-x_m}{x_j-x_m},\\
p_n(x)&=\sum_{j=0}^{n} f_j\ell_j(x).
\end{aligned}
$$

**例。** 过 $$(1,7),(2,8),(4,34)$$ 的二次插值：

$$
p(x)=7\frac{(x-2)(x-4)}{(1-2)(1-4)}+8\frac{(x-1)(x-4)}{(2-1)(2-4)}+34\frac{(x-1)(x-2)}{(4-1)(4-2)}
=4x^2-11x+14.
$$

代回三个节点即可核对。$$n+1$$ 个点决定的插值多项式唯一，所以用拉格朗日形式、牛顿形式或解线性方程组，得到的都是同一个多项式。

插值回答的是「如何估计未采到的函数值」。如果需求是积分，则对插值多项式求积分，节点权重就是各基函数的积分。两点线性插值给出梯形法，三点等距的二次插值给出 Simpson 1/3 法。数据跨度大或局部变化剧烈时，可以先选适当的小区间，再做低阶插值。

## 自适应积分
{: #adaptive }

固定步长对整个区间一视同仁，但误差主要来自函数变化剧烈的地方。自适应方法的流程是：

1. 在区间 $$[a,b]$$ 上算一次粗估计 $$S_1$$（如一段 Simpson），再把区间二分，算两段之和 $$S_2$$。
2. 若 $$\lvert S_2-S_1\rvert/15$$ 小于该区间分到的容差，接受 $$S_2$$（或外推值 $$S_2+(S_2-S_1)/15$$）。
3. 否则把左右两半分别当作新区间，容差也各分一半，递归重复。
4. 把所有被接受的小区间结果相加。

这样平缓的部分用大步长，陡峭的部分自动加密，在相同精度下所需的函数求值次数远少于全局加密。
