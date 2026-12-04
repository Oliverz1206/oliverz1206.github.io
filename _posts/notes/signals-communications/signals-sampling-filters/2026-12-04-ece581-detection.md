---
title: "Likelihood Ratios and Signal Detection | 似然比、判决门限与 ROC"
date: 2026-12-04 00:00:00 +0800
note_order: 43
slug: likelihood-ratios-and-signal-detection
categories: [Notes, "Signals & Communications", "Signals, Sampling & Filters"]
tags: [notes, ece581, detection-theory, hypothesis-testing]
description: 二元假设检验与判决规则对数据空间的划分；检测概率、虚警概率与漏检；Neyman–Pearson 准则的拉格朗日推导与似然比检验；ROC 曲线；均匀–三角分布例题；已知信号加高斯噪声的检测与最小错误概率准则。
math: true
---

检测要回答“信号在不在”。雷达在每个距离–方位单元做一次判断，通信接收机判断发送了哪个符号，医学试验判断疗法是否有效。最后讨论与匹配滤波相连的高斯信号检测。

## 二元假设检验

| 假设 | 雷达中的含义 | 数据模型 |
| --- | --- | --- |
| $$H_0$$（零假设） | 信号不存在，只有噪声 | $$\mathbf X\sim p(\mathbf X\mid H_0)$$ |
| $$H_1$$（备择假设） | 信号存在，信号加噪声 | $$\mathbf X\sim p(\mathbf X\mid H_1)$$ |

零假设通常选“大多数情况下为真”的情形，备择假设往往是稀有事件。判决规则 $$\phi(\mathbf X)\in\{0,1\}$$ 把数据空间 $$\Omega$$ 划分为互斥且完备的两部分 $$\Omega_{H_0}$$ 与 $$\Omega_{H_1}$$，$$\phi$$ 就是 $$\Omega_{H_1}$$ 的指示函数。

| 真实情况 / 判决 | 判 $$H_0$$ | 判 $$H_1$$ |
| --- | --- | --- |
| $$H_0$$ | 正确接受 | 虚警，$$P_{FA}=P(H_1\mid H_0)=\int\phi\,p(\mathbf X\mid H_0)d\mathbf X$$ |
| $$H_1$$ | 漏检，$$1-P_D$$ | 检测，$$P_D=P(H_1\mid H_1)=\int\phi\,p(\mathbf X\mid H_1)d\mathbf X$$ |

$$P_{FA}$$ 和 $$P_D$$ 在不同假设下计算。若两种模型的支撑不重叠（例如 $$H_0$$ 在 $$[0,1]$$ 上均匀、$$H_1$$ 在 $$[2,3]$$ 上为三角形），按落入哪个区间判决即可，不会出错；检测理论处理的是**支撑重叠**时怎样最好地解决歧义。

若已知先验 $$\pi_0,\pi_1$$，报警后信号确实存在的概率为 $$\pi_1P_D/(\pi_0P_{FA}+\pi_1P_D)$$；信号罕见时，即使 $$P_D$$ 很高，报警也可能大多来自虚警。

## Neyman–Pearson 准则与似然比检验

雷达要在大量单元中反复检测，而处理能力限制了单位时间内能核查的报警数，因此 NP 准则在 $$P_{FA}\le\tilde\alpha$$ 的约束下最大化 $$P_D$$。构造拉格朗日目标：

$$
P_{NP}=P_D+\eta(\tilde\alpha-P_{FA})=\eta\tilde\alpha+\int_\Omega\phi(\mathbf X)\big[p(\mathbf X\mid H_1)-\eta\,p(\mathbf X\mid H_0)\big]d\mathbf X .
$$

$$\phi$$ 只能取 0 或 1，为使积分最大，应当把被积函数为正的点全部纳入、为负的点全部排除：

$$
\phi_{NP}(\mathbf X,\eta)=\begin{cases}1,&p(\mathbf X\mid H_1)>\eta\,p(\mathbf X\mid H_0)\\0,&p(\mathbf X\mid H_1)<\eta\,p(\mathbf X\mid H_0)\end{cases}
$$

$$\eta>0$$（$$\eta\le0$$ 意味着总判 $$H_1$$），由约束 $$P_{FA}(\eta)=\tilde\alpha$$ 确定。等价地，计算**似然比**并与门限比较：

$$
t_{LRT}(\mathbf X)=\frac{p(\mathbf X\mid H_1)}{p(\mathbf X\mid H_0)}\ \underset{H_0}{\overset{H_1}{\gtrless}}\ \eta .
$$

无论数据多少维，最优检验都只需计算一个实数并比较门限。似然比可以化成任何与它单调相关的统计量（如对数似然比、样本和）再比较。离散数据或似然比在某处取常数时，等号处的随机化判决可以使 $$P_{FA}$$ 恰好等于 $$\tilde\alpha$$。

**ROC 曲线**：$$\eta$$ 从大到小变化，$$(P_{FA}(\eta),P_D(\eta))$$ 描出接收机工作特性曲线。改变门限是在同一条曲线上移动；改变信号强度或噪声模型才会改变整条曲线。

**其他准则**：已知先验、最小化总错误概率 $$\pi_0P_{FA}+\pi_1(1-P_D)$$ 时，最优规则仍是似然比检验，门限为 $$\eta=\pi_0/\pi_1$$（等价于最大后验判决）；有不等代价时门限再乘代价比。NP 准则不需要先验。

