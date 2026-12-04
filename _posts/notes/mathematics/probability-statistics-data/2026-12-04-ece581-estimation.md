---
title: "Estimation and Orthogonality | 均方误差估计与正交原理"
date: 2026-12-04 00:00:00 +0800
note_order: 44
slug: minimum-mean-square-estimation
categories: [Notes, "Mathematics", "Probability, Statistics & Data"]
tags: [notes, ece581, estimation-theory, mmse]
description: 确定参数估计的 MSE 分解、无偏性、一致性与 Cramér–Rao 界；随机参数的条件均值估计及其性能；随机变量的内积空间与正交原理；线性最小均方误差估计与联合高斯时的等价；若干算例。
math: true
---

估计量是观测数据的函数，用来给未知量报一个数值。谈“最优”之前要先说清两件事：未知量是固定参数还是随机变量，误差怎样平均。

## 确定参数：MSE、偏差与方差

观测 $$\mathbf X\sim f(\mathbf X\mid\theta)$$，$$\theta$$ 为确定但未知的实数，估计量 $$\hat\theta(\mathbf X)$$ 只能依赖数据。均方误差对数据平均、以真值为条件：

$$
\mathrm{MSE}(\theta)=E\big[(\hat\theta-\theta)^2\big]=\underbrace{E\big[(\hat\theta-E[\hat\theta])^2\big]}_{\text{方差}}+\underbrace{\big(E[\hat\theta]-\theta\big)^2}_{\text{偏差}^2}.
$$

| 性质 | 定义 |
| --- | --- |
| 无偏 | 对每个 $$\theta$$，$$E[\hat\theta]=\theta$$；此时 MSE 等于方差 |
| 渐近无偏 | $$\lim_{N\to\infty}E[\hat\theta_N]=\theta$$ |
| 一致 | $$\hat\theta_N$$ 依概率收敛到 $$\theta$$ |
| 支配 | 对所有 $$\theta$$，$$\mathrm{MSE}_1\le\mathrm{MSE}_2$$ |
| 有效 | 无偏且方差达到 Cramér–Rao 界；$$N\to\infty$$ 时才达到称渐近有效 |

**例（硬币正面概率）**：$$X_i$$ i.i.d. 伯努利$$(\tilde p)$$，估计量 $$\hat p_N=\frac1N\sum X_i$$。$$E[\hat p_N]=\tilde p$$，方差 $$\tilde p(1-\tilde p)/N$$；由 Chebyshev，$$P(\lvert\hat p_N-\tilde p\rvert\ge\epsilon)\le\tilde p(1-\tilde p)/(N\epsilon^2)\to0$$，所以它既无偏又一致——这正是大数定律。

**Cramér–Rao 界**：在正则条件下（对数似然可微、积分与求导可交换、支撑不随 $$\theta$$ 改变），任何无偏估计满足

$$
\mathrm{Var}(\hat\theta)\ge\frac1{I(\theta)},\qquad I(\theta)=E\!\left[\left(\frac{\partial}{\partial\theta}\ln f(\mathbf X\mid\theta)\right)^2\right].
$$

伯努利样本的 $$I(\tilde p)=N/[\tilde p(1-\tilde p)]$$，样本比例的方差正好等于界，是有效估计。有偏估计不受此界约束，有限样本中适当的偏差可能换来更小的 MSE。

## 随机参数：条件均值估计

把 $$\theta$$ 看作随机变量，有先验 $$f(\theta)$$ 与联合分布 $$f(\mathbf X,\theta)$$，MSE 对数据和参数共同平均：$$E_{\mathbf X,\theta}[(\hat\theta(\mathbf X)-\theta)^2]$$。给定 $$\mathbf X$$ 时

$$
E\big[(\theta-u)^2\mid\mathbf X\big]=\mathrm{Var}(\theta\mid\mathbf X)+\big(E[\theta\mid\mathbf X]-u\big)^2,
$$

