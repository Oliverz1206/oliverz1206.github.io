---
title: Calculus & Fourier Series | 信号、微积分与傅里叶级数
date: 2026-12-01 00:04:00 +0800
note_order: 10
slug: signals-and-fourier-series
categories: [Notes, "Mathematics", "Algebra, Calculus & Transforms"]
tags: [notes, eeee1037, engineering-mathematics, calculus, fourier-series, signal processing]
description: 从正弦信号和指数衰减出发，整理导数、积分、可分离微分方程与傅里叶级数，并用谐波分析滤波后的周期波形。
math: true
---

这篇笔记整理自我在 UNNC 二年级修读的 **EEEE1037 Engineering Mathematics** 课程秋季的“信号与系统”部分。研究一个电压信号时，可用导数求瞬时变化率，用积分求一段时间内的累积量，用傅里叶级数找出周期波形所含的谐波。下面依次整理这三类计算。相量、阻抗和具体滤波电路见[网络分析与无源滤波器]({% link _posts/notes/circuits-electronics/circuit-analysis/2026-12-01-network-analysis-and-filters.md %})。

画波形和用符号计算求导的代码见 [MATLAB 教程与练习]({% link _posts/notes/programming/matlab/2026-12-02-matlab-tutorial-notes.md %})。

## 1.1 信号、函数与变量

用 $$x(t)$$ 表示连续时间信号，其中 $$t$$ 是自变量，$$x(t)$$ 是某一时刻的信号值。先确定定义域，再判断波形是否连续、是否周期，以及关于所选时间原点是否对称。对称性会直接简化后面的傅里叶积分。

- **周期**。若对所有 $$t$$ 都有 $$x(t+T)=x(t)$$，则 $$T>0$$ 是一个周期。存在最小正周期时，把它记作 $$T_0$$。
- **偶对称和奇对称**。在关于原点对称的定义域上，偶函数满足 $$x(-t)=x(t)$$，奇函数满足 $$x(-t)=-x(t)$$。
- **连续**。在 $$t_0$$ 处，连续要求 $$\lim_{t\to t_0}x(t)=x(t_0)$$。连续函数仍可能有尖点，例如 $$x(t)=\lvert t\rvert$$ 在原点不可导。

正弦信号和指数衰减分别用来描述振荡与暂态。

$$
x(t)=A\cos(\omega_0 t+\phi),\qquad
\omega_0=2\pi f_0=\frac{2\pi}{T_0}
$$

其中 $$A$$ 是峰值幅度，$$\phi$$ 是初相位，$$f_0$$ 用 Hz 表示，$$\omega_0$$ 用 rad/s 表示。指数衰减 $$x(t)=A e^{-t/\tau}$$ 的时间常数是 $$\tau$$。经过一个时间常数，幅值剩下初值的 $$e^{-1}$$，约为 36.8%。

- **模与极限**。$$\lvert x(t)\rvert$$ 把负值翻到上方，全波整流就是取模。研究 $$t\to\infty$$ 或接近间断点时的行为用极限，例如 $$\lim_{t\to\infty}Ae^{-t/\tau}=0$$ 说明暂态最终消失。
- **对数刻度**。数值跨越几个数量级时（如频率响应），用对数坐标或分贝作图，乘法关系变成加法，幂律关系变成直线。

理想线性放大 $$y(t)=k x(t)$$ 会缩放波形。若放大器还有与 $$x^2(t)$$ 成比例的项，单频余弦经过平方会产生直流和二次谐波。调制也会改变频谱，例如以角频率 $$\omega_c$$ 的载波乘以角频率 $$\omega_m$$ 的低频余弦，会得到和频与差频两项。

$$
\cos(\omega_m t)\cos(\omega_c t)
=\tfrac12\cos((\omega_c+\omega_m)t)+\tfrac12\cos((\omega_c-\omega_m)t)
$$

## 1.2 导数、极值与近似

