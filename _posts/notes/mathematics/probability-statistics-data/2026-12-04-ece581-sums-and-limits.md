---
title: "Random Sums and Convergence | 随机和、概率界与极限定理"
date: 2026-12-04 00:00:00 +0800
note_order: 43
slug: random-sums-bounds-and-convergence
categories: [Notes, "Mathematics", "Probability, Statistics & Data"]
tags: [notes, ece581, limit-theorems, probability-bounds]
description: 和的均值与方差、独立和的 MGF、随机项数之和；中心极限定理与连续性修正；Markov、Chebyshev、Chernoff 不等式及其与精确值的比较；四种收敛方式及其关系；弱大数定律与相对频率。
math: true
---

噪声累加的问题通常有三种问法：平均值和波动有多大（只需低阶矩）；超过门限的概率是多少（需要分布或其界）；样本很多时近似是什么分布（极限定理）。下面把每个数字标明是精确值、上界还是近似值。

## 和的均值与方差

对 $$W=X_1+\cdots+X_n$$，期望总是可加：$$E[W]=\sum E[X_i]$$。二阶矩存在时

$$
\mathrm{Var}[W]=\sum_i\mathrm{Var}[X_i]+2\sum_{i<j}\mathrm{Cov}[X_i,X_j].
$$

不相关就足以让方差相加；独立同分布时 $$E[W]=n\mu$$、$$\mathrm{Var}[W]=n\sigma^2$$，样本均值的方差为 $$\sigma^2/n$$。若各通道共享同一个偏移，这部分方差不随平均而减小。

**例**：$$n$$ 次掷公平四面骰之和，单次均值 2.5、方差 $$(16-1)/12=1.25$$，故 $$E[W_n]=2.5n$$、$$\mathrm{Var}[W_n]=1.25n$$。

## 独立和的 MGF

独立时 $$\phi_W(s)=\prod_i\phi_{X_i}(s)$$，再由 MGF 的形状识别分布：

| 各项 | 和 |
| --- | --- |
| 独立泊松 $$(\alpha_i)$$ | 泊松 $$(\sum\alpha_i)$$，因为 $$\prod e^{\alpha_i(e^s-1)}=e^{(\sum\alpha_i)(e^s-1)}$$ |
| $$n$$ 个独立指数 $$(\lambda)$$ | Erlang $$(n,\lambda)$$，MGF $$[\lambda/(\lambda-s)]^n$$ |
| 独立高斯 $$\mathcal N(\mu_i,\sigma_i^2)$$ | $$\mathcal N(\sum\mu_i,\sum\sigma_i^2)$$ |
| $$n$$ 个独立伯努利 $$(p)$$ | 二项 $$(n,p)$$ |

**例**：每分钟到站车数 $$K_i\sim$$ 泊松(2)，独立；前 $$i$$ 分钟总数 $$R_i$$ 的 MGF 为 $$e^{2i(e^s-1)}$$，即 $$R_i\sim$$ 泊松$$(2i)$$，均值与方差都是 $$2i$$。又如 $$\phi_Y=1/(1-s)$$、$$\phi_V=1/(1-s)^4$$ 独立，$$W=Y+V$$ 的 MGF $$1/(1-s)^5$$ 为 Erlang(5,1)，$$E[W^2]=\mathrm{Var}+\text{均值}^2=5+25=30$$。

## 随机项数之和

$$R=X_1+\cdots+X_N$$，$$N$$ 为非负整数随机变量且与 i.i.d. 的 $$X_i$$ 独立（$$N=0$$ 时 $$R=0$$）。先对固定的 $$N$$ 求条件矩，再对 $$N$$ 平均：

$$
E[R]=E[N]\,E[X],\qquad
\mathrm{Var}[R]=E[N]\,\mathrm{Var}[X]+\mathrm{Var}[N]\,(E[X])^2,\qquad
\phi_R(s)=\phi_N\big(\ln\phi_X(s)\big).
$$

$$N$$ 为泊松 $$(\alpha)$$ 时 $$\phi_R(s)=e^{-\alpha[1-\phi_X(s)]}$$（复合泊松）。

**例**：观测窗内脉冲数 $$N\sim$$ 泊松(3)，单脉冲贡献均值 2、方差 1，则总贡献均值 6、方差 $$3\cdot1+3\cdot4=15$$。若把 $$N$$ 当作常数 3，会漏掉脉冲数波动带来的 12。

## 中心极限定理

