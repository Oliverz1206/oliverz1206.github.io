---
title: Foundation Calculus | 微积分基础与应用
date: 2026-12-02 00:01:00 +0800
note_order: 2
slug: foundation-calculus
categories: [Notes, "Mathematics", "Algebra, Calculus & Transforms"]
tags: [notes, celen037, foundation-mathematics, calculus, differentiation, integration, differential-equations]
description: 从极限与导数定义出发，整理求导法则、隐函数与参数求导、麦克劳林级数、牛顿迭代与极值优化，再到换元、分部、部分分式等积分技巧，面积、体积、数值积分和可分离变量微分方程。
math: true
---

这篇笔记整理自我在 UNNC 预科一年级（春季）修读的 **CELEN037 Foundation Calculus and Mathematical Techniques** 课程。微积分源于两个几何问题：求曲线的切线斜率（导数）和求平面区域的面积（积分），两者都建立在**极限**之上，并由微积分基本定理联系起来。代数基础见[函数、三角与代数基础]({% link _posts/notes/mathematics/algebra-calculus-transforms/2026-12-02-celen036-foundation-algebra.md %})，在工程信号上的应用见[信号、微积分与傅里叶级数]({% link _posts/notes/mathematics/algebra-calculus-transforms/2026-12-01-signals-and-systems.md %})。

## 极限与导数
{: #derivatives }

$$\lim_{x\to a}f(x)=L$$ 表示 $$x$$ 足够接近 $$a$$ 时 $$f(x)$$ 任意接近 $$L$$，与 $$f(a)$$ 本身是否有定义无关。代入得到 $$0/0$$ 时，先因式分解约去公因子或有理化再取极限，例如 $$\lim_{x\to2}(x^2-4)/(x-2)=4$$。

导数定义为割线斜率的极限：

$$
f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}.
$$

“从第一原理求导”就是直接用这个定义。例如 $$f(x)=x^2$$：$$[(x+h)^2-x^2]/h=2x+h\to2x$$。

| 函数 | 导数 | | 函数 | 导数 |
| --- | --- | --- | --- | --- |
| $$x^n$$ | $$nx^{n-1}$$ | | $$\sin x$$ | $$\cos x$$ |
| $$e^x$$ | $$e^x$$ | | $$\cos x$$ | $$-\sin x$$ |
| $$a^x$$ | $$a^x\ln a$$ | | $$\tan x$$ | $$\sec^2x$$ |
| $$\ln x$$ | $$1/x$$ | | $$\arcsin x$$ | $$1/\sqrt{1-x^2}$$ |
| $$\log_ax$$ | $$1/(x\ln a)$$ | | $$\arctan x$$ | $$1/(1+x^2)$$ |

三角函数的求导公式要求角度用弧度。