## 例题：均匀与三角分布

$$H_0$$：$$x$$ 在 $$[0,1]$$ 上均匀，$$p(x\mid H_0)=1$$。$$H_1$$：$$[0.5,1.5]$$ 上的三角形，$$0.5\le x\le1$$ 时 $$4(x-0.5)$$，$$1\le x\le1.5$$ 时 $$-4(x-1.5)$$。

- $$x\in[0,0.5]$$ 只可能来自 $$H_0$$，$$x\in(1,1.5]$$ 只可能来自 $$H_1$$；
- $$x\in(0.5,1)$$ 时两者重叠，似然比 $$4(x-0.5)$$ 随 $$x$$ 单调增加，LRT 等价于 $$x>x_\eta=(\eta+2)/4$$；
- $$0<\eta<2$$ 时 $$x_\eta\in(0.5,1)$$，

$$
P_{FA}(\eta)=1-x_\eta=\frac{2-\eta}{4},\qquad P_D(\eta)=1-\int_{0.5}^{x_\eta}4(x-0.5)dx=1-\frac{\eta^2}{8}.
$$

消去 $$\eta$$ 得 ROC：$$P_D=1-\tfrac12(1-2P_{FA})^2$$，$$0<P_{FA}<\tfrac12$$。例如要求 $$P_{FA}=0.1$$，则 $$\eta=1.6$$、$$x_\eta=0.9$$、$$P_D=0.68$$。门限推到 0.5 以下或 1 以上也可以，但那时只是在没有歧义的区域里改变判决，换来的是额外的虚警或漏检。

## 已知信号加高斯噪声

$$H_0:\mathbf X=\mathbf N$$，$$H_1:\mathbf X=\mathbf s+\mathbf N$$，$$\mathbf s$$ 已知，两种假设下 $$\mathbf N\sim\mathcal N(\mathbf0,C)$$，$$C$$ 正定。两个高斯密度之比中二次项相消：

$$
\ln t_{LRT}(\mathbf x)=T-\tfrac12d^2,\qquad T=\mathbf s^\mathsf TC^{-1}\mathbf x,\qquad d^2=\mathbf s^\mathsf TC^{-1}\mathbf s .
$$

$$T$$ 在 $$H_0$$ 下服从 $$\mathcal N(0,d^2)$$，在 $$H_1$$ 下服从 $$\mathcal N(d^2,d^2)$$。标准化 $$Z=T/d$$ 后两者方差为 1、均值相差 $$d$$。令 $$Z>\gamma$$ 时报警：

$$
P_{FA}=Q(\gamma),\qquad P_D=Q(\gamma-d)=Q\big(Q^{-1}(P_{FA})-d\big).
$$

性能完全由偏移系数 $$d$$（两种均值相隔几个标准差）决定。$$d^2$$ 正是[匹配滤波]({% link _posts/notes/signals-communications/signals-sampling-filters/2026-12-04-ece581-matched-filter.md %})能达到的最大输出 SNR，统计量 $$T$$ 就是匹配滤波器的输出。

![高斯位置检测的 ROC，两条曲线分别对应标准化均值间距 1.118 和 2，并标出虚警率 0.05 的工作点](/assets/notes/signals-communications/signals-sampling-filters/ece581-detection/gaussian-roc.png)

**例（两路传感器）**：$$\mathbf s=(1,1)^\mathsf T$$，$$C=\mathrm{diag}(1,4)$$，$$T=X_1+X_2/4$$，$$d^2=1.25$$、$$d\approx1.118$$。限制 $$P_{FA}=0.05$$：$$\gamma=1.645$$，原统计量门限 $$1.645\sqrt{1.25}\approx1.84$$，$$P_D=Q(1.645-1.118)\approx0.30$$。若信号增强到 $$d=2$$，同一虚警率下 $$P_D=Q(-0.355)\approx0.64$$（图中两条曲线）。读数为 (1, 2) 时 $$T=1.5<1.84$$，判 $$H_0$$——这只说明证据没有越过门限，两种假设下的分布仍然重叠。

**方差检测**：若两种假设下均为零均值高斯、只是 $$H_1$$ 的方差更大，似然比随 $$\lvert x\rvert$$ 增大，正负两端的大幅值都支持 $$H_1$$，应比较 $$x^2$$ 而不是 $$x$$。“超过某个幅度就报警”只有在似然比关于该统计量单调时才是最优的。

## 易错点

- $$P_{FA}$$ 用 $$H_0$$ 下的分布算，$$P_D$$ 用 $$H_1$$ 下的分布算；门限由 $$P_{FA}$$ 确定，再代入 $$H_1$$ 求 $$P_D$$。
- NP 门限 $$\eta$$ 是拉格朗日乘子，不是概率；它由虚警约束反推，与先验无关。
- 最小错误概率准则的门限才是 $$\pi_0/\pi_1$$。
- 把 LRT 化成简单统计量时，只有在似然比关于它单调的区域才能写成“统计量大于门限”。
- $$P_D$$ 高不代表报警可信，报警后验还取决于先验。
- 高斯检测中最大 SNR 线性滤波与最优似然比检验恰好一致；噪声非高斯时两者需要分别推导。
