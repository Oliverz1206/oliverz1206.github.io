---
title: Foundation Algebra | 函数、三角与代数基础
date: 2026-12-02 00:02:00 +0800
note_order: 1
slug: foundation-algebra
categories: [Notes, "Mathematics", "Algebra, Calculus & Transforms"]
tags: [notes, celen036, foundation-mathematics, algebra, trigonometry, complex-numbers, series]
description: 整理函数与反函数、二次与指数对数、三角恒等式与 R cos 形式、多项式与部分分式、二分法与不动点迭代、二项式定理、矩阵、复数和数列级数，并附手算例题。
math: true
---

这篇笔记整理自我在 UNNC 预科一年级（秋季）修读的 **CELEN036 Foundation Algebra for Physical Sciences & Engineering** 课程。它是后续工程数学的地基：函数和图像变换、三角恒等式、复数与矩阵、部分分式与级数，在[工程数学 EEEE1037]({% link _posts/notes/mathematics/algebra-calculus-transforms/2026-12-01-signals-and-systems.md %}) 和[微积分基础]({% link _posts/notes/mathematics/algebra-calculus-transforms/2026-12-02-celen037-foundation-calculus.md %})中会反复用到。

## 函数与图像
{: #functions }

**函数**把定义域中的每个输入对应到**唯一**的输出。一个输入对应多个输出的映射不是函数；多个输入对应同一输出是允许的。所有可能的输出构成**值域**。

| 变换 | 图像的变化 |
| --- | --- |
| $$y=f(x)+a$$ | 向上平移 $$a$$ |
| $$y=f(x+a)$$ | 向左平移 $$a$$（注意方向与符号相反） |
| $$y=af(x)$$ | 沿 $$y$$ 方向拉伸为 $$a$$ 倍 |
| $$y=f(ax)$$ | 沿 $$x$$ 方向压缩为 $$1/a$$ |
| $$y=-f(x)$$、$$y=f(-x)$$ | 关于 $$x$$ 轴、$$y$$ 轴翻转 |

**复合函数** $$(f\circ g)(x)=f(g(x))$$ 先做 $$g$$ 再做 $$f$$，一般 $$f\circ g\ne g\circ f$$。例如 $$f(x)=x^2+3$$、$$g(x)=4x-k$$，要求 $$(f\circ g)(2)=4$$：$$(8-k)^2+3=4$$，所以 $$k=7$$ 或 $$9$$。

**反函数**只对一一对应的函数存在。求法是把 $$y=f(x)$$ 解出 $$x$$，再交换字母；$$f^{-1}$$ 的图像是 $$f$$ 关于直线 $$y=x$$ 的镜像，定义域与值域互换。若函数在整个定义域上不是一一对应（如 $$x^2$$），要先限制定义域。

**不等式**：两边同乘或同除一个负数时，不等号要反向。$$\lvert x-a\rvert<b$$ 等价于 $$a-b<x<a+b$$，表示 $$x$$ 到 $$a$$ 的距离小于 $$b$$。

**标准曲线**：圆 $$(x-a)^2+(y-b)^2=r^2$$；椭圆 $$x^2/a^2+y^2/b^2=1$$；双曲线 $$x^2/a^2-y^2/b^2=1$$，渐近线 $$y=\pm bx/a$$；抛物线 $$y^2=4ax$$。

## 二次、指数与对数
{: #quadratics }

$$ax^2+bx+c=0$$ 的根为 $$x=(-b\pm\sqrt{\Delta})/(2a)$$，判别式 $$\Delta=b^2-4ac$$：大于 0 两个不等实根，等于 0 一个重根，小于 0 一对共轭复根。

**配方**把二次式写成顶点式，直接读出最值和对称轴。例如 $$2x+9-x^2=10-(x-1)^2$$，最大值 10 在 $$x=1$$ 处取得，图像是开口向下、顶点 $$(1,10)$$ 的抛物线。

**指数与对数**互为反函数：$$a^x=y\Leftrightarrow x=\log_ay$$（$$a>0$$，$$a\ne1$$）。

$$
\log_a(xy)=\log_ax+\log_ay,\qquad
\log_a\frac xy=\log_ax-\log_ay,\qquad
\log_ax^n=n\log_ax,\qquad
\log_yx=\frac{\log_ax}{\log_ay}.
$$

对数只对正数有定义，解方程后要检查。**换元**是解指数方程的常用技巧：$$2^{2x}-4\cdot2^x-32=0$$ 令 $$t=2^x>0$$，得 $$t^2-4t-32=0$$，$$t=8$$ 或 $$-4$$；舍去负值，$$x=3$$。

## 三角函数
{: #trigonometry }

弧度与角度互换：$$\pi\ \text{rad}=180^\circ$$。弧长 $$s=r\theta$$ 要求 $$\theta$$ 用弧度。$$\sin$$、$$\cos$$ 周期 $$2\pi$$，$$\tan$$ 周期 $$\pi$$。

**基本恒等式**：$$\sin^2\theta+\cos^2\theta=1$$，两边除以 $$\cos^2\theta$$ 得 $$1+\tan^2\theta=\sec^2\theta$$，除以 $$\sin^2\theta$$ 得 $$1+\cot^2\theta=\csc^2\theta$$。

**和角与倍角**：

$$
\begin{aligned}
\sin(A\pm B)&=\sin A\cos B\pm\cos A\sin B,\\
\cos(A\pm B)&=\cos A\cos B\mp\sin A\sin B,\\
\tan(A\pm B)&=\frac{\tan A\pm\tan B}{1\mp\tan A\tan B},\\
\sin2\theta=2\sin\theta\cos\theta,\quad
\cos2\theta&=\cos^2\theta-\sin^2\theta=2\cos^2\theta-1=1-2\sin^2\theta.
\end{aligned}
$$

把和角公式相加减得到**积化和差**（如 $$2\sin A\cos B=\sin(A+B)+\sin(A-B)$$），令 $$A+B=C$$、$$A-B=D$$ 再反过来得到**和差化积**（如 $$\sin C+\sin D=2\sin\frac{C+D}2\cos\frac{C-D}2$$）。

**例。** $$\sin\theta=4/5$$，$$0<\theta<\pi/2$$，则 $$\cos\theta=3/5$$，$$\cos2\theta=1-2\cdot\tfrac{16}{25}=-\tfrac7{25}$$，$$\tan2\theta=\dfrac{2\cdot\frac43}{1-\frac{16}9}=-\tfrac{24}7$$。$$2\theta$$ 落在第二象限，余弦和正切都为负，与结果一致。

**三角方程**先求出一个主值，再按周期写全部解：$$\sin x=k$$ 的解为 $$x=n\pi+(-1)^n\alpha$$，$$\cos x=k$$ 为 $$x=2n\pi\pm\alpha$$，$$\tan x=k$$ 为 $$x=n\pi+\alpha$$（$$\alpha$$ 为主值）。

**反三角函数**的值域（主值）：$$\arcsin$$ 为 $$[-\pi/2,\pi/2]$$，$$\arccos$$ 为 $$[0,\pi]$$，$$\arctan$$ 为 $$(-\pi/2,\pi/2)$$。

### 合成为单一正弦
{: #r-cos }

$$a\cos x+b\sin x$$ 可以写成 $$R\cos(x-\alpha)$$（或 $$R\cos(x+\alpha)$$、$$R\sin(x\pm\alpha)$$），展开后对比系数：

$$
R=\sqrt{a^2+b^2},\qquad \cos\alpha=\frac aR,\quad \sin\alpha=\frac bR .
$$

**例。** $$\cos x-\sqrt3\sin x=R\cos(x+\theta)=R\cos x\cos\theta-R\sin x\sin\theta$$，对比得 $$R\cos\theta=1$$、$$R\sin\theta=\sqrt3$$，所以 $$R=2$$、$$\theta=\pi/3$$。函数是振幅 2、向左平移 $$\pi/3$$ 的余弦，最大值 2、最小值 $$-2$$。这一形式就是电路中把同频的正弦、余弦分量合成为一个相量（见[复数与相量]({% link _posts/notes/circuits-electronics/circuit-analysis/2026-12-01-network-analysis-and-filters.md %})）。

## 多项式与部分分式
{: #polynomials }

多项式除法 $$p(x)=s(x)q(x)+r(x)$$，余式次数低于除式。**余数定理**：$$p(x)$$ 除以 $$x-c$$ 的余数是 $$p(c)$$。**因式定理**：$$p(c)=0\Leftrightarrow(x-c)$$ 是因式。

**例。** $$p(x)=3x^3-20x^2-9x+14$$。试 $$p(-1)=-3-20+9+14=0$$，所以 $$x+1$$ 是因式。综合除法得 $$3x^2-23x+14=(3x-2)(x-7)$$，于是 $$p(x)=(x+1)(3x-2)(x-7)$$，根为 $$-1,\ 2/3,\ 7$$。整系数多项式的有理根只可能是“常数项的因数 / 首项系数的因数”，按这个范围试根最快。

**例。** $$2x^3-kx^2+6$$ 除以 $$x-2$$ 余 2：$$16-4k+6=2$$，$$k=5$$。

**部分分式**把真分式（分子次数低于分母）拆成简单分式之和；若是假分式，先做多项式除法。

| 分母中的因子 | 对应的部分分式 |
| --- | --- |
| 不重复的一次因子 $$(ax+b)$$ | $$\dfrac{A}{ax+b}$$ |
| 重复的一次因子 $$(ax+b)^2$$ | $$\dfrac{A}{ax+b}+\dfrac{B}{(ax+b)^2}$$ |
| 不可约的二次因子 $$(ax^2+bx+c)$$ | $$\dfrac{Ax+B}{ax^2+bx+c}$$ |

**例。** $$\dfrac{7}{(3x-4)(4x-3)}=\dfrac{A}{3x-4}+\dfrac{B}{4x-3}$$，$$7=A(4x-3)+B(3x-4)$$。代 $$x=4/3$$ 得 $$A=3$$，代 $$x=3/4$$ 得 $$B=-4$$。部分分式是后面积分和拉普拉斯反变换的基本工具。

## 方程的数值解法
{: #numerical-methods }

**介值定理**：若 $$f$$ 在 $$[a,b]$$ 上连续且 $$f(a)$$、$$f(b)$$ 异号，则 $$(a,b)$$ 内至少有一个根。这是二分法的依据。

**二分法**：取中点 $$c=(a+b)/2$$，保留端点异号的那一半，重复。每步误差上界减半，只要初始区间有变号就一定收敛，但速度慢；它也找不到不引起变号的根（如偶数重根 $$x^2=0$$）。

**例。** $$f(x)=x^3-4x+1$$，$$f(0)=1$$、$$f(1)=-2$$。$$x_0=0.5$$：$$f=-0.875$$，根在 $$(0,0.5)$$；$$x_1=0.25$$：$$f=0.0156$$，根在 $$(0.25,0.5)$$；$$x_2=0.375$$：$$f=-0.447$$，根在 $$(0.25,0.375)$$。

**不动点迭代**：把 $$f(x)=0$$ 改写成 $$x=g(x)$$，从 $$x_0$$ 出发反复计算 $$x_{n+1}=g(x_n)$$。在根附近若 $$\lvert g'(x)\rvert<1$$ 则收敛，越小越快；$$g'$$ 为负时迭代值在根的两侧来回摆动。同一个方程可以有多种改写，有的收敛、有的发散，有的收敛到另一个根。

**例。** $$x^2+2\cos x-4x=0$$ 两边除以 $$x$$ 得 $$x=4-2\cos x/x$$。$$f(4)<0<f(5)$$，根在 $$(4,5)$$。从 $$x_0=4.5$$ 出发：$$x_1=4.0937$$、$$x_2=4.2834$$、$$x_3=4.1942$$……，在根 $$x^*\approx4.2225$$ 两侧摆动收敛，因为 $$g'(x^*)\approx-0.47$$。

求导之后还可以用收敛更快的牛顿迭代，见[微积分基础]({% link _posts/notes/mathematics/algebra-calculus-transforms/2026-12-02-celen037-foundation-calculus.md %}#newton-raphson)。

## 二项式定理
{: #binomial }

正整数 $$n$$：

$$
(a+b)^n=\sum_{r=0}^{n}\binom nr a^{n-r}b^r,\qquad \binom nr=\frac{n!}{r!(n-r)!}.
$$

系数就是杨辉（帕斯卡）三角形的第 $$n$$ 行。求某一项的系数时，写出通项 $$\binom nr a^{n-r}b^r$$，令 $$x$$ 的总次数等于目标次数解出 $$r$$。

任意实数 $$n$$ 且 $$\lvert x\rvert<1$$ 时，

$$
(1+x)^n=1+nx+\frac{n(n-1)}{2!}x^2+\frac{n(n-1)(n-2)}{3!}x^3+\cdots .
$$

**例。** $$(1+2x)^{-1/4}=1-\tfrac12x+\tfrac58x^2-\tfrac{15}{16}x^3+\cdots$$，要求 $$\lvert x\rvert<\tfrac12$$。

**误差估计。** 球体积 $$V=\tfrac43\pi r^3$$，半径测量偏大 2%：$$(1.02)^3\approx1+3(0.02)+3(0.02)^2=1.0612$$，体积误差约 6.1%，一阶近似为 $$3\times2\%=6\%$$。相对误差在幂运算中按指数放大。

## 矩阵
{: #matrices }

$$m\times n$$ 矩阵有 $$m$$ 行 $$n$$ 列。加法要求同型；乘法 $$AB$$ 要求 $$A$$ 的列数等于 $$B$$ 的行数，且一般 $$AB\ne BA$$。$$(AB)^T=B^TA^T$$。

二阶逆矩阵：

$$
A=\begin{bmatrix}a&b\\c&d\end{bmatrix},\qquad
A^{-1}=\frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix},\qquad ad-bc\ne0 .
$$

方程组 $$AX=B$$ 两边左乘 $$A^{-1}$$ 得 $$X=A^{-1}B$$（乘的次序不能换）。**例。** $$3x-4y=5$$、$$4x-3y=9$$：$$\det A=-9+16=7$$，$$A^{-1}=\tfrac17\bigl[\begin{smallmatrix}-3&4\\-4&3\end{smallmatrix}\bigr]$$，$$X=\tfrac17(21,7)^T=(3,1)^T$$。三阶行列式、伴随矩阵求逆和高斯消元见[矩阵与线性方程组]({% link _posts/notes/mathematics/linear-algebra-odes-numerical-methods/2026-12-02-eeee1037-matrices-and-odes.md %})。

## 复数
{: #complex-numbers }

$$i^2=-1$$，$$i$$ 的幂以 4 为周期：$$i,-1,-i,1$$。$$z=a+ib$$ 的共轭为 $$\bar z=a-ib$$，$$z\bar z=a^2+b^2=\lvert z\rvert^2$$。除法时分子分母同乘分母的共轭。

**极坐标形式** $$z=r(\cos\theta+i\sin\theta)$$，$$r=\lvert z\rvert$$，主辐角 $$-\pi<\theta\le\pi$$ 要按 $$(a,b)$$ 所在象限确定，不能只看 $$\arctan(b/a)$$。乘法模相乘、辐角相加；除法模相除、辐角相减。由此 $$\lvert z_1z_2\rvert=\lvert z_1\rvert\lvert z_2\rvert$$，可以不展开直接求模。

**例。**

- $$z=24-7i$$：$$r=25$$，点在第四象限，$$\theta=-\arctan(7/24)\approx-0.284$$ rad。
- $$(1+i)^6+(1-i)^6$$：$$(1+i)^2=2i$$，$$(2i)^3=-8i$$；$$(1-i)^2=-2i$$，$$(-2i)^3=8i$$；和为 0。
- $$3z^3-5z^2+4z=0$$：$$z=0$$ 或 $$z=(5\pm i\sqrt{23})/6$$。实系数方程的复根成对共轭出现。
- $$z_1=4-3i$$、$$z_2=12-5i$$、$$z_3=1+2i$$：$$\lvert z_1z_2\rvert/(z_3\bar z_3)=5\cdot13/5=13$$。

## 数列与级数
{: #sequences-series }

| | 第 $$n$$ 项 | 前 $$n$$ 项和 |
| --- | --- | --- |
| 等差（A.P.） | $$a_n=a+(n-1)d$$ | $$S_n=\tfrac n2[2a+(n-1)d]$$ |
| 等比（G.P.） | $$a_n=ar^{n-1}$$ | $$S_n=\dfrac{a(1-r^n)}{1-r}$$（$$r\ne1$$） |

$$\lvert r\rvert<1$$ 时无穷等比级数收敛于 $$S_\infty=a/(1-r)$$。此外还有调和数列（各项倒数成等差）和斐波那契数列（每项为前两项之和）。

**例。**

- 等差数列第 4 项为 12、第 100 项为 492：$$96d=480$$，$$d=5$$，$$a=-3$$，$$a_n=5n-8$$，$$S_{20}=10(-6+95)=890$$。
- 等比数列首项 4、第 4 项 500：$$r^3=125$$，$$r=5$$，$$S_6=4(5^6-1)/4=15\,624$$。
- $$\tfrac13+\tfrac1{15}+\tfrac1{75}+\cdots$$：$$r=\tfrac15$$，和为 $$\tfrac13/\tfrac45=\tfrac5{12}$$。

**裂项相消（method of differences）**：若通项能写成 $$f(n)-f(n+1)$$，求和时中间项全部抵消。$$\dfrac1{n(n+1)}=\dfrac1n-\dfrac1{n+1}$$，所以

$$
\sum_{k=1}^{n}\frac1{k(k+1)}=1-\frac1{n+1}=\frac{n}{n+1}\ \xrightarrow{n\to\infty}\ 1 .
$$

**幂级数**是 $$\sum a_nx^n$$ 形式的无穷级数，例如 $$\dfrac1{1-x}=1+x+x^2+\cdots$$（$$\lvert x\rvert<1$$）。函数的幂级数展开（麦克劳林级数）见[微积分基础]({% link _posts/notes/mathematics/algebra-calculus-transforms/2026-12-02-celen037-foundation-calculus.md %}#maclaurin)。
