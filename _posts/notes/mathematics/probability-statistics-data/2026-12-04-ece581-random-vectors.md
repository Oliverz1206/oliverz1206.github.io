---
title: "Random Vectors and Gaussian Geometry | 随机向量、高斯几何与白化"
date: 2026-12-04 00:00:00 +0800
note_order: 42
slug: random-vectors-and-gaussian-geometry
categories: [Notes, "Mathematics", "Probability, Statistics & Data"]
tags: [notes, ece581, random-vectors, gaussian-distributions]
description: 多维联合分布与独立；均值向量、相关矩阵与协方差矩阵的性质，互协方差与线性变换；多元高斯的密度与 MGF、线性变换下的封闭性、去相关与白化、随机表示、条件分布；零均值高斯的矩定理、卡方分布与置信椭圆。
math: true
---

把一次采样得到的 $$n$$ 个量排成列向量 $$\mathbf X=[X_1,\dots,X_n]^\mathsf T$$，就可以用矩阵语言处理多通道数据：加权和、旋转、白化都是线性变换，它们对均值和协方差的作用有统一公式。默认实值随机变量且二阶矩有限。

## 多维分布与独立

联合 PMF $$P_{\mathbf X}(\mathbf x)$$、PDF $$f_{\mathbf X}(\mathbf x)$$、CDF $$F_{\mathbf X}(\mathbf x)=P(X_1\le x_1,\dots,X_n\le x_n)$$ 的定义与二维相同；对不需要的分量积分（或求和）得到子向量的边缘分布。$$X_1,\dots,X_n$$ 相互独立当且仅当联合分布等于各边缘之积；此时 $$E[\prod_ig_i(X_i)]=\prod_iE[g_i(X_i)]$$。

**例**：$$f_{\mathbf Y}=4$$，$$0\le y_1\le y_2\le1$$ 且 $$0\le y_3\le y_4\le1$$。$$(Y_1,Y_2)$$ 与 $$(Y_3,Y_4)$$ 两组独立，但组内不独立。$$W=\max_iY_i$$ 满足 $$P(W\le w)=P(Y_2\le w)P(Y_4\le w)=w^2\cdot w^2=w^4$$，$$f_W=4w^3$$（$$0\le w\le1$$）。

## 均值向量、相关矩阵与协方差矩阵

$$
\boldsymbol\mu_X=E[\mathbf X],\qquad R_X=E[\mathbf X\mathbf X^\mathsf T],\qquad
C_X=E[(\mathbf X-\boldsymbol\mu_X)(\mathbf X-\boldsymbol\mu_X)^\mathsf T]=R_X-\boldsymbol\mu_X\boldsymbol\mu_X^\mathsf T .
$$

$$[C_X]_{ii}=\mathrm{Var}[X_i]$$，$$[C_X]_{ik}=\mathrm{Cov}[X_i,X_k]$$。$$R_X$$ 与 $$C_X$$ 都满足：

1. 对称；
2. 半正定：$$\mathbf a^\mathsf TC_X\mathbf a=\mathrm{Var}[\mathbf a^\mathsf T\mathbf X]\ge0$$；
3. 特征值为非负实数；
4. 特征向量可取为标准正交，$$C_X=Q\Lambda Q^\mathsf T$$。

特征值为 0 说明某个方向上的中心化投影几乎处处为 0，向量落在低维仿射子空间中。

**互相关与互协方差**：$$R_{XY}=E[\mathbf X\mathbf Y^\mathsf T]$$，$$C_{XY}=R_{XY}-\boldsymbol\mu_X\boldsymbol\mu_Y^\mathsf T$$，$$C_{YX}=C_{XY}^\mathsf T$$。

**线性变换**：$$\mathbf Y=A\mathbf X+\mathbf b$$ 时

$$
\boldsymbol\mu_Y=A\boldsymbol\mu_X+\mathbf b,\qquad C_Y=AC_XA^\mathsf T,\qquad C_{XY}=C_XA^\mathsf T .
$$

更一般地 $$\mathbf Z=A\mathbf X+B\mathbf Y+\mathbf c$$ 的协方差为 $$AC_XA^\mathsf T+BC_YB^\mathsf T+AC_{XY}B^\mathsf T+BC_{YX}A^\mathsf T$$。

**例**：$$\mathrm{Var}[X_1]=4$$、$$\mathrm{Var}[X_2]=9$$、$$\mathrm{Cov}=3$$，$$Y_1=X_1-2X_2$$、$$Y_2=3X_1+4X_2$$。$$A=\begin{bmatrix}1&-2\\3&4\end{bmatrix}$$，

