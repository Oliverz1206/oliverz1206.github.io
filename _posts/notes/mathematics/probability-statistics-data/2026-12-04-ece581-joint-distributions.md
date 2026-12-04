---
title: "Joint Laws and Transformations | 联合分布、条件化与变量变换"
date: 2026-12-04 00:00:00 +0800
note_order: 41
slug: joint-laws-and-transformations
categories: [Notes, "Mathematics", "Probability, Statistics & Data"]
tags: [notes, ece581, joint-distributions, change-of-variables]
description: 联合 PMF、PDF、CDF 与边缘分布；期望、协方差与相关系数；二元高斯的向量形式与等密度椭圆；独立与和的卷积；以事件或随机变量为条件的分布与期望、全期望与全方差；CDF 法、雅可比变换、最值与比值的分布。
math: true
---

单个随机变量的分布不能回答“两个读数谁大”“已知一个读数另一个怎样”这类问题，需要联合分布。这篇笔记讨论多个随机变量的联合描述，以及随机变量经过函数后的分布。

## 联合分布与边缘分布

| 对象 | 定义 | 性质 |
| --- | --- | --- |
| 联合 PMF | $$P_{X,Y}(x,y)=P(X=x,Y=y)$$ | 非负、总和为 1；$$P((X,Y)\in B)=\sum_{(x,y)\in B}P_{X,Y}$$ |
| 联合 PDF | $$P((X,Y)\in B)=\iint_Bf_{X,Y}\,dx\,dy$$ | $$f_{X,Y}=\partial^2F_{X,Y}/\partial x\partial y$$ |
| 联合 CDF | $$F_{X,Y}(x,y)=P(X\le x,Y\le y)$$ | 对每个变量不减；$$F(x,\infty)=F_X(x)$$ |
| 边缘分布 | $$P_X(x)=\sum_yP_{X,Y}(x,y)$$，$$f_X(x)=\int f_{X,Y}(x,y)dy$$ | 由联合可得边缘，反之不行 |

矩形概率用 CDF 容斥：

$$
P(x_1<X\le x_2,\ y_1<Y\le y_2)=F(x_2,y_2)-F(x_1,y_2)-F(x_2,y_1)+F(x_1,y_1).
$$

**先画支撑集再定积分限。** 例：在三角形 $$0<x<y<1$$ 上 $$f_{X,Y}=2$$。固定 $$x$$ 时 $$y$$ 从 $$x$$ 到 1，固定 $$y$$ 时 $$x$$ 从 0 到 $$y$$，故 $$f_X(x)=2(1-x)$$、$$f_Y(y)=2y$$。边缘的支撑都是 $$(0,1)$$，但联合支撑不是正方形，两者不独立。

## 期望、协方差与相关系数

$$E[g(X,Y)]=\iint g\,f_{X,Y}$$；期望对任意随机变量都线性，$$E[X+Y]=E[X]+E[Y]$$，不需要独立。

$$
\mathrm{Var}[X+Y]=\mathrm{Var}[X]+\mathrm{Var}[Y]+2\,\mathrm{Cov}[X,Y],\qquad
\mathrm{Cov}[X,Y]=E[XY]-E[X]E[Y].
$$

$$r_{X,Y}=E[XY]$$ 称为相关（correlation）；$$\mathrm{Cov}=0$$ 称为不相关；$$E[XY]=0$$ 称为正交。协方差的性质：$$\mathrm{Cov}[X,X]=\mathrm{Var}[X]$$，$$\mathrm{Cov}[aX+b,cY+d]=ac\,\mathrm{Cov}[X,Y]$$，对每个参数线性。

**相关系数** $$\rho_{X,Y}=\mathrm{Cov}[X,Y]/(\sigma_X\sigma_Y)$$ 满足 $$-1\le\rho\le1$$（柯西–施瓦茨不等式）；$$\lvert\rho\rvert=1$$ 当且仅当 $$Y=aX+b$$ 几乎必然成立，$$\rho$$ 的符号与 $$a$$ 相同。$$\rho$$ 只度量**线性**关系的强弱：

- $$X$$ 关于零对称时，$$X$$ 与 $$X^2$$ 不相关，却完全相依。
- 例：$$X\sim\mathcal N(\mu,\sigma^2)$$，$$Y=e^{-X}+b$$。用 MGF 可得 $$\rho_{X,Y}=-\sigma/\sqrt{e^{\sigma^2}-1}$$。$$\sigma=1$$ 时约为 $$-0.763$$；$$\sigma=0.1$$ 时约为 $$-0.9975$$，因为 $$\sigma$$ 小时 $$e^{-X}\approx e^{-\mu}(1-\sigma Z)$$，非线性关系在小范围内近似线性。

## 二元高斯

记 $$\mathbf W=[X,Y]^\mathsf T$$，均值 $$\boldsymbol\mu_W$$，协方差 $$C_W=\begin{bmatrix}\sigma_X^2&\rho\sigma_X\sigma_Y\\\rho\sigma_X\sigma_Y&\sigma_Y^2\end{bmatrix}$$，$$\lvert\rho\rvert<1$$ 时