所以对每组数据取 $$u=E[\theta\mid\mathbf X]$$ 最优：

$$
\hat\theta_{\rm CM}(\mathbf X)=E[\theta\mid\mathbf X]=\int\theta f(\theta\mid\mathbf X)\,d\theta,\qquad
f(\theta\mid\mathbf X)=\frac{f(\mathbf X\mid\theta)f(\theta)}{\int f(\mathbf X\mid u)f(u)\,du}.
$$

**性能**：

- 平均意义下无偏：$$E_{\mathbf X,\theta}[\hat\theta_{\rm CM}-\theta]=0$$，且 $$E[\hat\theta_{\rm CM}]=E[\theta]$$；
- 最小 MSE 为后验方差的平均：$$\mathrm{MSE}_{\rm CM}=E_{\mathbf X}\big[\mathrm{Var}(\theta\mid\mathbf X)\big]$$，这是所有估计量的下界；
- 误差与数据的任何函数正交：$$E\big[(\hat\theta_{\rm CM}-\theta)\,g(\mathbf X)\big]=0$$。

**例**：$$R\sim$$ 均匀 $$(0,1)$$，给定 $$R=r$$ 时 $$X\sim$$ 均匀 $$(0,r)$$。

- 用 $$R$$ 估计 $$X$$：$$\hat x_M(r)=E[X\mid R=r]=r/2$$。
- 用 $$X$$ 估计 $$R$$：$$f_X(x)=\int_x^1\frac1rdr=-\ln x$$，后验 $$f(r\mid x)=\frac{1}{r(-\ln x)}$$（$$x<r<1$$），

$$
\hat r_M(x)=\int_x^1\frac{dr}{-\ln x}=\frac{x-1}{\ln x}.
$$

  最小 MSE 为 $$\frac13-\ln\frac43\approx0.0457$$（由 $$\int_0^1\frac{x^b-x^a}{\ln x}dx=\ln\frac{b+1}{a+1}$$ 求出，并经数值仿真核对）。

**例（双峰后验）**：后验为 $$\varepsilon\,\mathcal N(2,1)+(1-\varepsilon)\,\mathcal N(-2,1)$$ 时，$$\hat\theta_{\rm CM}=2\varepsilon-2(1-\varepsilon)=2(2\varepsilon-1)$$。$$\varepsilon=1/2$$ 时估计为 0，恰好落在后验密度很低的地方。若任务要求从两个候选中选一个，应改用最大后验判决；均值和判决回答的是不同问题。

## 正交原理

把平方可积的随机变量看成向量，定义内积 $$\langle U,V\rangle=E[UV]$$，范数 $$\lVert U\rVert=\sqrt{E[U^2]}$$；两个零均值变量夹角的余弦就是相关系数，柯西–施瓦茨不等式给出 $$\lvert\rho\rvert\le1$$。

**正交原理**：$$\hat\theta(\mathbf X)$$ 在某个函数子空间中使 MSE 最小，当且仅当误差 $$\theta-\hat\theta$$ 与该子空间的每个元素正交。证明：对子空间中任意 $$g$$，

$$
E[(\theta-g)^2]=E[(\theta-\hat\theta)^2]+E[(\hat\theta-g)^2]+2E[(\theta-\hat\theta)(\hat\theta-g)],
$$

最后一项因正交为零，于是 $$E[(\theta-g)^2]\ge E[(\theta-\hat\theta)^2]$$。几何上，最优估计是 $$\theta$$ 在子空间上的正交投影。子空间取“数据的所有函数”得到条件均值，取“数据的仿射函数”得到 LMMSE。

## 线性最小均方误差估计

限制 $$\hat\theta=\mathbf a^\mathsf T\mathbf X+b$$。令误差与常数和中心化数据正交，得

$$
\hat\theta_{\rm L}(\mathbf X)=E[\theta]+\mathbf r_{\theta X}R_X^{-1}(\mathbf X-E[\mathbf X]),\qquad
\mathrm{MSE}_{\rm L}=\sigma_\theta^2-\mathbf r_{\theta X}R_X^{-1}\mathbf r_{X\theta},
$$