$$X_i$$ i.i.d.，均值 $$\mu$$、方差 $$0<\sigma^2<\infty$$，标准化和 $$Z_n=(W-n\mu)/(\sigma\sqrt n)$$ 的 CDF 满足 $$\lim_{n\to\infty}F_{Z_n}(z)=\Phi(z)$$，因此 $$n$$ 较大时

$$
F_W(w)\approx\Phi\!\left(\frac{w-n\mu}{\sigma\sqrt n}\right).
$$

证明思路：$$\phi_{Z_n}(s)=\big[e^{-s\mu/(\sigma\sqrt n)}\phi_X(s/(\sigma\sqrt n))\big]^n$$，把 $$\phi_X$$ 在 0 附近展开到二阶，取极限得 $$e^{s^2/2}$$，即标准正态的 MGF。CLT 是关于分布函数的结论，对远离均值的尾概率要谨慎使用。

**例**：48 个独立 $$(0,1)$$ 均匀之和，均值 24、方差 $$48/12=4$$，$$P(22<W\le25)\approx\Phi(0.5)-\Phi(-1)\approx0.533$$。

**例**：50 个独立 $$(1,2)$$ 均匀之和，均值 75、方差 $$50/12$$，$$P(72<W\le78)\approx2\Phi(3/\sqrt{50/12})-1=2\Phi(1.47)-1\approx0.858$$。

**例（通话费用）**：120 次通话，每次时长指数分布、均值 150 s（2.5 min）。总时长均值 300 min、标准差 $$\sqrt{120}\times2.5\approx27.4$$ min。账单超过 36 美元即超出 300 分钟 15 分钟以上，$$P\approx Q(15/27.4)=Q(0.548)\approx0.29$$。

**二项分布与连续性修正**：伯努利和的 CDF 近似为 $$\Phi\big((w-np)/\sqrt{np(1-p)}\big)$$。整数格点上取半整数边界更准：$$K\sim\mathrm{Bin}(100,0.5)$$，精确 $$P(K\ge60)=0.02844$$，以 59.5 为边界的正态近似为 $$Q(1.9)=0.02872$$，不修正时 $$Q(2)=0.0228$$ 偏差较大。

## 概率不等式

| 不等式 | 内容 | 所需信息 |
| --- | --- | --- |
| Markov | $$X\ge0$$，$$a>0$$：$$P(X\ge a)\le E[X]/a$$ | 均值 |
| Chebyshev | $$P(\lvert X-\mu\rvert\ge c)\le\sigma^2/c^2$$ | 均值与方差 |
| Chernoff | $$P(X\ge c)\le\min_{s\ge0}e^{-sc}\phi_X(s)$$；$$P(X\le c)\le\min_{s\le0}e^{-sc}\phi_X(s)$$ | 指数矩（MGF） |

Chebyshev 是对 $$(X-\mu)^2$$ 用 Markov；Chernoff 是对 $$e^{sX}$$ 用 Markov，再对 $$s$$ 取最优。由 Markov 可知非负随机变量超过均值 $$k$$ 倍的概率不超过 $$1/k$$；非负随机变量还有 $$E[X]=\int_0^\infty[1-F_X(x)]dx$$。

**例**：Chebyshev 给出 $$P(\lvert X-\mu\rvert\ge k\sigma)\le1/k^2$$，对任意分布成立；高斯的精确值为 $$2Q(k)$$。$$k=2$$ 时 0.25 对 0.0455，$$k=3$$ 时 0.111 对 0.0027。界的价值在于不依赖分布，代价是保守。

**例（Chernoff 对高斯）**：$$\phi_X(s)=e^{s\mu+s^2\sigma^2/2}$$，在 $$s=(c-\mu)/\sigma^2$$ 取最小，得

$$
P(X\ge c)\le e^{-(c-\mu)^2/2\sigma^2}.
$$

例：$$X\sim\mathcal N(1,1)$$，$$P(X>4)$$ 精确值 $$Q(3)\approx0.00135$$，Chernoff 界 $$e^{-4.5}\approx0.0111$$。又如风暴潮高度 $$\mathcal N(5.5,1)$$，$$P(X\ge11)\le e^{-15.125}\approx2.7\times10^{-7}$$，精确值 $$Q(5.5)\approx1.9\times10^{-8}$$。

**例（三种方法比较）**：$$K\sim\mathrm{Bin}(100,0.5)$$，$$P(K\ge60)$$：

