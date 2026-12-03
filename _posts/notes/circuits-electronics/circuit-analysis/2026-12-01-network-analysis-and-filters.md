---
title: Phasors & Filters | 复数、相量与无源滤波器
date: 2026-12-01 00:03:00 +0800
note_order: 20
slug: network-analysis
categories: [Notes, "Circuits & Electronics", "Circuit Analysis"]
tags: [notes, eeee1037, engineering-mathematics, phasors, frequency-response, filters]
description: 用复数、相量与阻抗求交流电路的频率响应，推导 RL 低通的半功率点，并整理 RLC 谐振与常见无源滤波器。
math: true
---

这篇笔记整理自我在 UNNC 二年级修读的 **EEEE1037 Engineering Mathematics** 课程秋季的“网络分析”部分。正弦稳态下，可以把电压和电流写成相量，再用复阻抗做分压、分流和谐振计算。若输入由多个谐波组成，可结合[信号、微积分与傅里叶级数]({% link _posts/notes/mathematics/algebra-calculus-transforms/2026-12-01-signals-and-systems.md %})逐项计算输出。

复数运算和 RL 低通函数的代码见 [MATLAB 教程与练习]({% link _posts/notes/programming/matlab/2026-12-02-matlab-tutorial-notes.md %})。

## 2.1–2.2 复数、相量与阻抗

### 复数的三种表示

同一个复数可以写成直角坐标、极坐标或指数形式。用 $$j$$ 表示虚数单位，避免和电流符号 $$i$$ 混淆。

$$
z=a+jb=r(\cos\theta+j\sin\theta)=r e^{j\theta},
\qquad r=\sqrt{a^2+b^2}.
$$

当 $$z\ne0$$ 时，可用 $$\operatorname{atan2}(b,a)$$ 求主辐角。其它辐角与主辐角相差 $$2k\pi$$。加减时分别处理实部和虚部。乘除时用指数形式，模相乘或相除，辐角相加或相减。若必须在直角坐标下做除法，可以同乘分母的共轭，因为 $$z z^*=a^2+b^2$$。

由 De Moivre 公式 $$\big(re^{j\theta}\big)^n=r^n e^{jn\theta}$$，可求出 $$z^n=\rho e^{j\phi}$$（$$\rho>0$$）的全部 $$n$$ 个根。

$$
z_k=\rho^{1/n}e^{j(\phi+2k\pi)/n},\qquad k=0,\ldots,n-1.
$$

例如 $$z^3=8j$$ 的根均位于半径 2 的圆上，辐角依次为 $$\pi/6,\,5\pi/6,\,3\pi/2$$。各根的辐角间隔为 $$2\pi/3$$。

### 从时域波形到相量

对角频率相同的正弦信号，提取共同因子 $$e^{j\omega t}$$，仅用相量记录各自的幅值和相位。这里采用峰值相量约定。

$$
v(t)=V_m\cos(\omega t+\phi)
=\operatorname{Re}\{\tilde V e^{j\omega t}\},
\qquad \tilde V=V_m e^{j\phi}.
$$

时域微分会把相量乘以 $$j\omega$$。由 $$v_L=L\,\mathrm{d}i/\mathrm{d}t$$ 和 $$i_C=C\,\mathrm{d}v/\mathrm{d}t$$，可得到 $$\tilde V=Z\tilde I$$ 中的三个基本阻抗。

| 元件 | 复阻抗 $$Z$$ | 电压相位相对电流 |
| --- | --- | --- |
| 电阻 $$R$$ | $$R$$ | 同相 |
| 电感 $$L$$ | $$j\omega L$$ | 超前 $$90^\circ$$ |
| 电容 $$C$$ | $$1/(j\omega C)$$ | 滞后 $$90^\circ$$ |

表中相位关系适用于 $$\omega>0$$。串联支路的电流相同，可直接相加阻抗。并联支路的电压相同，适合相加导纳 $$Y=1/Z$$。例如电阻和电容并联的总阻抗为 $$Z_{\mathrm{eq}}=(1/R+j\omega C)^{-1}=R/(1+j\omega RC)$$。

## 2.3 频率响应与截止频率

### 电压增益与功率基准

对给定角频率，电压频率响应是输出相量除以输入相量。

$$
H(j\omega)=\frac{\tilde V_{\mathrm{out}}}{\tilde V_{\mathrm{in}}}
=\lvert H(j\omega)\rvert e^{j\phi(\omega)}.
$$

其中 $$\lvert H\rvert$$ 是幅值增益，$$\phi=\arg H$$ 是输出相位减输入相位。只要输出取自与总阻抗流过同一电流的串联部分，就可直接用分压公式 $$H=Z_{\mathrm{out}}/Z_{\mathrm{total}}$$。若接入负载，先把负载并入相应支路的等效阻抗。

