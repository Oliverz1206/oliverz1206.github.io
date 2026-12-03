---
title: "Measurement Data | 测量数据、不确定度与拟合"
date: 2026-12-01 00:02:00 +0800
note_order: 10
slug: measurement-data-and-uncertainty
categories: [Notes, "Mathematics", "Probability, Statistics & Data"]
tags: [notes, eeee1037, measurement-uncertainty, statistics, least-squares]
description: 区分系统偏差与随机波动，用样本统计完成 A 类、B 类不确定度评定，按规则传播不确定度，认识常见分布与计数统计，并用普通与加权最小二乘拟合数据。
math: true
---

这篇笔记整理自我在 UNNC 二年级修读的 **EEEE1037 Engineering Mathematics** 课程春季部分的测量数据内容。任何测量结果都应写成「最佳估计值 ± 不确定度」：先判断误差是偏差还是随机波动，再用重复测量的统计量或仪器信息评定不确定度，通过传播规则得到导出量的不确定度，最后用最小二乘从数据中估计模型参数。同一学期的矩阵与暂态见[矩阵方程与一阶暂态]({% link _posts/notes/mathematics/linear-algebra-odes-numerical-methods/2026-12-02-eeee1037-matrices-and-odes.md %})。

## 测量数据、不确定度与拟合

### 先区分偏差和波动

准确度描述测量结果与参考值接近的程度，精密度描述重复读数彼此接近的程度。以靶心为参考时，看散点的中心能判断偏离程度，看散点的聚集程度能判断重复性。多次独立测量取平均可以减小随机波动对均值的影响。共同的校准偏差要通过校准或修正处理。

![四组靶面散点，用散点位置比较准确度，用聚集程度比较精密度](/assets/notes/mathematics/probability-statistics-data/eeee1037-measurement-data/measurement-precision-and-accuracy.png){: width="472" style="background-color: #fff;" }

仪表也可能改变电路。有限输入电阻的电压表会分流，非零内阻的电流表会给支路增加电阻。电路中的随机读数还可能受热噪声和电磁干扰影响。例如温度为 $$T$$ 的电阻 $$R$$，在可用白噪声近似的带宽 $$\Delta f$$ 内，开路热噪声电压的均方根为 $$\sqrt{4k_{\mathrm B}TR\Delta f}$$，其中 $$k_{\mathrm B}$$ 为玻尔兹曼常数。

### 样本统计与 A 类、B 类评定

用直方图看读数的分布，用均值或中位数描述中心。众数是出现最多的取值。极差是最大值减最小值，四分位距 $$Q_3-Q_1$$ 描述中间约 50% 数据的跨度。

对 $$n$$ 次在相同条件下独立重复的测量，样本均值和无偏样本方差为

$$
\begin{aligned}
\bar x&=\frac1n\sum_{i=1}^n x_i,\\
s^2&=\frac{1}{n-1}\sum_{i=1}^n(x_i-\bar x)^2.
\end{aligned}
$$

标准差 $$s$$ 和原数据单位相同。若手头有整个有限总体，描述其方差时用总体均值和总体大小作分母。用样本估计总体方差时，分母采用 $$n-1$$ 与估计目标有关，即使样本超过 30 仍可用这一公式。

- **A 类**采用统计分析评定。独立重复读数的均值有标准不确定度 $$u_A(\bar x)=s/\sqrt n$$。
- **B 类**采用规格、公差或校准等信息评定。误差限在 $$[-a,a]$$ 内且假设均匀分布时，标准不确定度为 $$a/\sqrt3$$。数字仪表按步距 $$d$$ 四舍五入时，若该模型适用，半宽取 $$a=d/2$$。若证据支持中心更可能、两端密度降为零的对称三角模型，则为 $$a/\sqrt6$$。