| 方法 | 结果 | 性质 |
| --- | --- | --- |
| 精确求和 | 0.0284 | 精确 |
| 正态近似（59.5） | 0.0287 | 近似，无保证 |
| Chebyshev（$$\lvert K-50\rvert\ge10$$） | $$\le0.25$$ | 上界，只用方差 |
| Chernoff（$$e^t=1.5$$） | $$\le1.25^{100}/1.5^{60}\approx0.134$$ | 上界，用到完整 MGF |

**样本均值的 Chernoff 界与大偏差**：$$M_n=\frac1n\sum X_i$$，

$$
P(M_n\ge c)\le\min_{s\ge0}\big[e^{-sc}\phi_X(s)\big]^n=e^{-nI(c)},\qquad I(c)=\sup_{s}\big[sc-\ln\phi_X(s)\big],
$$

$$I(c)$$ 是累积量生成函数 $$\ln\phi_X$$ 的 Legendre–Fenchel 变换（大偏差速率函数）。$$c>E[X]$$ 时 $$I(c)>0$$，尾概率随 $$n$$ 指数下降，而 Chebyshev 只给出 $$1/n$$ 的下降。

## 四种收敛

| 收敛方式 | 定义 |
| --- | --- |
| 依概率（弱） | 对任意 $$\epsilon>0$$，$$P(\lvert Y_n-A\rvert>\epsilon)\to0$$ |
| 以概率 1（强、几乎处处） | $$P(\lim_nY_n=A)=1$$；等价地 $$P(\sup_{n\ge n_0}\lvert Y_n-A\rvert>\epsilon)\to0$$，要求整个尾段 |
| 均方 | $$E[(Y_n-A)^2]\to0$$ |
| 依分布 | 在极限 CDF 的连续点上 $$F_{Y_n}(y)\to F(y)$$ |

收敛到随机变量 $$\tilde Y$$ 时，前三种看 $$Y_n-\tilde Y\to0$$，依分布看 $$F_{Y_n}\to F_{\tilde Y}$$。关系：以概率 1 收敛和均方收敛各自推出依概率收敛，依概率收敛推出依分布收敛；若 $$\sum_nE[(Y_n-A)^2]<\infty$$，均方收敛还推出以概率 1 收敛。反方向一般不成立。

**反例**：$$Y_n$$ 以概率 $$1/n$$ 取 $$\sqrt n$$，否则取 0。$$P(\lvert Y_n\rvert>\epsilon)=1/n\to0$$，依概率收敛到 0；但 $$E[Y_n^2]=1$$，不是均方收敛。偶尔出现的大幅值不影响依概率收敛，却主导均方误差。

## 大数定律

**弱大数定律**：$$X_i$$ i.i.d.，均值 $$\mu$$。方差有限时由 Chebyshev

$$
P\!\left(\left\lvert\frac1n\sum_{i=1}^nX_i-\mu\right\rvert\ge\epsilon\right)\le\frac{\sigma^2}{n\epsilon^2}\to0,
$$

样本均值依概率收敛到 $$\mu$$。定律本身在方差无穷时也成立，只是这个证明需要有限方差；它只保证收敛，不给收敛速度。强大数定律保证几乎每条样本路径的平均都收敛。

**相对频率**：对任一事件 $$B$$，令 $$X_i$$ 为第 $$i$$ 次试验中 $$B$$ 是否发生的指示变量，则相对频率 $$\frac1n\sum X_i$$ 的方差为 $$p(1-p)/n$$，依概率收敛到 $$P(B)$$。这为“频率解释概率”提供了数学依据。

CLT 与大数定律回答不同问题：大数定律说样本均值落到 $$\mu$$ 附近，CLT 说它在 $$\mu$$ 附近以 $$\sigma/\sqrt n$$ 的尺度近似正态地波动。一条长记录的时间平均能否代替集合平均，见[随机过程与遍历性]({% link _posts/notes/signals-communications/signals-sampling-filters/2026-12-04-ece581-stochastic-processes.md %})。

## 易错点

- 方差相加只要求不相关；分布的卷积和 MGF 相乘要求独立。
- 随机项数之和的方差有两项，把 $$N$$ 换成 $$E[N]$$ 会漏掉 $$\mathrm{Var}[N](E[X])^2$$。
- CLT 是对 CDF 的近似，离均值越远相对误差越大；稀有事件的尾概率应使用精确分布或 Chernoff 类方法。
- 离散分布用正态近似时要做连续性修正。
- Chebyshev 是双侧界；用于单侧事件时只能借用包含它的双侧事件，因此更松。
- Chernoff 界在 $$c$$ 不超过均值时没有意义（最优 $$s=0$$，界为 1）。
