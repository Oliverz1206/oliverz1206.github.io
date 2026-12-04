---
title: "Power Spectra and Filtered Noise | 功率谱、白噪声与线性系统"
date: 2026-12-04 00:00:00 +0800
note_order: 42
slug: power-spectra-and-filtered-noise
categories: [Notes, "Signals & Communications", "Signals, Sampling & Filters"]
tags: [notes, ece581, power-spectral-density, noise]
description: WSS 过程的功率谱定义与 Wiener–Khinchin 关系，PSD 的物理意义与非负性证明；WSS 过程通过 LTI 系统时的均值、互相关、自相关与谱；白噪声与谱整形；等效噪声带宽、正弦与 sinc 相关函数、离散时间滑动平均等算例。
math: true
---

同样的总噪声功率，若集中在滤波器通带内，滤波后保留得就多。功率谱密度（PSD）给出功率在频率上的分布，是分析“滤波器让多少噪声通过”的基本工具。本文频率用 Hz，谱为**双边**谱。

## 功率谱的定义

对 WSS 过程，取 $$R_X(\tau)=E[X(t)X(t+\tau)]$$，功率谱定义为自相关的傅里叶变换（Wiener–Khinchin）：

$$
S_X(f)=\int_{-\infty}^{\infty}R_X(\tau)e^{-j2\pi f\tau}d\tau,\qquad
R_X(\tau)=\int_{-\infty}^{\infty}S_X(f)e^{j2\pi f\tau}df .
$$

| 性质 | 说明 |
| --- | --- |
| $$R_X(0)=E[X^2(t)]=\int S_X(f)df$$ | 平均功率等于谱下面积 |
| $$\int_{f_0}^{f_0+\delta f}S_X\,df\approx S_X(f_0)\delta f$$ | 窄带内的功率，$$S_X$$ 单位为“功率/Hz” |
| $$S_X(f)\ge0$$ | 见下面的窄带滤波论证 |
| 实过程 $$S_X(-f)=S_X(f)$$ | 因为 $$R_X$$ 实且偶 |
| 均值 $$\mu$$ 贡献 $$\mu^2\delta(f)$$ | 求噪声**方差**要先去掉直流谱线 |

周期分量对应谱线（冲激）。用角频率 $$\omega$$ 写反变换时积分前有 $$1/(2\pi)$$，单位换算时要注意。

**例（随机相位正弦）**：$$R_X(\tau)=\frac{A^2}{2}\cos(2\pi f_0\tau)$$，

$$
S_X(f)=\frac{A^2}{4}\big[\delta(f-f_0)+\delta(f+f_0)\big],
$$

两条谱线面积之和 $$A^2/2$$，正是幅度 $$A$$ 的正弦的平均功率。这可以用来检查单边、双边因子是否正确。

**例（sinc 相关）**：$$R_X(\tau)=10\,\dfrac{\sin(2\pi\cdot1000\tau)}{2\pi\cdot1000\tau}$$，对应 $$\lvert f\rvert<1000$$ Hz 上高度为 $$10/2000=0.005$$ 的矩形谱，总功率 $$0.005\times2000=10=R_X(0)$$。

## WSS 过程通过 LTI 系统

$$Y(t)=\int h(a)X(t-a)da$$，$$h$$ 稳定，$$H(f)$$ 为其傅里叶变换。互相关约定为 $$R_{XY}(\tau)=E[X(t)Y(t+\tau)]$$：

| 量 | 时域 | 频域 |
| --- | --- | --- |
| 均值 | $$\mu_Y=\mu_X\int h(a)da$$ | $$\mu_Y=\mu_XH(0)$$ |
| 输入–输出互相关 | $$R_{XY}(\tau)=R_X(\tau)*h(\tau)$$ | $$S_{XY}(f)=H(f)S_X(f)$$ |
| 输出自相关 | $$R_Y(\tau)=R_{XY}(\tau)*h(-\tau)=R_X*h*h(-\cdot)$$ | $$S_Y(f)=\lvert H(f)\rvert^2S_X(f)$$ |

输出自谱中滤波器的相位相消，互谱则保留相位，因此互谱可以用来辨识系统的相位。输出平均功率为 $$\int\lvert H\rvert^2S_X\,df$$；含直流时减去 $$\mu_Y^2$$ 才是方差。

**PSD 非负的证明**：取理想窄带滤波器，$$\lvert f-f_0\rvert\le\Delta f/2$$ 时 $$H=1/\sqrt{\Delta f}$$，否则为 0。输出功率 $$E[Y^2]=\int\lvert H\rvert^2S_X\,df\approx S_X(f_0)\ge0$$，而 $$f_0$$ 任意，故 $$S_X(f)\ge0$$。这也说明了 $$S_X(f_0)$$ 的物理意义：用一个单位带宽的窄带滤波器测到的功率。

## 白噪声与谱整形

