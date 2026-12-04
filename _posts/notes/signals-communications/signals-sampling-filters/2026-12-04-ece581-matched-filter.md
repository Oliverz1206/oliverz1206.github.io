---
title: "Matched Filtering in Noise | 白噪声与有色噪声中的匹配滤波"
date: 2026-12-04 00:00:00 +0800
note_order: 44
slug: matched-filtering-in-noise
categories: [Notes, "Signals & Communications", "Signals, Sampling & Filters"]
tags: [notes, ece581, matched-filter, statistical-signal-processing]
description: 在指定采样时刻最大化输出 SNR 的线性滤波器；白噪声中用柯西–施瓦茨不等式推导匹配滤波器、时域反转与相关的关系、矩形脉冲算例；向量点滤波器与逆协方差加权；有色噪声中的白化–匹配级联与最大 SNR；与高斯检测的联系。
math: true
---

已知一个脉冲的形状，接收机要把一段带噪记录压缩成一个数，再与门限比较。匹配滤波器是使**指定采样时刻** $$t_0$$ 的输出信噪比最大的线性时不变滤波器。

## 问题设定

$$x(t)=s(t)+n(t)$$ 通过滤波器 $$h(t)$$，输出 $$y(t)=y_s(t)+y_n(t)$$，在 $$t=t_0$$ 采样。$$s(t)$$ 为已知确定信号，傅里叶变换 $$S(f)$$；$$n(t)$$ 为零均值 WSS 噪声。

$$
\mathrm{SNR}=\frac{\lvert y_s(t_0)\rvert^2}{E\big[\lvert y_n(t_0)\rvert^2\big]},\qquad
y_s(t_0)=\int S(f)H(f)e^{j2\pi ft_0}df,\qquad
E\big[\lvert y_n(t_0)\rvert^2\big]=\int S_n(f)\lvert H(f)\rvert^2df .
$$

分子是确定信号在采样时刻的幅度平方，分母是输出噪声的方差（由[功率谱与 LTI 系统]({% link _posts/notes/signals-communications/signals-sampling-filters/2026-12-04-ece581-power-spectra.md %})的 $$S_{y_n}=\lvert H\rvert^2S_n$$ 得到）。

## 白噪声：匹配滤波器

$$S_n(f)=\sigma^2$$。把 $$H$$ 归一化为单位能量 $$H_0=H/\sqrt{\int\lvert H\rvert^2}$$，由柯西–施瓦茨不等式 $$\lvert\int AB^*\rvert^2\le\int\lvert A\rvert^2\int\lvert B\rvert^2$$：

$$
\mathrm{SNR}=\frac1{\sigma^2}\left\lvert\int S(f)H_0(f)e^{j2\pi ft_0}df\right\rvert^2\le\frac1{\sigma^2}\int\lvert S(f)\rvert^2df,
$$

等号当且仅当 $$H(f)\propto S^*(f)e^{-j2\pi ft_0}$$，即

$$
h(t)=k\,s^*(t_0-t),\qquad \mathrm{SNR}_{\max}=\frac{1}{\sigma^2}\int\lvert s(t)\rvert^2dt=\frac{E_s}{\sigma^2}.
$$

最后一步用了 Parseval 定理。用通信记法 $$\sigma^2=N_0/2$$ 时 $$\mathrm{SNR}_{\max}=2E_s/N_0$$。

| 要点 | 说明 |
| --- | --- |
| 时域反转 + 共轭 | $$y_s(t_0)\propto\int s(\tau)s^*(\tau)d\tau=E_s$$：卷积中的反转最终实现了输入与模板的**相关** |
| 只有能量重要 | 白噪声中最大 SNR 只取决于信号总能量，与波形细节无关 |
| 增益任意 | $$k\ne0$$ 不改变 SNR，只改变刻度，门限要随之缩放 |
| 因果性 | 信号支撑在 $$[0,T]$$ 时取 $$t_0=T$$，$$h(t)$$ 也支撑在 $$[0,T]$$，可因果实现 |
| 只在 $$t_0$$ 最优 | 其他时刻的输出是信号的自相关形状，峰值在 $$t_0$$ |

**例（矩形脉冲）**：$$s(t)=A$$（$$0\le t\le T$$），取 $$t_0=T$$，$$h(t)=s(T-t)$$ 也是矩形。无噪声输出是两个矩形的重叠积分：从 0 线性升到 $$t=T$$ 处的 $$A^2T$$，再线性降到 $$2T$$ 处的 0。峰值 SNR 为 $$A^2T/\sigma^2$$。幅度不变、时长加倍，SNR 加倍；采样时刻偏离 $$T$$，重叠面积变小，SNR 下降。

## 点滤波器：向量形式

离散观测 $$\mathbf x=\mathbf s+\mathbf n$$，线性输出 $$y=\mathbf w^\mathsf T\mathbf x$$。