## 求导法则
{: #rules }

$$
(uv)'=u'v+uv',\qquad
\Bigl(\frac uv\Bigr)'=\frac{u'v-uv'}{v^2},\qquad
\frac{\mathrm d}{\mathrm dx}f(g(x))=f'(g(x))\,g'(x).
$$

**链式法则**的口诀是“外层求导、内层不动，再乘内层的导数”。例如 $$\dfrac{\mathrm d}{\mathrm dx}\ln\dfrac{x-1}{x+1}=\dfrac1{x-1}-\dfrac1{x+1}=\dfrac{2}{x^2-1}$$：先用对数性质拆开，比直接用商的法则简单。

**对数求导**适用于幂指函数或多个因子的乘积。$$y=(\sin x)^{\sin x}$$：取对数 $$\ln y=\sin x\ln\sin x$$，两边求导

$$
\frac{y'}{y}=\cos x\ln\sin x+\sin x\cdot\frac{\cos x}{\sin x},\qquad
y'=(\sin x)^{\sin x}\cos x\,(1+\ln\sin x).
$$

**隐函数求导**：方程不便解出 $$y$$ 时，两边对 $$x$$ 求导，含 $$y$$ 的项乘 $$y'$$。$$x^2+3xy^2-y^3=9$$：

$$
2x+3y^2+6xy\,y'-3y^2y'=0\ \Rightarrow\ y'=-\frac{2x+3y^2}{6xy-3y^2},
$$

在 $$(2,1)$$ 处 $$y'=-7/9$$。

**参数方程求导**：$$x=x(t)$$、$$y=y(t)$$ 时 $$\dfrac{\mathrm dy}{\mathrm dx}=\dfrac{\mathrm dy/\mathrm dt}{\mathrm dx/\mathrm dt}$$，分子是 $$y$$ 对 $$t$$ 的导数。

**反函数求导**：$$\dfrac{\mathrm dx}{\mathrm dy}=1\Big/\dfrac{\mathrm dy}{\mathrm dx}$$。由此 $$y=\arcsin x$$ 时 $$\sin y=x$$，$$\cos y\,y'=1$$，$$y'=1/\sqrt{1-x^2}$$。

**高阶导数**：$$y=e^{kx}$$ 时 $$y^{(n)}=k^ne^{kx}$$。两个函数之积的 $$n$$ 阶导数按莱布尼茨公式 $$(uv)^{(n)}=\sum_r\binom nr u^{(n-r)}v^{(r)}$$ 展开，系数与二项式定理相同。

## 导数的应用
{: #applications }

### 切线、法线与变化率
{: #tangent-normal }

曲线在 $$(x_0,y_0)$$ 处切线斜率 $$m=f'(x_0)$$，法线斜率 $$-1/m$$（垂直）。**例。** $$y=x^3-3x^2+2x-1$$ 在 $$(3,5)$$ 处 $$y'=27-18+2=11$$，切线 $$y=11x-28$$，法线 $$x+11y-58=0$$。

**相关变化率**用链式法则连接两个随时间变化的量。圆半径以 5 cm/s 增长，$$r=3$$ cm 时面积的增长率为 $$\dfrac{\mathrm dA}{\mathrm dt}=2\pi r\dfrac{\mathrm dr}{\mathrm dt}=30\pi\ \mathrm{cm^2/s}$$。

### 单调性与极值
{: #extrema }

$$f'>0$$ 的区间上函数递增，$$f'<0$$ 递减。$$f'(x)=0$$ 的点称为**驻点**；驻点和导数不存在的点合称**临界点**。

- **二阶导数检验**：驻点处 $$f''>0$$ 为极小，$$f''<0$$ 为极大，$$f''=0$$ 时检验失效，改看 $$f'$$ 在两侧的符号。
- **拐点**是凹凸性改变的点，$$f''$$ 在两侧变号；$$f''=0$$ 只是必要条件。

**例。** $$f(x)=x+9/x$$：$$f'=1-9/x^2=0$$ 得 $$x=\pm3$$；$$f''=18/x^3$$。$$x=3$$ 处为极小值 6，$$x=-3$$ 处为极大值 $$-6$$。极大值比极小值还小，说明“极值”只是局部概念。

$$f(x)=x^5+x^3+x$$ 的导数 $$5x^4+3x^2+1>0$$ 恒成立，所以函数处处递增。

**优化问题**的步骤：用题设写出目标函数，利用约束把它化成单变量函数；求驻点；再比较驻点与定义域端点的函数值，确认是所求的最大或最小值。

### 牛顿迭代
{: #newton-raphson }

在当前近似点 $$x_n$$ 处用切线代替曲线，取切线与 $$x$$ 轴的交点为下一个近似：

$$
x_{n+1}=x_n-\frac{f(x_n)}{f'(x_n)}.
$$

靠近单根时，每步有效数字大约翻倍。初值离根太远、或 $$f'(x_n)\approx0$$ 时可能发散或跳到别的根。

**例。** $$\sqrt2$$：$$f=x^2-2$$，$$x_{n+1}=x_n-(x_n^2-2)/(2x_n)$$，从 1 出发得 1.5、1.416667、1.414216、1.414214。

**例。** $$f(x)=x^4+x^2-80$$，$$x_0=3$$：$$x_1=2.912281$$、$$x_2=2.908313$$、$$x_3=2.908305$$，到 4 位小数为 2.9083。

### 麦克劳林级数
{: #maclaurin }

把函数在 $$x=0$$ 附近展开成幂级数：

$$
f(x)=f(0)+f'(0)x+\frac{f''(0)}{2!}x^2+\frac{f'''(0)}{3!}x^3+\cdots .
$$

$$
e^x=\sum_{n\ge0}\frac{x^n}{n!},\quad
\sin x=x-\frac{x^3}{3!}+\frac{x^5}{5!}-\cdots,\quad
\cos x=1-\frac{x^2}{2!}+\frac{x^4}{4!}-\cdots,\quad
\ln(1+x)=x-\frac{x^2}2+\frac{x^3}3-\cdots\ (-1<x\le1).
$$

已知级数可以组合：

- $$x\cos x=x-\dfrac{x^3}{2!}+\dfrac{x^5}{4!}-\cdots$$；
- $$\ln\sqrt{\dfrac{1+x}{1-x}}=\tfrac12[\ln(1+x)-\ln(1-x)]=x+\dfrac{x^3}3+\dfrac{x^5}5+\cdots$$，偶次项相消；
- 小 $$x$$ 时 $$e^{2x}-e^{-x}\approx(1+2x+2x^2)-(1-x+\tfrac12x^2)=3x+\tfrac32x^2$$。

## 积分技巧
{: #integration }

不定积分是求导的逆运算，结果要加常数 $$C$$。基本积分把求导表反过来读，另外记住

$$
\int\frac{\mathrm dx}{x}=\ln\lvert x\rvert+C,\quad
\int\frac{\mathrm dx}{a^2+x^2}=\frac1a\arctan\frac xa+C,\quad
\int\frac{\mathrm dx}{\sqrt{a^2-x^2}}=\arcsin\frac xa+C .
$$

### 换元
{: #substitution }

被积式中出现“内层函数及其导数”时，令 $$u$$ 为内层函数。常用的两个结论：

$$
\int\frac{f'(x)}{f(x)}\,\mathrm dx=\ln\lvert f(x)\rvert+C,\qquad
\int\frac{f'(x)}{\sqrt{f(x)}}\,\mathrm dx=2\sqrt{f(x)}+C .
$$

例如 $$\int x/\sqrt{x^2+1}\,\mathrm dx=\sqrt{x^2+1}+C$$；$$\int e^x/(9+e^{2x})\,\mathrm dx$$ 令 $$u=e^x$$ 得 $$\tfrac13\arctan(e^x/3)+C$$。

**配方后换元。** $$\int_1^2\dfrac{\mathrm dx}{\sqrt{4x-x^2}}=\int_1^2\dfrac{\mathrm dx}{\sqrt{4-(x-2)^2}}=\Bigl[\arcsin\dfrac{x-2}{2}\Bigr]_1^2=\dfrac\pi6$$。

**$$t=\tan(x/2)$$ 代换**把三角有理式化成 $$t$$ 的有理式：$$\sin x=\dfrac{2t}{1+t^2}$$，$$\cos x=\dfrac{1-t^2}{1+t^2}$$，$$\mathrm dx=\dfrac{2\,\mathrm dt}{1+t^2}$$。例如

$$
\int\frac{\mathrm dx}{5+4\cos x}=\int\frac{2\,\mathrm dt}{9+t^2}=\frac23\arctan\frac{\tan(x/2)}{3}+C .
$$

### 三角函数的积分
{: #trig-integrals }

- $$\int\sin^mx\cos^nx\,\mathrm dx$$：若有一个指数为奇数，从中分出一个因子配成 $$\mathrm d(\sin x)$$ 或 $$\mathrm d(\cos x)$$，其余用 $$\sin^2+\cos^2=1$$ 换掉。例如 $$\int\cos^4x\sin^3x\,\mathrm dx$$ 令 $$u=\cos x$$：$$-\int u^4(1-u^2)\,\mathrm du=-\tfrac{\cos^5x}5+\tfrac{\cos^7x}7+C$$。两个指数都为偶数时，用 $$\cos^2x=\tfrac12(1+\cos2x)$$ 降次。
- 不同频率的乘积先积化和差：$$\cos4x\sin3x=\tfrac12(\sin7x-\sin x)$$，积分为 $$-\tfrac1{14}\cos7x+\tfrac12\cos x+C$$。
- $$\int\tan^2x\,\mathrm dx=\int(\sec^2x-1)\,\mathrm dx=\tan x-x+C$$。

### 部分分式与分部积分
{: #partial-fractions-by-parts }

有理函数先拆成部分分式（方法见[代数基础]({% link _posts/notes/mathematics/algebra-calculus-transforms/2026-12-02-celen036-foundation-algebra.md %}#polynomials)），再逐项积分。**例。** $$\dfrac{9}{(2x-1)(x+4)}=\dfrac{2}{2x-1}-\dfrac{1}{x+4}$$，

$$
\int\frac{9\,\mathrm dx}{(2x-1)(x+4)}=\ln\Bigl\lvert\frac{2x-1}{x+4}\Bigr\rvert+C,\qquad
\int_1^2=\ln\frac36-\ln\frac15=\ln\frac52 .
$$

**分部积分** $$\int u\,\mathrm dv=uv-\int v\,\mathrm du$$。选 $$u$$ 的顺序可按“反三角、对数、幂函数、三角、指数”（求导后变简单的放前面）。

$$
\int_0^{\pi/2}x\sin x\,\mathrm dx=\bigl[-x\cos x\bigr]_0^{\pi/2}+\int_0^{\pi/2}\cos x\,\mathrm dx=0+1=1 .
$$

一个常用结论：$$\int e^x[f(x)+f'(x)]\,\mathrm dx=e^xf(x)+C$$，因为右边求导正好是被积函数。

## 定积分与应用
{: #definite-integrals }

定积分是黎曼和的极限，$$\int_a^bf(x)\,\mathrm dx=F(b)-F(a)$$，其中 $$F'=f$$。区间可拆分：$$\int_a^b=\int_a^c+\int_c^b$$，分段函数就按分段点拆开计算。例如 $$f=x$$（$$0\le x\le1$$）、$$f=x^2$$（$$1\le x\le2$$）时 $$\int_0^2f=\tfrac12+\tfrac73=\tfrac{17}6$$。

**面积**：曲线 $$y=f(x)$$ 与 $$x$$ 轴在 $$[a,b]$$ 间的面积为 $$\int_a^b\lvert f(x)\rvert\,\mathrm dx$$。函数在区间内变号时，要在零点处分段，否则正负面积相互抵消。例如 $$y=\cos x$$ 在 $$[0,\pi]$$ 上的积分为 0，但面积为 2。

**旋转体体积**：$$y=f(x)$$ 在 $$[a,b]$$ 上绕 $$x$$ 轴旋转一周，

$$
V=\pi\int_a^b y^2\,\mathrm dx .
$$

例如 $$y=e^x$$、$$0\le x\le\ln3$$：$$V=\pi\int_0^{\ln3}e^{2x}\,\mathrm dx=\tfrac\pi2(9-1)=4\pi$$。

**数值积分**：无法求原函数时，用梯形法或辛普森法（偶数个子区间）近似。公式、误差和自适应方法见 [EEEE2058 数值积分]({% link _posts/notes/mathematics/linear-algebra-odes-numerical-methods/2026-12-02-eeee2058-numerical-integration.md %})。

## 一阶微分方程
{: #odes }

含未知函数导数的方程称为微分方程。最高阶导数的阶数是方程的**阶**；通解含任意常数，用初始条件确定后得到特解。

**可分离变量**：$$\dfrac{\mathrm dy}{\mathrm dx}=g(x)h(y)$$ 化为 $$\int\dfrac{\mathrm dy}{h(y)}=\int g(x)\,\mathrm dx$$。

- $$y'=xe^y$$：$$\int e^{-y}\,\mathrm dy=\int x\,\mathrm dx$$，$$-e^{-y}=\tfrac12x^2+C$$。
- $$y'=2+\sin3x$$，$$y(\pi/2)=0$$：$$y=2x-\tfrac13\cos3x+C$$，代入得 $$\pi+C=0$$，$$y=2x-\tfrac13\cos3x-\pi$$。

**验证解**：把候选解代回方程。例如 $$y=A\sin kx+B\cos kx$$ 满足 $$y''=-k^2y$$，所以是 $$y''+k^2y=0$$ 的解，这正是简谐振动和 LC 振荡的方程。

**指数增长与衰减**：变化率与当前量成正比，$$\mathrm dP/\mathrm dt=kP$$，解为 $$P=P_0e^{kt}$$。$$k>0$$ 为增长（人口、复利），$$k<0$$ 为衰减（放射性、RC 放电）。

- 人口 10 年翻倍：$$e^{10k}=2$$，$$k=\ln2/10$$；30 年后为 $$e^{30k}P_0=8P_0$$。
- **牛顿冷却定律** $$\mathrm dT/\mathrm dt=-k(T-T_{\mathrm s})$$，令 $$\theta=T-T_{\mathrm s}$$ 即化为指数衰减，$$T=T_{\mathrm s}+(T_0-T_{\mathrm s})e^{-kt}$$。

二阶常系数方程和偏微分方程见 [EEEE2058 常微分与偏微分方程]({% link _posts/notes/mathematics/linear-algebra-odes-numerical-methods/2026-12-02-eeee2058-differential-equations.md %})。