$$
C_Y=AC_XA^\mathsf T=\begin{bmatrix}28&-66\\-66&252\end{bmatrix}.
$$

**例（相关噪声的平均）**：两通道方差都是 2、协方差 1，则和的方差 $$2+2+2=6$$，差的方差 $$2+2-2=2$$，平均值的方差 $$6/4=1.5$$；若误当作独立会估成 1。

**随机向量对的全期望**：$$E[g(\mathbf X,\mathbf Y)]=E_{\mathbf X}\big[E_{\mathbf Y\mid\mathbf X}[g\mid\mathbf X]\big]$$，多元 MGF 为 $$\phi_{\mathbf X}(\mathbf s)=E[e^{\mathbf s^\mathsf T\mathbf X}]$$。

## 多元高斯

$$\mathbf X\sim\mathcal N(\boldsymbol\mu,C)$$，$$C$$ 正定时

$$
f_{\mathbf X}(\mathbf x)=\frac{1}{(2\pi)^{n/2}(\det C)^{1/2}}\exp\!\left[-\tfrac12(\mathbf x-\boldsymbol\mu)^\mathsf TC^{-1}(\mathbf x-\boldsymbol\mu)\right],\qquad
\phi_{\mathbf X}(\mathbf s)=\exp\!\left(\mathbf s^\mathsf T\boldsymbol\mu+\tfrac12\mathbf s^\mathsf TC\mathbf s\right).
$$

等价定义：每个线性组合 $$\mathbf a^\mathsf T\mathbf X$$ 都是（可能退化的）一维高斯。只检查各分量的直方图像钟形不够。

| 性质 | 内容 |
| --- | --- |
| 线性变换下封闭 | $$A\mathbf X+\mathbf b\sim\mathcal N(A\boldsymbol\mu+\mathbf b,\ ACA^\mathsf T)$$；子向量、线性组合仍为高斯 |
| 不相关即独立 | 联合高斯向量中，协方差为零的分量（或子向量）相互独立 |
| 去相关 | $$C=Q\Lambda Q^\mathsf T$$，$$\mathbf Y=Q^\mathsf T(\mathbf X-\boldsymbol\mu)\sim\mathcal N(\mathbf0,\Lambda)$$，各分量独立，方差为 $$\lambda_i$$ |
| 白化 | $$\mathbf Z=C^{-1/2}(\mathbf X-\boldsymbol\mu)\sim\mathcal N(\mathbf0,I)$$；也可用 $$\Lambda^{-1/2}Q^\mathsf T$$ |
| 随机表示 | $$\mathbf X\overset d=\boldsymbol\mu+C^{1/2}\mathbf Z$$，$$\mathbf Z\sim\mathcal N(\mathbf0,I)$$；仿真时先产生独立标准正态再变换 |

白化矩阵不唯一：任何满足 $$TCT^\mathsf T=I$$ 的 $$T$$ 都行（对称平方根、$$\Lambda^{-1/2}Q^\mathsf T$$、Cholesky 因子的逆等），它们相差一个正交旋转。

**例**：$$\boldsymbol\mu=(5,3)^\mathsf T$$，$$C=\begin{bmatrix}34&12\\12&41\end{bmatrix}$$。

- 迹 75、行列式 1250，特征值 50 与 25，均为正，确为合法协方差；
- 特征向量 $$(3,4)/5$$（对应 50）与 $$(4,-3)/5$$（对应 25），等密度椭圆的长轴沿 $$(3,4)$$ 方向，长短半轴之比 $$\sqrt2$$；
- $$X\sim\mathcal N(5,34)$$；$$G=2X+Y$$ 的均值 13、方差 $$4\cdot34+41+2\cdot2\cdot12=225$$，即 $$G\sim\mathcal N(13,15^2)$$；
- 去相关的正交变换 $$T=Q^\mathsf T$$ 使 $$Z_1\sim\mathcal N(0,50)$$、$$Z_2\sim\mathcal N(0,25)$$ 独立；再乘 $$\mathrm{diag}(1/\sqrt{50},1/5)$$ 得到标准正态；
- 相关系数 $$\rho=12/\sqrt{34\cdot41}\approx0.32$$。