**白噪声**（$$C=\sigma_0^2I$$）：

$$
\mathrm{SNR}=\frac{\lvert\mathbf w^\mathsf T\mathbf s\rvert^2}{\sigma_0^2\lVert\mathbf w\rVert^2}\le\frac{\lVert\mathbf s\rVert^2}{\sigma_0^2},\qquad \mathbf w\propto\mathbf s .
$$

与连续时间的 $$E_s/\sigma^2$$ 一一对应：$$\lVert\mathbf s\rVert^2=\sum\lvert s_i\rvert^2$$ 是离散信号的能量。

**一般协方差** $$C$$（正定）：令 $$\mathbf u=C^{1/2}\mathbf w$$、$$\mathbf v=C^{-1/2}\mathbf s$$，

$$
\mathrm{SNR}=\frac{\lvert\mathbf w^\mathsf H\mathbf s\rvert^2}{\mathbf w^\mathsf HC\mathbf w}=\frac{\lvert\mathbf u^\mathsf H\mathbf v\rvert^2}{\mathbf u^\mathsf H\mathbf u}\le\mathbf s^\mathsf HC^{-1}\mathbf s,\qquad \mathbf w\propto C^{-1}\mathbf s .
$$

等价于先白化 $$C^{-1/2}\mathbf x$$，再与白化后的模板 $$C^{-1/2}\mathbf s$$ 做普通内积。

**例**：$$\mathbf s=(1,1)^\mathsf T$$，$$C=\mathrm{diag}(1,4)$$。等权相加 SNR $$=2^2/(1+4)=0.8$$；只用第一路为 1；最优权重 $$(1,1/4)$$ 给出信号 1.25、噪声方差 1.25，SNR $$=1.25=\mathbf s^\mathsf TC^{-1}\mathbf s$$。噪声大的一路仍有信息，只是权重要小。

## 有色噪声：白化–匹配级联

$$S_n(f)>0$$ 在信号频带内成立。把被积函数写成 $$\frac{S(f)}{\sqrt{S_n(f)}}\cdot H(f)\sqrt{S_n(f)}$$，对后者归一化后再用柯西–施瓦茨：

$$
\mathrm{SNR}\le\int\frac{\lvert S(f)\rvert^2}{S_n(f)}df,\qquad
H_{\rm opt}(f)\propto\frac{S^*(f)}{S_n(f)}e^{-j2\pi ft_0}.
$$

最优滤波器可以分解成两级：

1. **白化**：$$1/\sqrt{S_n(f)}$$ 把噪声谱变成平坦（单位高度），回到白噪声问题；
2. **匹配**：对白化后的信号 $$S(f)/\sqrt{S_n(f)}$$ 做匹配滤波，即 $$\frac{S^*(f)}{\sqrt{S_n(f)}}e^{-j2\pi ft_0}$$。

两级相乘得 $$S^*/S_n$$：噪声强的频段权重小。此时检测性能取决于信号能量在频率上相对噪声谱的分布，而不只是总能量。

**例**：信号谱 $$\lvert S(f)\rvert^2=1$$（$$\lvert f\rvert<2$$），噪声谱在 $$\lvert f\rvert<1$$ 为 1、在 $$1<\lvert f\rvert<2$$ 为 4。

- 按白噪声设计的 $$H=S^*$$：信号 $$\big(\int\lvert S\rvert^2\big)^2=16$$，噪声 $$\int\lvert S\rvert^2S_n=2+8=10$$，SNR $$=1.6$$；
- 最优 $$H=S^*/S_n$$：SNR $$=\int\lvert S\rvert^2/S_n=2+0.5=2.5$$。

最优滤波器把权重压到噪声强的频段之外，SNR 从 1.6 提高到 2.5；信号能量在两个频段各占一半，但噪声小的频段贡献了 SNR 的 80%。

这些结论假设理想线性滤波器；若限制滤波器长度、因果性或可用延时，可达性能取决于约束。只用到二阶统计量时，最大 SNR 不能直接换算成虚警或检测概率；噪声为高斯时，匹配滤波器输出就是最优似然比检验的统计量，见[似然比与 ROC]({% link _posts/notes/signals-communications/signals-sampling-filters/2026-12-04-ece581-detection.md %})。

## 易错点

- 匹配滤波最大化的是**某一时刻**的 SNR，不是输出波形的保真度。
- 冲激响应是模板的时间反转加共轭并延迟 $$t_0$$；忘记反转就成了与模板做卷积而不是相关。
- 白噪声谱高度的记法（$$\sigma^2$$ 还是 $$N_0/2$$）会改变 SNR 表达式中的系数 2。
- 有色噪声中要区分信号的傅里叶变换 $$S(f)$$（复数，有相位，匹配时取共轭）和噪声功率谱 $$S_n(f)$$（非负实数，作为权重）。
- 白化时模板也必须经过同一个白化滤波器，再对白化后的模板匹配。