其中 $$R_X$$ 为数据的协方差矩阵，$$\mathbf r_{\theta X}=E[(\theta-E\theta)(\mathbf X-E\mathbf X)^\mathsf T]$$。只需一、二阶矩，不需要完整分布。标量时 $$\hat\theta_{\rm L}=\mu_\theta+\frac{\mathrm{Cov}(\theta,X)}{\mathrm{Var}X}(X-\mu_X)$$。

**联合高斯时（Gauss–Markov）**：由[条件高斯公式]({% link _posts/notes/mathematics/probability-statistics-data/2026-12-04-ece581-random-vectors.md %})，$$E[\theta\mid\mathbf X]$$ 本身就是上面的仿射函数，所以 LMMSE 就是 MMSE。一般分布中两者可能相差很大：$$X\sim$$ 均匀 $$(-1,1)$$、$$\theta=X^2$$ 时 $$\mathrm{Cov}(\theta,X)=0$$，LMMSE 只能报常数 $$1/3$$，而 MMSE 能精确恢复 $$\theta$$。

**例（续）**：同上的模型，用 $$X$$ 线性估计 $$R$$。$$E[R]=1/2$$、$$\mathrm{Var}R=1/12$$、$$E[X]=1/4$$、$$\mathrm{Var}X=1/9-1/16=7/144$$、$$\mathrm{Cov}(R,X)=E[R^2]/2-1/8=1/24$$，得

$$
\hat r_L(x)=\frac12+\frac{6}{7}\Big(x-\frac14\Big)=\frac{6x+2}{7},\qquad \mathrm{MSE}_L=\frac1{12}-\frac{(1/24)^2}{7/144}=\frac1{21}\approx0.0476,
$$

略大于非线性 MMSE 的 0.0457。

**例（舵角遥测）**：$$V\sim$$ 均匀 $$(-6,6)$$（方差 12），接收 $$R=V+X$$，$$X\sim\mathcal N(0,3)$$ 与 $$V$$ 独立。$$E[R]=0$$、$$\mathrm{Var}R=15$$、$$\mathrm{Cov}(V,R)=12$$，最优 $$\hat V=0.8R$$，MSE $$=12-12^2/15=2.4$$。

**例（两路传感器）**：$$X_i=A+N_i$$，$$N_1,N_2$$ 独立零均值高斯，方差 1 和 4。

- 确定参数、要求无偏：$$\hat a=wX_1+(1-w)X_2$$，方差 $$w^2+4(1-w)^2$$ 在 $$w=4/5$$ 时最小，$$\hat a=(4X_1+X_2)/5$$、方差 0.8；简单平均的方差为 1.25。
- 随机参数 $$A\sim\mathcal N(0,1)$$：$$\mathbf r_{AX}=(1,1)$$，$$R_X=\begin{bmatrix}2&1\\1&5\end{bmatrix}$$，$$\hat A=(4X_1+X_2)/9$$，MSE $$4/9$$。读数为 (1, 2) 时前者报 1.2、后者报 $$2/3$$：先验把估计拉向 0，以换取平均意义下更小的 MSE。

## 易错点

- 确定参数的 MSE 以真值为条件，随机参数的 MSE 还要对先验平均；两种“最优”不可直接比较。
- 无偏是对每个参数值的要求；条件均值估计只在对参数平均后无偏。
- CRB 只约束无偏估计，并需要正则条件；均匀分布 $$(0,\theta)$$ 这类支撑依赖参数的模型不满足。
- LMMSE 公式中 $$R_X$$ 是**协方差**矩阵（减均值）；零均值时才与相关矩阵相同。
- 不相关的观测对 LMMSE 没有贡献，却可能对 MMSE 很有用。
- 条件均值不一定落在参数可能取值的集合内；需要输出离散选择时应使用判决规则。