导数是割线斜率在时间差趋近零时的极限。对电压 $$v(t)$$ 求导，结果的单位是 V/s。

$$
x'(t)=\lim_{h\to0}\frac{x(t+h)-x(t)}{h}
$$

| 表达式 | 求导规则 |
| --- | --- |
| $$t^n$$ | $$nt^{n-1}$$，在导数存在的定义域内使用 |
| $$e^{at}$$、$$\ln t$$ | $$ae^{at}$$、$$1/t$$，其中 $$\ln t$$ 要求 $$t>0$$ |
| $$\sin t$$、$$\cos t$$ | $$\cos t$$、$$-\sin t$$，角度用弧度 |
| $$u(t)v(t)$$ | $$u'v+uv'$$ |
| $$u(t)/v(t)$$ | $$(u'v-uv')/v^2$$，要求 $$v\ne0$$ |
| $$g(u(t))$$ | $$g'(u(t))u'(t)$$ |

**由电容电压求电流。** 电流参考方向取流入电压正端时，$$i_C=C\,\mathrm{d}v_C/\mathrm{d}t$$。若 $$C=5\,\mu\mathrm{F}$$、$$v_C(t)=5\cos(100\pi t)\,\mathrm{V}$$，则

$$
i_C(t)=-2.5\pi\sin(100\pi t)\,\mathrm{mA}.
$$

若题目把流出正端定义为正方向，则将结果反号。

求极值时，先找区间内部满足 $$x'(t)=0$$ 或导数不存在的点。对驻点，$$x''>0$$ 表示局部极小，$$x''<0$$ 表示局部极大。若 $$x''=0$$，可检查 $$x'$$ 在点两侧的符号。求闭区间上的最大值、最小值时，还要比较端点。

在某个工作点附近，可用 Taylor 展开保留低阶项。例如当 $$\lvert h\rvert\ll 1$$ 时，$$e^{-h}=1-h+h^2/2+O(h^3)$$。令 $$h=t/\tau$$ 就得到指数暂态在 $$t=0$$ 附近的近似。

## 1.3 积分与累积量

定积分把区间内短片段的贡献累加起来。若 $$F'=f$$ 且 $$f$$ 连续，则 $$\int_a^b f(t)\,\mathrm{d}t=F(b)-F(a)$$。积分带符号。求两条曲线之间的几何面积时，先找交点并分段，每段积的是上方函数减下方函数。

| 积分方法 | 何时使用 |
| --- | --- |
| 换元积分 | 被积式有复合函数以及其内层导数时，令 $$u=g(t)$$。定积分同时把上下限换成 $$g(a)$$ 和 $$g(b)$$。 |
| 分部积分 | 被积式是乘积，且对其中一个因子求导会简化时，用 $$\int u\,\mathrm{d}v=uv-\int v\,\mathrm{d}u$$。 |
| 二重积分 | 先画积分域。对 $$y$$ 先积分时，用固定 $$x$$ 的竖切片写内层上下限。换序时用横切片重新写边界。 |

**电荷与电容放电。** 若 $$q(t)$$ 是带符号电荷且 $$i=\mathrm{d}q/\mathrm{d}t$$，则 $$q(b)-q(a)=\int_a^b i(t)\,\mathrm{d}t$$。无源 RC 放电中，按流入电容正端的方向写电流，得到

$$
C\frac{\mathrm{d}v}{\mathrm{d}t}=-\frac{v}{R}.
$$

这是可分离微分方程。对非零解，把含 $$v$$ 的项移到一边、含 $$t$$ 的项移到另一边，积分得到 $$\ln\lvert v\rvert=-t/(RC)+K$$。代入 $$v(0)=V_0$$ 后得到 $$v(t)=V_0 e^{-t/(RC)}$$。另检查分离变量时除掉的 $$v=0$$，它对应 $$V_0=0$$ 的平衡解。

**三角区域上的二重积分。** 对 $$0\le y\le x\le1$$，竖切片的范围是 $$0\le x\le1$$、$$0\le y\le x$$。横切片的范围是 $$0\le y\le1$$、$$y\le x\le1$$。两种次序给出相同结果。