白噪声：$$\mu_W=0$$，$$R_W(\tau)=\sigma_W^2\delta(\tau)$$，$$S_W(f)=\sigma_W^2$$（单位 W/Hz）。通信文献常把双边谱写成 $$N_0/2$$。理想白噪声总功率无穷，只能谈经过有限带宽滤波后的输出：

$$
R_Y(\tau)=\sigma_W^2\int h(u)h(u+\tau)du,\qquad S_Y(f)=\sigma_W^2\lvert H(f)\rvert^2,\qquad E[Y^2]=\sigma_W^2\int\lvert H(f)\rvert^2df .
$$

理想低通（$$\lvert f\rvert\le B$$）时 $$E[Y^2]=2B\sigma_W^2$$。“白”指谱平坦，“高斯”指联合分布，两者是独立的假设。

**例（由白噪声生成指数相关）**：要使输出 $$R_Y(\tau)=e^{-3\lvert\tau\rvert}$$，其谱为 $$S_Y(f)=\dfrac{6}{9+(2\pi f)^2}$$。令 $$\sigma_W^2\lvert H(f)\rvert^2=S_Y(f)$$，可取

$$
H(f)=\frac{\sqrt6/\sigma_W}{3+j2\pi f},\qquad h(t)=\frac{\sqrt6}{\sigma_W}e^{-3t}u(t),
$$

即一阶 RC 型低通。由 $$\lvert H\rvert^2$$ 求 $$H$$ 时相位不唯一，取因果、最小相位的解。

## 一阶低通的输出噪声与等效带宽

$$H(f)=1/(1+jf/f_c)$$，$$f_c$$ 为半功率频率，输入双边谱 $$N_0/2$$：

$$
\sigma_Y^2=\frac{N_0}{2}\int_{-\infty}^{\infty}\frac{df}{1+(f/f_c)^2}=\frac{N_0}{2}\pi f_c .
$$

若 $$N_0/2=2\times10^{-12}\ \mathrm{V^2/Hz}$$、$$f_c=1$$ kHz，则 $$\sigma_Y^2\approx6.28\times10^{-9}\ \mathrm{V^2}$$，均方根约 $$79.3\ \mu\mathrm V$$。**等效噪声带宽** $$B_{\rm eq}=\int_0^\infty\lvert H(f)/H(0)\rvert^2df=\pi f_c/2$$，使理想矩形滤波器通过同样的白噪声功率。用单边谱时谱密度加倍、只积正频率，得到相同的方差。

![一阶低通的归一化功率增益和与它正频率面积相同的矩形，标出半功率频率与等效噪声带宽](/assets/notes/signals-communications/signals-sampling-filters/ece581-power-spectra/noise-bandwidth.png)

$$f_c$$ 是曲线降到一半的位置，$$B_{\rm eq}$$ 则使单位高度矩形的面积等于整条正频率曲线下的面积；曲线在 $$f_c$$ 之后仍有贡献，所以 $$B_{\rm eq}>f_c$$。

## 离散时间的对应关系

序列 $$X[n]$$ 的谱为 $$S_X(e^{j\Omega})=\sum_kR_X[k]e^{-j\Omega k}$$，以 $$2\pi$$ 为周期，$$R_X[0]=\frac1{2\pi}\int_{-\pi}^{\pi}S_X\,d\Omega$$。离散白噪声的单点方差有限。

**例（两点滑动平均）**：零均值、方差 $$\sigma^2$$ 的白序列，$$Y[n]=(X[n]+X[n-1])/2$$。时域：$$R_Y[0]=\sigma^2/2$$，$$R_Y[\pm1]=\sigma^2/4$$，其余为 0——相邻输出共享一个输入。频域：$$\lvert H(e^{j\Omega})\rvert^2=\cos^2(\Omega/2)$$，$$S_Y=\sigma^2\cos^2(\Omega/2)$$，在一个周期上积分除以 $$2\pi$$ 得 $$\sigma^2/2$$，与时域一致。白噪声经过滤波变成了有色噪声。

若目的是在某个时刻检测一段已知波形，滤波器要在保留信号与抑制噪声之间权衡，见[匹配滤波]({% link _posts/notes/signals-communications/signals-sampling-filters/2026-12-04-ece581-matched-filter.md %})。

## 易错点

- 双边谱积分要包含负频率；单边谱是双边谱的两倍、只在正频率上积分。
- PSD 是自相关的傅里叶变换，不是样本函数傅里叶变换的直接结果；对一条记录求谱需要另行平均。
- 输出谱只依赖 $$\lvert H\rvert^2$$，由输出谱反推滤波器时相位需要额外的约束（因果性、最小相位）。
- 白噪声的“方差”无穷，$$\sigma_W^2$$ 或 $$N_0/2$$ 是谱高度，单位是功率/Hz。
- 互相关的时间差放在哪个因子上决定 $$S_{XY}$$ 是 $$HS_X$$ 还是 $$H^*S_X$$；换教材时要核对约定。