原笔记的五次读数为 $$649.4,\,649.8,\,651.6,\,650.1,\,650.1$$。它们的均值为 650.2，样本标准差约为 0.834，均值的 A 类标准不确定度约为 0.37，以上沿用原读数单位。报告为 $$650.20\pm0.37$$ 时，应注明这里的 $$0.37$$ 是一次标准不确定度。若要报告覆盖区间，另给出所用的覆盖因子和适用条件。参见 [NIST 的 A 类评定说明](https://physics.nist.gov/cuu/Uncertainty/typea.html)、[B 类评定说明](https://physics.nist.gov/cuu/Uncertainty/typeb.html)和[覆盖因子说明](https://physics.nist.gov/cuu/Uncertainty/coverage.html)。

### 不确定度传播

若输出为 $$z=f(x_1,\ldots,x_n)$$，先在各输入的估计值处计算灵敏度 $$g_i=\partial f/\partial x_i$$。在一阶线性近似适用时，令 $$\Sigma$$ 为输入的协方差矩阵。

$$
u_z^2\approx \mathbf g^{\mathsf T}\Sigma\mathbf g.
$$

输入互不相关时，上式化为 $$\sum_i g_i^2u_i^2$$。例如 $$z=(x+y)^2$$，两项的灵敏度均为 $$2(x+y)$$，于是互不相关时

$$
u_z\approx 2\lvert x+y\rvert\sqrt{u_x^2+u_y^2}.
$$

当标称值接近 $$x+y=0$$ 时，一阶项接近零，要考虑高阶项或直接传播分布。用电压和电流计算 $$R=V/I$$ 时，在 $$V,I$$ 非零且相对不确定度较小、两者不相关的条件下，有

$$
\frac{u_R}{\lvert R\rvert}\approx
\sqrt{\left(\frac{u_V}{V}\right)^2+\left(\frac{u_I}{I}\right)^2}.
$$

若两项共用校准误差等来源，传播时需要计入协方差。参见 [NIST 的不确定度合成规则](https://physics.nist.gov/cuu/Uncertainty/combination.html)。

### 分布、计数与数据展示

高斯分布 $$\mathcal N(\mu,\sigma^2)$$ 的区间概率是密度曲线在该区间下的面积。密度峰值的横坐标是 $$\mu$$。连续变量取某个单点的概率为零。对离散计数，用概率质量函数给出恰好发生 $$k$$ 次的概率。

固定次数的独立同概率试验用二项分布。如果到达过程可建模为恒定速率的泊松过程，一段时间内的计数服从泊松分布。其参数 $$\lambda$$ 为该区间的期望次数，也等于计数方差。

$$
P(N=k)=e^{-\lambda}\frac{\lambda^k}{k!},
\qquad k=0,1,\ldots
$$

例如以每小时平均 4.5 人到达为泊松模型，一小时内恰到 5 人的概率为 $$e^{-4.5}4.5^5/5!\approx0.171$$。更多分布的假设和用法见 [EEEE2058 工程概率]({% link _posts/notes/mathematics/probability-statistics-data/2026-12-02-eeee2058-engineering-probability.md %})。

### 普通与加权最小二乘

拟合 $$y=mx+b$$ 时，普通最小二乘选择 $$m,b$$ 使纵向残差平方和最小。只要各 $$x_i$$ 有变化，斜率和截距就可写成

$$
\begin{aligned}
m&=\frac{\sum_i (x_i-\bar x)(y_i-\bar y)}
        {\sum_i(x_i-\bar x)^2},\\
b&=\bar y-m\bar x.
\end{aligned}
$$

当横坐标的不确定度可忽略、纵向误差独立且各点标准不确定度 $$u_i$$ 不同时，可令权重为 $$w_i=1/u_i^2$$，最小化 $$\sum_i w_i(y_i-mx_i-b)^2$$。绘数据图时标好轴的单位，并注明误差棒代表标准差、标准不确定度或覆盖区间。

**由伏安数据估电阻。** 用 1、2、3 mA 对应的 2.1、3.9、6.2 V 作普通线性拟合，得到斜率 $$2.05\,\mathrm{V/mA}=2.05\,\mathrm{k}\Omega$$，截距约为 $$-0.033\,\mathrm V$$。允许截距自由变化可用于观察测量零点偏移。