**条件分布**：把 $$\mathbf X$$ 分块为 $$(\mathbf X_1,\mathbf X_2)$$，均值 $$(\mathbf m_1,\mathbf m_2)$$，协方差 $$\begin{bmatrix}R_{11}&R_{12}\\R_{21}&R_{22}\end{bmatrix}$$。令 $$\mathbf Y_1=\mathbf X_1-R_{12}R_{22}^{-1}\mathbf X_2$$，则 $$\mathbf Y_1$$ 与 $$\mathbf X_2$$ 的互协方差为零，因而独立，于是

$$
\mathbf X_1\mid\mathbf X_2\sim\mathcal N\!\left(\mathbf m_1+R_{12}R_{22}^{-1}(\mathbf X_2-\mathbf m_2),\ R_{11}-R_{12}R_{22}^{-1}R_{21}\right).
$$

条件均值是 $$\mathbf X_2$$ 的仿射函数，条件协方差（Schur 补）与观测值无关。估计篇中这正是联合高斯时 MMSE 与 LMMSE 相同的原因。

例：两通道方差为 2、协方差 1 的零均值高斯，$$X_1\mid X_2=x\sim\mathcal N(x/2,\,3/2)$$；观测 $$X_2$$ 后 $$X_1$$ 的方差从 2 降到 1.5。

## 高斯的矩与二次型

**零均值高斯的矩定理**（Isserlis）：奇数阶乘积矩为 0；偶数阶为所有两两配对乘积之和。四阶时

$$
E[X_1X_2X_3X_4]=C_{12}C_{34}+C_{13}C_{24}+C_{14}C_{23}.
$$

令四个变量相同得 $$E[X^4]=3\sigma^4$$。

**卡方分布**：$$\mathbf Z\sim\mathcal N(\mathbf0,I_n)$$，$$\rho=\lVert\mathbf Z\rVert^2=\sum Z_i^2$$ 服从自由度 $$n$$ 的中心卡方分布，

$$
f_\rho(r)=\frac{1}{2^{n/2}\Gamma(n/2)}r^{n/2-1}e^{-r/2},\ r\ge0,\qquad E[\rho]=n,\quad \mathrm{Var}[\rho]=2n.
$$

可借助球对称函数的积分定理 $$\int_{\mathbb R^n}q(\mathbf a^\mathsf T\mathbf a)d\mathbf a=\frac{\pi^{n/2}}{\Gamma(n/2)}\int_0^\infty r^{n/2-1}q(r)dr$$ 推出这一密度。

**置信椭圆（椭球）**：马氏距离平方 $$D^2=(\mathbf X-\boldsymbol\mu)^\mathsf TC^{-1}(\mathbf X-\boldsymbol\mu)=\lVert\mathbf Z\rVert^2\sim\chi^2_n$$，所以 $$P(D^2\le\zeta)$$ 是卡方 CDF。二维时有闭式 $$P(D^2\le\zeta)=1-e^{-\zeta/2}$$：

- 95% 椭圆对应 $$\zeta=-2\ln0.05\approx5.991$$；
- $$D\le1$$ 的椭圆只包含 $$1-e^{-1/2}\approx39.3\%$$ 的概率，不是一维的 68.3%。

例：$$C=\begin{bmatrix}2&1\\1&2\end{bmatrix}$$ 的特征值为 3（方向 $$(1,1)/\sqrt2$$）和 1（方向 $$(1,-1)/\sqrt2$$），95% 椭圆的半轴长为 $$\sqrt{5.991\cdot3}\approx4.24$$ 与 $$\sqrt{5.991}\approx2.45$$。

一般地，二维等密度线 $$f=A$$ 对应 $$\zeta=-2\ln\big(\lvert2\pi C\rvert^{1/2}A\big)$$，所包含的概率为 $$1-e^{-\zeta/2}$$。

## 易错点

- $$R_X$$ 不减均值，$$C_X$$ 减均值；零均值时两者相同。
- 线性变换的协方差是 $$ACA^\mathsf T$$，不是 $$A^2C$$ 或 $$AC$$。
- 各分量都是高斯不等于联合高斯；“不相关即独立”只对联合高斯成立。
- $$C$$ 奇异时没有全维密度，但向量仍可以是高斯，白化只能在正特征值张成的子空间中进行。
- 二维、三维的置信区域要用卡方分布查门限，不能套一维的 $$\pm1\sigma$$、$$\pm2\sigma$$ 覆盖率。
- 置信椭圆描述单次观测相对已知分布的位置；估计未知均值时还要考虑估计量自身的分布。