$$
\int_0^1\int_0^x x\,\mathrm{d}y\,\mathrm{d}x
=\int_0^1\int_y^1 x\,\mathrm{d}x\,\mathrm{d}y=\frac13.
$$

## 1.4 傅里叶级数与谐波响应

### 从波形求频谱

设实周期信号 $$x(t)$$ 的周期为 $$T$$，基本角频率为 $$\omega_0=2\pi/T$$。用三角级数表示时，直流分量为 $$a_0/2$$，第 $$n$$ 次谐波位于 $$n\omega_0$$。

$$
x(t)\sim \frac{a_0}{2}+\sum_{n=1}^{\infty}
\big[a_n\cos(n\omega_0t)+b_n\sin(n\omega_0t)\big]
$$

$$
a_n=\frac{2}{T}\int_{t_0}^{t_0+T}x(t)\cos(n\omega_0t)\,\mathrm{d}t
\quad(n\ge0),\qquad
b_n=\frac{2}{T}\int_{t_0}^{t_0+T}x(t)\sin(n\omega_0t)\,\mathrm{d}t
\quad(n\ge1).
$$

积分可以选任意一个完整周期。若函数为偶函数，则所有 $$b_n$$ 为零。若为奇函数，则所有 $$a_n$$ 为零。分析奇偶性时，积分选 $$[-T/2,T/2]$$，可将偶被积函数的积分化为两倍的半周期积分。

**占空比 50% 的方波。** 取 $$x(t)=1$$ 于 $$0<t<T/2$$，$$x(t)=0$$ 于 $$-T/2<t<0$$，再作周期延拓。平均值为 $$1/2$$，$$a_n=0$$（$$n\ge1$$），而

$$
b_n=\frac{2}{T}\int_0^{T/2}\sin(n\omega_0t)\,\mathrm{d}t
=\frac{1-(-1)^n}{\pi n}.
$$

因此方波包含直流和奇次谐波，奇次谐波的幅值为 $$2/(\pi n)$$。对这里的分段常数波形，级数在跳变处收敛到两侧极限的平均值 $$1/2$$。有限项近似在跳变附近会出现 Gibbs 振荡。

Parseval 定理可把实信号的均方值分解到各次谐波。若 $$x$$ 是电阻两端的电压，均方值除以该电阻就是平均功率。

$$
\frac{1}{T}\int_{t_0}^{t_0+T}x^2(t)\,\mathrm{d}t
=\frac{a_0^2}{4}+\frac12\sum_{n=1}^{\infty}(a_n^2+b_n^2).
$$

### 从输入频谱求输出

复指数形式把第 $$n$$ 次谐波写成 $$c_n e^{jn\omega_0t}$$，其中 $$j^2=-1$$。

$$
c_n=\frac{1}{T}\int_{t_0}^{t_0+T}x(t)e^{-jn\omega_0t}\,\mathrm{d}t,
\qquad
x(t)\sim\sum_{n=-\infty}^{\infty}c_n e^{jn\omega_0t}.
$$

实信号满足 $$c_{-n}=c_n^*$$。对稳定线性时不变系统，在稳态将每一项乘以该频率的响应即可得到输出系数。

$$
c_n^{\mathrm{out}}=H(jn\omega_0)c_n^{\mathrm{in}}.
$$

例如串联 RC 低通在电容两端取输出，$$H(j\omega)=1/(1+j\omega RC)$$。输入上面的方波时，直流保持为 $$1/2$$，每个奇次谐波的幅值乘以 $$1/\sqrt{1+(n\omega_0RC)^2}$$，相位再减去 $$\arctan(n\omega_0RC)$$。若 $$\omega_0 RC=1$$，基波保留原幅度的 $$1/\sqrt{2}$$，三次谐波保留 $$1/\sqrt{10}$$，所以输出比输入平滑。