$$
f_{\mathbf W}(\mathbf w)=\frac{1}{2\pi\sqrt{\det C_W}}\exp\!\left[-\tfrac12(\mathbf w-\boldsymbol\mu_W)^\mathsf TC_W^{-1}(\mathbf w-\boldsymbol\mu_W)\right],\qquad
\phi_{\mathbf W}(\mathbf s)=\exp\!\left(\mathbf s^\mathsf T\boldsymbol\mu_W+\tfrac12\mathbf s^\mathsf TC_W\mathbf s\right).
$$

- 边缘分布是一维高斯；条件分布 $$Y\mid X=x\sim\mathcal N\!\big(\mu_Y+\rho\frac{\sigma_Y}{\sigma_X}(x-\mu_X),\ \sigma_Y^2(1-\rho^2)\big)$$。
- **等密度线是椭圆**：设 $$C_W=Q\Lambda Q^\mathsf T$$，在 $$\mathbf z=\Lambda^{-1/2}Q^\mathsf T(\mathbf w-\boldsymbol\mu_W)$$ 坐标下二次型变成 $$\lVert\mathbf z\rVert^2$$，等值线是圆；回到原坐标，椭圆主轴沿特征向量方向，半轴长与 $$\sqrt{\lambda_i}$$ 成正比。$$\rho>0$$ 时椭圆沿正斜率方向拉长，$$\rho<0$$ 时沿负斜率。
- 二元高斯中不相关等价于独立（$$\rho=0$$ 时密度分解为两个边缘之积）。这一结论要求**联合**高斯；两个边缘各自是高斯并不够。

## 独立与和的分布

$$X$$、$$Y$$ 独立当且仅当 $$P_{X,Y}=P_XP_Y$$（或 $$f_{X,Y}=f_Xf_Y$$）对所有点成立。支撑集不是矩形时一定不独立。独立推出 $$E[g(X)h(Y)]=E[g(X)]E[h(Y)]$$，从而不相关；反之不成立。

$$W=X+Y$$ 的 PDF 一般为 $$f_W(w)=\int f_{X,Y}(x,w-x)dx$$；独立时化为卷积 $$f_W=f_X*f_Y$$，MGF 相乘 $$\phi_W=\phi_X\phi_Y$$。例：两个独立的 $$(0,1)$$ 均匀之和，积分区间为 $$\max(0,w-1)<x<\min(1,w)$$，得到三角形密度：$$0<w<1$$ 时为 $$w$$，$$1\le w<2$$ 时为 $$2-w$$。

## 条件分布与条件期望

**以事件为条件**：$$P(B)>0$$ 时，$$f_{X\mid B}(x)=f_X(x)/P(B)$$（$$x\in B$$），其余为 0。

- 例：$$f_X=2e^{-2x}$$，$$B=\{X>1\}$$，$$f_{X\mid B}=2e^{-2(x-1)}$$（$$x>1$$），$$E[X\mid B]=1.5$$，正是指数分布的无记忆性。
- 例：$$Y\sim$$ 指数$$(0.2)$$，$$A=\{Y<2\}$$，$$P(A)=1-e^{-0.4}\approx0.330$$。$$P(Y<1)\approx0.181$$，而 $$P(Y<1\mid A)\approx0.550$$；$$E[Y\mid A]\approx0.934$$，远小于无条件均值 5。

**以随机变量为条件**：$$f_{Y\mid X}(y\mid x)=f_{X,Y}(x,y)/f_X(x)$$（$$f_X(x)>0$$），即把联合密度在 $$X=x$$ 处的切片重新归一。连续变量 $$P(X=x)=0$$，但条件密度仍由这个比值定义。三角形例中 $$f_{X\mid Y}(x\mid y)=1/y$$（$$0<x<y$$），给定 $$Y=y$$ 时 $$X$$ 在 $$(0,y)$$ 上均匀。

**条件期望与全期望**：$$E[X\mid Y=y]=\int xf_{X\mid Y}(x\mid y)dx$$ 是 $$y$$ 的函数；把 $$y$$ 换成 $$Y$$，$$E[X\mid Y]$$ 是随机变量，并且

$$
E[X]=E\big[E[X\mid Y]\big],\qquad
\mathrm{Var}[X]=E\big[\mathrm{Var}(X\mid Y)\big]+\mathrm{Var}\big(E[X\mid Y]\big).
$$

三角形例中 $$E[X\mid Y]=Y/2$$、$$\mathrm{Var}(X\mid Y)=Y^2/12$$。由 $$E[Y]=2/3$$、$$E[Y^2]=1/2$$ 得 $$E[X]=1/3$$，$$\mathrm{Var}[X]=1/24+1/72=1/18$$，与直接由 $$f_X$$ 计算一致。第一项是“已知 $$Y$$ 后仍然剩下的不确定性”，它是后面 MMSE 估计的最小误差。