电压幅值增益的分贝值为 $$20\log_{10}\lvert H\rvert$$。平均有功功率 $$P$$ 的分贝比值为 $$10\log_{10}(P_2/P_1)$$。当两次比较用同一电阻时，由 $$P=V_{\mathrm{rms}}^2/R$$ 得到功率比等于电压幅值比的平方。比较电路输入端与输出端的实际功率时，要根据各端的电压、电流和相位分别计算。

若固定输入电压幅值，在同一电阻负载上比较频率 $$\omega$$ 与参考频率 $$\omega_{\mathrm{ref}}$$ 的输出功率，则

$$
\frac{P_{\mathrm{out}}(\omega)}{P_{\mathrm{out}}(\omega_{\mathrm{ref}})}
=\frac{\lvert H(j\omega)\rvert^2}{\lvert H(j\omega_{\mathrm{ref}})\rvert^2}.
$$

**半功率点**取通带参考功率的一半。对应的幅值增益为参考增益的 $$1/\sqrt{2}$$，相对增益为 $$10\log_{10}(1/2)\approx-3.01\,\mathrm{dB}$$。一阶低通通常取直流增益作参考，一阶高通取高频极限，串联 RLC 电阻输出的带通取谐振峰值。

### 串联 RL 低通

输入跨接电感和电阻，输出取电阻两端。低频时电感感抗很小，输出电压接近输入。随频率升高，电感分走更多电压，输出减小。

![串联 RL 低通，输入跨接电感和电阻，输出跨接电阻](/assets/notes/circuits-electronics/circuit-analysis/network-analysis-and-filters/rl-low-pass.png){: width="420" style="background-color: #fff;" }

$$
H(j\omega)=\frac{R}{R+j\omega L}
=\frac{1}{1+j\omega L/R}.
$$

$$
\lvert H(j\omega)\rvert
=\frac{R}{\sqrt{R^2+(\omega L)^2}},
\qquad
\phi(\omega)=-\arctan\!\left(\frac{\omega L}{R}\right).
$$

直流增益为 1。令 $$\lvert H(j\omega_c)\rvert^2=1/2$$，可知 $$\omega_c L=R$$，所以

$$
\omega_c=\frac{R}{L},\qquad
f_c=\frac{R}{2\pi L},\qquad
\phi(\omega_c)=-45^\circ.
$$

例如 $$R=100\,\Omega$$、$$L=100\,\mathrm{mH}$$ 时，$$\omega_c=1000\,\mathrm{rad/s}$$，$$f_c\approx159.2\,\mathrm{Hz}$$。在 $$\omega\gg\omega_c$$ 的区域，幅值近似 $$\omega_c/\omega$$，频率每增加十倍，增益约下降 20 dB。

### 常见一阶无源滤波器

以下都以串联电路两端为输入。确定输出取在哪个元件，再代入该元件和总阻抗的比值。

| 电路 | 输出取在 | 类型 | 电压频率响应 | 截止角频率 |
| --- | --- | --- | --- | --- |
| RC | 电容 | 低通 | $$1/(1+j\omega RC)$$ | $$1/(RC)$$ |
| RC | 电阻 | 高通 | $$j\omega RC/(1+j\omega RC)$$ | $$1/(RC)$$ |
| RL | 电阻 | 低通 | $$1/(1+j\omega L/R)$$ | $$R/L$$ |
| RL | 电感 | 高通 | $$(j\omega L/R)/(1+j\omega L/R)$$ | $$R/L$$ |

可以用低频和高频极限检查分子是否选对。低通在 $$\omega\to0$$ 时的增益为 1，在 $$\omega\to\infty$$ 时趋于 0。高通的两个极限对调。

### RLC 谐振、带通与带阻

串联 RLC 的总阻抗为

$$
Z=R+j\left(\omega L-\frac{1}{\omega C}\right).
$$

在 $$\omega_0=1/\sqrt{LC}$$ 时，电抗抵消，总阻抗为 $$R$$。固定输入电压幅值时，电流幅值在这里最大。若输出取在电阻两端，电压增益在谐振处达到 1，低频和高频两端均趋向 0，形成**带通**。若输出取在串联 LC 组合的两端，两者电压在谐振处抵消，频率响应形成**带阻**。

当理想 $$R,L,C$$ 三个元件各自并联时，改用总导纳 $$Y=1/R+j(\omega C-1/(\omega L))$$。在相同的 $$\omega_0$$ 处，电纳抵消，端口阻抗幅值达到最大。固定端口电压幅值时，电源电流幅值达到最小。

对输出取电阻的串联带通，半功率点满足 $$\lvert\omega L-1/(\omega C)\rvert=R$$。设低、高两个半功率角频率为 $$\omega_-$$ 和 $$\omega_+$$，分别解两侧条件可得

$$
\Delta\omega=\omega_+-\omega_-=\frac{R}{L},\qquad
\omega_-\omega_+=\omega_0^2,\qquad
Q=\frac{\omega_0}{\Delta\omega}=\frac{\omega_0 L}{R}.
$$

$$Q$$ 越大，通带相对于中心频率越窄。若用 Hz 表示，带宽为 $$\Delta f=\Delta\omega/(2\pi)$$。