**例**：掷两次公平四面骰，$$E_j=\{\min(D_1,D_2)=j\}$$ 的概率依次为 7/16、5/16、3/16、1/16；在 $$E_2$$ 条件下 $$P(D_2=2\mid E_2)=3/5$$（$$E_2$$ 中的 5 个结果有 3 个满足 $$D_2=2$$）。

## 导出随机变量

**CDF 法**（最稳妥）：$$F_W(w)=P(g(X)\le w)$$，在原坐标中划出满足条件的区域积分，再求导。

| 例 | 结果 |
| --- | --- |
| $$X\sim$$ 均匀 $$(-1,1)$$，$$W=X^2$$ | $$F_W(w)=P(-\sqrt w\le X\le\sqrt w)=\sqrt w$$，$$f_W=1/(2\sqrt w)$$，$$0<w<1$$ |
| $$X\sim$$ 均匀 $$(0,10)$$，$$Y=-\ln X$$ | $$f_Y(y)=e^{-y}/10$$，$$y\ge-\ln10$$ |
| $$X,Y$$ 独立 $$(0,1)$$ 均匀，$$W=X/Y$$ | $$f_W=1/2$$（$$0<w\le1$$），$$1/(2w^2)$$（$$w>1$$） |
| $$X_1,X_2,X_3$$ 独立指数 $$(\lambda)$$，$$V=\min$$ | $$P(V>v)=e^{-3\lambda v}$$，$$V\sim$$ 指数 $$(3\lambda)$$ |
| 同上，$$W=\max$$ | $$F_W=(1-e^{-\lambda w})^3$$，$$f_W=3\lambda e^{-\lambda w}(1-e^{-\lambda w})^2$$ |

最值问题的关键是事件改写：$$\{\max_iX_i\le w\}=\bigcap_i\{X_i\le w\}$$，$$\{\min_iX_i>v\}=\bigcap_i\{X_i>v\}$$。

**单调或分段可逆映射**：

$$
f_W(w)=\sum_{x_i:\,g(x_i)=w}\frac{f_X(x_i)}{\lvert g'(x_i)\rvert}.
$$

$$W=X^2$$ 有两个根 $$\pm\sqrt w$$，各贡献 $$\frac{1/2}{2\sqrt w}$$，合起来 $$1/(2\sqrt w)$$；漏掉负根总概率只剩一半。

**雅可比**：$$\mathbf Y=\mathbf g(\mathbf X)$$ 一一对应且可微时，

$$
f_{\mathbf Y}(\mathbf y)=f_{\mathbf X}\big(\mathbf g^{-1}(\mathbf y)\big)\,\big\lvert\det J\big\rvert,\qquad J_{ik}=\frac{\partial x_i}{\partial y_k},
$$

这里用的是**逆映射**的雅可比。线性情形 $$\mathbf Y=A\mathbf X+\mathbf b$$（$$A$$ 可逆）：$$f_{\mathbf Y}(\mathbf y)=f_{\mathbf X}(A^{-1}(\mathbf y-\mathbf b))/\lvert\det A\rvert$$。

**例（极坐标）**：$$(X,Y)\sim\mathcal N(\mathbf0,\sigma^2I_2)$$，$$X=R\cos\Theta$$、$$Y=R\sin\Theta$$，雅可比为 $$r$$：

$$
f_{R,\Theta}(r,\theta)=\frac{r}{2\pi\sigma^2}e^{-r^2/2\sigma^2},\quad r\ge0,\ 0\le\theta<2\pi,
$$

分解为 Rayleigh 分布 $$f_R(r)=\frac r{\sigma^2}e^{-r^2/2\sigma^2}$$ 与 $$[0,2\pi)$$ 上的均匀相位，两者独立。

**例（比值与独立）**：三角形 $$0<x<y<1$$ 上密度为 2，令 $$U=X/Y$$、$$V=Y$$，逆映射 $$x=uv$$、$$y=v$$ 的雅可比为 $$v$$，$$f_{U,V}=2v$$ 在单位正方形上，分解为 $$1\cdot2v$$：$$U$$ 均匀且与 $$V$$ 独立。

## 易错点

- 边缘分布相同的两个联合分布可以完全不同；独立性必须检查联合分布是否等于边缘之积。
- 不相关只排除线性关系；只有联合高斯时，不相关才等价于独立。
- 条件密度的分母是边缘密度在该点的值，不是条件事件的概率（以事件为条件时才除以概率）。
- 变换公式中的雅可比来自逆映射 $$\partial\mathbf x/\partial\mathbf y$$；用正映射时要取倒数。
- 多对一映射要把所有原像的贡献相加；整段被映到一点时要单独记点质量。
- 新变量的支撑集要重新推导，例如 $$-\ln X$$ 的下界是 $$-\ln10$$ 而不是 0。
