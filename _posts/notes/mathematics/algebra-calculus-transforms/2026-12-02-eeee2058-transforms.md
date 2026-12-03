---
title: Transform Methods | 傅里叶、拉普拉斯与 Z 变换
date: 2026-12-02 00:05:00 +0800
note_order: 20
slug: transform-methods
categories: [Notes, "Mathematics", "Algebra, Calculus & Transforms"]
tags: [notes, eeee2058, engineering-mathematics, fourier-transform, laplace-transform, dft, z-transform]
description: 用连续傅里叶变换分析频谱与频率响应，用单边拉普拉斯变换带入电路初值求暂态，用 DFT 分析有限采样记录，用 Z 变换求解差分方程并把模拟滤波器转成数字滤波器。
math: true
---

这篇笔记整理自我在 UNNC 三年级修读的 **EEEE2058 Modelling: Methods and Tools（H62MMT）** 课程的秋季部分。分析线性电路和数字滤波器时，可以把时域的微分、差分或卷积变成变换域的代数运算。连续傅里叶变换用来分析频谱与频率响应，单边拉普拉斯变换可以带入电路初始条件，DFT 用来分析有限采样记录，Z 变换则用来求解差分方程和分析离散系统的极点。

**快速跳转** · [傅里叶变换](#fourier-transform) · [拉普拉斯变换](#laplace-transform) · [DFT 与 FFT](#dft-fft) · [Z 变换](#z-transform)

## 1. 傅里叶变换 {#fourier-transform}

### 从傅里叶级数到连续频谱

设连续时间周期信号的周期为 $$T_0$$，基波角频率为 $$\omega_0=2\pi/T_0$$。傅里叶级数用基波及其整数倍频率表示波形。三角形式的直流项是 $$a_0/2$$，也就是信号在一个周期内的平均值。对实偶信号，所有正弦项系数为零。对实奇信号，直流项和所有余弦项系数为零。

利用欧拉公式 $$e^{j\theta}=\cos\theta+j\sin\theta$$，可把每一对正弦、余弦项合并成正、负频率的复指数项。选取任意一个完整周期积分，得到

$$
x(t)\sim\sum_{k=-\infty}^{\infty}c_k e^{jk\omega_0t},\qquad
c_k=\frac{1}{T_0}\int_{t_0}^{t_0+T_0} x(t)e^{-jk\omega_0t}\,\mathrm{d}t.
$$

对实信号，$$c_{-k}=c_k^*$$。三角形式与复指数形式之间有 $$c_0=a_0/2$$、$$c_k=(a_k-jb_k)/2$$（$$k>0$$）。

将一个有限时宽的脉冲作周期延拓，再增大周期时，谐波间距 $$\Delta\omega=2\pi/T_0$$ 会逐渐缩小。乘以 $$T_0$$ 的级数系数 $$T_0 c_k$$ 给出单个脉冲频谱在谐波位置的样值。合成级数因此可写成带权重 $$\Delta\omega/(2\pi)$$ 的求和，间距趋零时成为反变换积分。本文统一用角频率记连续傅里叶变换（CTFT）。

$$
X(\omega)=\int_{-\infty}^{\infty}x(t)e^{-j\omega t}\,\mathrm{d}t,\qquad
x(t)=\frac{1}{2\pi}\int_{-\infty}^{\infty}X(\omega)e^{j\omega t}\,\mathrm{d}\omega.
$$

若用普通频率 $$f$$（Hz），则指数改为 $$e^{\mp j2\pi ft}$$，反变换对 $$f$$ 积分，系数 $$1/(2\pi)$$ 被 $$\mathrm{d}\omega=2\pi\,\mathrm{d}f$$ 抵消。对实信号，$$X(-\omega)=X^*(\omega)$$，所以幅度谱关于零频对称。

### 变换性质与通信脉冲

设 $$x(t)\leftrightarrow X(\omega)$$，$$h(t)\leftrightarrow H(\omega)$$。线性组合可逐项变换，其余常用性质如下。

| 时域信号 | 频域表达式 |
| --- | --- |
| 延迟 $$x(t-t_0)$$ | $$e^{-j\omega t_0}X(\omega)$$ |
| 反转 $$x(-t)$$ | $$X(-\omega)$$ |
| 缩放 $$x(t/a)$$，实数 $$a\ne0$$ | $$\lvert a\rvert X(a\omega)$$ |
| 共轭 $$x^*(t)$$ | $$X^*(-\omega)$$ |
| 复指数调制 $$x(t)e^{j\Omega t}$$ | $$X(\omega-\Omega)$$ |
| $$n$$ 阶导数 $$x^{(n)}(t)$$ | $$(j\omega)^n X(\omega)$$，分部积分的边界项消失时 |
| 卷积 $$(x*h)(t)$$ | $$X(\omega)H(\omega)$$ |
| 乘积 $$x(t)h(t)$$ | $$(X*H)(\omega)/(2\pi)$$ |

对偶性质可直接从反变换读出。将 $$X(t)$$ 当作时域函数进行变换，结果为 $$2\pi x(-\omega)$$。

做时移证明时，令 $$\tau=t-t_0$$，即可将 $$e^{-j\omega t_0}$$ 提出积分。做尺度变换时，负的 $$a$$ 会交换积分上下限，因而系数取绝对值。对端点衰减的分段线性脉冲，可先求导，把斜坡写成分段常值，再变换导数。在 $$\omega\ne0$$ 处除以 $$j\omega$$ 得原谱，零频值可单独用脉冲面积求出。

**矩形脉冲。** 幅度为 1、以零点为中心、宽度为 $$T_p$$ 的矩形脉冲，直接积分得到 $$X(\omega)=2\sin(\omega T_p/2)/\omega$$，其中 $$X(0)=T_p$$。非零频率处的首个正零点为 $$2\pi/T_p$$，缩短脉宽会拉宽主瓣。整形可以压低旁瓣，从而减少带外能量。

![不同宽度的矩形脉冲及其频谱，脉冲越窄，频谱主瓣越宽](/assets/notes/mathematics/algebra-calculus-transforms/eeee2058-transforms/pulse-width-and-spectrum.png){: width="580" }

**实数载波调制。** 将信号乘以 $$\cos(\Omega t)$$，会产生两个幅度各为原谱一半的频谱副本，中心分别为 $$\pm\Omega$$。

$$
\mathcal{F}\{x(t)\cos(\Omega t)\}
=\tfrac12 X(\omega-\Omega)+\tfrac12 X(\omega+\Omega).
$$

![实载波调制后的频带分别位于正、负 1 MHz 附近](/assets/notes/mathematics/algebra-calculus-transforms/eeee2058-transforms/am-sidebands.png){: width="610" }

### 阶跃、冲激与线性系统

单位阶跃 $$u(t)$$ 在 $$t<0$$ 时为 0，在 $$t>0$$ 时为 1。连续时间下可约定 $$u(0)=1/2$$。用两个错开的阶跃相减，就能写出宽度为 1 的矩形脉冲 $$u(t)-u(t-1)$$。

![从 t 等于 0 到 t 等于 1 的单位幅度矩形脉冲](/assets/notes/mathematics/algebra-calculus-transforms/eeee2058-transforms/rectangular-pulse.png){: width="290" }

狄拉克冲激 $$\delta(t)$$ 用积分定义。对在 $$t_0$$ 处连续的 $$x(t)$$，有 $$\int_{-\infty}^{\infty}x(t)\delta(t-t_0)\,\mathrm{d}t=x(t_0)$$。例如 $$\int_1^4 t^3\delta(t-2)\,\mathrm{d}t=8$$。由筛选性质可得 $$\mathcal{F}\{\delta(t)\}=1$$。常值信号和阶跃的傅里叶变换在广义函数意义下成立。

$$
\mathcal{F}\{1\}=2\pi\delta(\omega),\qquad
\mathcal{F}\{u(t)\}=\pi\delta(\omega)+\operatorname{PV}\!\left(\frac{1}{j\omega}\right).
$$

这里 $$\operatorname{PV}$$ 表示柯西主值。把信号从负无穷积分到 $$t$$ 相当于与阶跃卷积，因此涉及零频时，要把冲激项一起考虑。

线性时不变系统（LTI）对单位冲激的输出是冲激响应 $$h(t)$$。任意输入 $$x(t)$$ 的零状态输出是 $$y(t)=(x*h)(t)$$，其中

$$
(x*h)(t)=\int_{-\infty}^{\infty}x(\tau)h(t-\tau)\,\mathrm{d}\tau,\qquad
Y(\omega)=X(\omega)H(\omega).
$$

**RLC 电路。** 串联 RLC 电路以电容两端为输出。由 KVL 得 $$v_i=v_o+RC\,v_o'+LC\,v_o''$$。变换后可以直接解出频率响应。

![电阻、电感、电容串联，输出电压取自电容两端](/assets/notes/mathematics/algebra-calculus-transforms/eeee2058-transforms/series-rlc.png){: width="515" }

$$
H(\omega)=\frac{1}{1+j\omega RC-\omega^2 LC}.
$$

对有限能量信号，Parseval 定理给出 $$\int_{-\infty}^{\infty}\lvert x(t)\rvert^2\,\mathrm{d}t=(1/2\pi)\int_{-\infty}^{\infty}\lvert X(\omega)\rvert^2\,\mathrm{d}\omega$$。例如单位增益理想低通的截止角频率为 $$0.3\,\mathrm{rad/s}$$ 时，输出信号能量可直接在 $$[-0.3,0.3]$$ 上对 $$\lvert X(\omega)\rvert^2/(2\pi)$$ 积分。

**用 Parseval 求积分。** 宽度为 2 的单位矩形脉冲 $$u(t+1)-u(t-1)$$ 的变换是 $$2\sin\omega/\omega$$。时域能量为 2，于是

$$
2=\frac{1}{2\pi}\int_{-\infty}^{\infty}\frac{4\sin^2\omega}{\omega^2}\,\mathrm d\omega
\quad\Rightarrow\quad
\int_{-\infty}^{\infty}\Bigl(\frac{\sin x}{x}\Bigr)^2\mathrm dx=\pi.
$$

同理，令反变换中的 $$t=0$$，或令正变换中的 $$\omega=0$$，常能直接求出某个看似困难的定积分。

**用冲激响应与卷积解微分方程。** 对 $$y''+3y'+2y=x(t)$$，令输入为 $$\delta(t)$$，由导数性质得 $$H(\omega)=1/[(j\omega)^2+3j\omega+2]=1/(j\omega+1)-1/(j\omega+2)$$，所以 $$h(t)=(e^{-t}-e^{-2t})u(t)$$。注意保留 $$u(t)$$，否则冲激响应不因果。输入 $$x(t)=e^{t}$$ 时，

$$
y(t)=\int_0^{\infty}(e^{-\tau}-e^{-2\tau})e^{t-\tau}\,\mathrm d\tau
=e^t\Bigl(\tfrac12-\tfrac13\Bigr)=\frac{e^t}{6}.
$$

代回检验：$$\tfrac16+\tfrac36+\tfrac26=1$$。$$e^t$$ 没有通常意义下的傅里叶变换，这里用的是时域卷积，而不是频域相乘。

## 2. 拉普拉斯变换 {#laplace-transform}

### 单边变换与初始条件

求开关动作后的暂态时，常把开关动作记为 $$t=0$$。这里从 $$0^-$$ 取下限，保留原点处的冲激和切换前的初始值。令 $$s=\sigma+j\omega$$，单边拉普拉斯变换为

$$
X(s)=\mathcal{L}\{x(t)\}=\int_{0^-}^{\infty}x(t)e^{-st}\,\mathrm{d}t.
$$

$$\sigma$$ 控制指数权重。使积分收敛的 $$s$$ 构成收敛域（ROC）。对于因果信号，若虚轴属于收敛域，令 $$s=j\omega$$ 就得到它的连续傅里叶变换。例如 $$e^{-at}u(t)\leftrightarrow 1/(s+a)$$ 的收敛域为 $$\operatorname{Re}s>-a$$。当 $$a>0$$ 时，它的傅里叶变换是 $$1/(a+j\omega)$$。

| 因果信号或运算 | 单边拉普拉斯变换 |
| --- | --- |
| 单位冲激 $$\delta(t)$$ | $$1$$ |
| 单位阶跃 $$u(t)$$ | $$1/s$$ |
| 导数 $$x'(t)$$ | $$sX(s)-x(0^-)$$ |
| 二阶导数 $$x''(t)$$ | $$s^2X(s)-sx(0^-)-x'(0^-)$$ |
| 从零积累的积分 $$\int_{0^-}^t x(\tau)\,\mathrm{d}\tau$$ | $$X(s)/s$$ |
| 因果信号延迟 $$x(t-t_0)$$，$$t_0\ge0$$ | $$e^{-st_0}X(s)$$ |
| 正比例缩放 $$x(t/a)$$，$$a>0$$ | $$aX(as)$$ |
| 共轭 $$x^*(t)$$ | $$X^*(s^*)$$ |
| 指数加权 $$e^{-at}x(t)$$ | $$X(s+a)$$ |
| 因果卷积 $$\int_0^t x(\tau)h(t-\tau)\,\mathrm{d}\tau$$ | $$X(s)H(s)$$ |

导数的变换来自分部积分。无穷远的边界项在收敛条件下消失，$$0^-$$ 端留下初始值。对更高阶的导数，反复应用此式即可。

### RC 电路的阶跃响应

串联电阻、并联电容构成一阶 RC 低通。若开关动作前的电容电压为 $$V_0$$，由 $$RC\,v_o'+v_o=v_i$$ 得

![一阶 RC 低通，输出取自电容两端](/assets/notes/mathematics/algebra-calculus-transforms/eeee2058-transforms/rc-low-pass.png){: width="435" }

$$
V_o(s)=\frac{V_i(s)+RC\,V_0}{1+sRC}.
$$

在零初始条件下，传递函数为 $$H(s)=1/(1+sRC)$$。若输入为幅度 $$A$$ 的阶跃，则 $$V_i(s)=A/s$$，记 $$\tau=RC$$，有

$$
V_o(s)=\frac{A}{s}+\frac{V_0-A}{s+1/\tau},\qquad
v_o(t)=A+(V_0-A)e^{-t/\tau}\quad(t\ge0).
$$

代入 $$t=0^+$$ 得到 $$V_0$$，令 $$t\to\infty$$ 得到 $$A$$。分析含储能元件的电路时，可以用下表把初始条件写进 KCL 或 KVL。电流参考方向均取流入元件电压正端。

| 元件 | $$s$$ 域关系 | 零初值阻抗 |
| --- | --- | --- |
| 电阻 | $$V(s)=RI(s)$$ | $$R$$ |
| 电感 | $$V(s)=sLI(s)-L i(0^-)$$ | $$sL$$ |
| 电容 | $$I(s)=sCV(s)-C v(0^-)$$ | $$1/(sC)$$ |

例如，电容也可写成 $$V(s)=I(s)/(sC)+v(0^-)/s$$，等效为阻抗和表示初始电压的串联电压源。

### 传递函数、极点与反馈

零初始条件下，传递函数 $$H(s)=Y(s)/X(s)$$ 是冲激响应的拉普拉斯变换。对于有理传递函数，约分后的分母根称为极点，分子根称为零点。单实极点 $$s=p$$ 对应指数模态 $$e^{pt}$$，一对共轭极点 $$s=-a\pm j\Omega$$ 对应以 $$e^{-at}$$ 为包络的振荡。对因果有理系统，输入输出（BIBO）稳定要求传递函数的所有极点严格位于左半平面。虚轴上的单极点对应持续振荡或常值模态，冲激响应无法满足绝对可积条件。

![衰减余弦在 s 平面上有一对位于左半平面的共轭极点](/assets/notes/mathematics/algebra-calculus-transforms/eeee2058-transforms/laplace-poles.png){: width="310" }

对前向通道 $$A(s)$$、反馈通道 $$B(s)$$ 的负反馈系统，$$Y=A(X-BY)$$，于是

$$
\frac{Y(s)}{X(s)}=\frac{A(s)}{1+A(s)B(s)}.
$$

![负反馈框图，反馈通道 B 的输出从输入中减去再进入 A](/assets/notes/mathematics/algebra-calculus-transforms/eeee2058-transforms/negative-feedback.png){: width="615" }

将闭环传递函数化成有理式，再检查极点。若问题还涉及内部稳定性，需要另外检查被代数约去的模态。

### 反变换与初值、终值定理

有理式常用部分分式反变换。若分子次数大于或等于分母次数，先做多项式长除法。对单极点 $$p$$，对应 $$1/(s-p)$$ 的系数可用遮盖法（cover-up method）求得。

$$
C_p=\lim_{s\to p}(s-p)X(s),\qquad
\mathcal{L}^{-1}\!\left\{\frac{C_p}{s-p}\right\}=C_p e^{pt}u(t).
$$

对 $$m$$ 重极点，应保留从 $$(s-p)^{-1}$$ 到 $$(s-p)^{-m}$$ 的各项。因果反变换中，第 $$k$$ 次幂项对应 $$t^{k-1}e^{pt}u(t)/(k-1)!$$ 乘以该项系数。

- **初值定理**。信号具有有限右极限且原点无冲激项时，$$x(0^+)=\lim_{s\to+\infty}sX(s)$$。例如 $$X(s)=(s+6)/[(2s+3)(s+4)]$$，因此 $$x(0^+)=1/2$$。
- **终值定理**。对有理 $$X(s)$$，若 $$sX(s)$$ 的所有极点严格位于左半平面，则 $$\lim_{t\to\infty}x(t)=\lim_{s\to0}sX(s)$$。例如 $$X(s)=(3s+2)/[s(s+5)]$$，乘以 $$s$$ 并约分后只剩极点 $$-5$$，得到终值 $$2/5$$。

#### 例题 · 部分分式与反馈系统
{: #laplace-examples }

**分子次数等于分母次数。** $$V(s)=s^2/[(s+1)(s+2)]$$ 先长除得 $$1-(3s+2)/[(s+1)(s+2)]$$，再用遮盖法：

$$
V(s)=1+\frac{1}{s+1}-\frac{4}{s+2},\qquad
v(t)=\delta(t)+(e^{-t}-4e^{-2t})u(t).
$$

长除得到的常数对应原点处的冲激，不能丢。

**二阶欠阻尼项。** 若某电路的输出为 $$V_L(s)=10/(s^2+2s+2)$$，配方得 $$10/[(s+1)^2+1]$$，查表 $$\omega/[(s+a)^2+\omega^2]\leftrightarrow e^{-at}\sin\omega t$$，得 $$v_L(t)=10e^{-t}\sin t$$。用标准形 $$\omega_0^2=2$$、$$\zeta=1/\sqrt2$$ 检查：衰减率 $$\zeta\omega_0=1$$，阻尼振荡角频率 $$\omega_0\sqrt{1-\zeta^2}=1$$。

**含参数的反馈系统。** 前向通道 $$A(s)=s+1$$、反馈通道 $$B(s)=k$$，输入单位阶跃：

$$
V_o(s)=\frac{s+1}{1+k(s+1)}\cdot\frac1s
=\frac{1}{1+k}\Bigl(\frac1s+\frac{1}{ks+1+k}\Bigr),\qquad
v_o(t)=\frac{1}{1+k}\Bigl(1+\frac1k e^{-\frac{1+k}{k}t}\Bigr).
$$

闭环极点在 $$s=-(1+k)/k$$。稳定要求它位于左半平面，即 $$(1+k)/k>0$$，也就是 $$k>0$$ 或 $$k<-1$$。

> 课程练习卷参考答案在上述几题中有三处错误：二阶题写成 $$14.14e^{-t}\sin(t/\sqrt2)$$，误把 $$\omega_0$$ 当作阻尼振荡频率，正确结果是 $$10e^{-t}\sin t$$；反馈题写成“$$k>-1$$ 时稳定”，但 $$-1<k<0$$ 时极点为正，系统不稳定；第 3 题双线性变换的结果见下文 [RLC 低通的数字化](#bilinear-rlc)。
{: .prompt-warning }

## 3. 离散傅里叶变换与 FFT {#dft-fft}

### 先区分信号和频谱的形式

连续或离散描述时间变量，周期或非周期描述波形是否重复。这两个性质共同决定频域表示。

| 方法 | 时域对象 | 频域表示 |
| --- | --- | --- |
| 傅里叶级数（FS） | 连续时间周期信号 | 离散谐波系数，频率为基波的整数倍 |
| 连续傅里叶变换（CTFT） | 连续时间非周期信号 | 连续频率变量，通常非周期 |
| 离散时间傅里叶变换（DTFT） | 一般离散时间序列 | 连续数字角频率，频谱以 $$2\pi$$ 为周期 |
| 离散傅里叶变换（DFT） | 长度为 $$N$$ 的采样记录，可作周期延拓 | $$N$$ 个等间隔频点，对频点索引作周期延拓时周期为 $$N$$ |

DFT 和逆 DFT（IDFT）的一组常用定义为

$$
X[k]=\sum_{n=0}^{N-1}x[n]e^{-j2\pi kn/N},\qquad
x[n]=\frac{1}{N}\sum_{k=0}^{N-1}X[k]e^{j2\pi kn/N}.
$$

两边的有效索引均为 $$0,\ldots,N-1$$。把记录外的样本视为零时，DFT 等于在 $$\theta_k=2\pi k/N$$ 上对该有限序列的 DTFT 取样。

### 采样率、频点间距与混叠

采样间隔为 $$T_s$$、采样率为 $$f_s=1/T_s$$ 时，$$N$$ 点对应的 DFT 周期为 $$T_{\mathrm{obs}}=NT_s$$，虽然首、末样本的时刻差只有 $$(N-1)T_s$$。频点间距为

$$
\Delta f=\frac{1}{T_{\mathrm{obs}}}=\frac{f_s}{N},\qquad f_k=k\Delta f.
$$

频率以 $$f_s$$ 为周期，在双边谱中，$$k>N/2$$ 的频点通常标成 $$(k-N)\Delta f$$。对实信号，正负频点共轭配对。取偶数 $$N$$ 的单边幅度谱时，内侧频点用 $$2\lvert X[k]\rvert/N$$，直流和奈奎斯特频点用 $$\lvert X[k]\rvert/N$$。这里假定未另加窗。

对最高频率为 $$f_{\max}$$ 的低通信号，选 $$f_s>2f_{\max}$$，可以避免频谱副本重叠。实际采样前可用模拟低通限制带宽。采样后发生的混叠会让本来不同的连续频率落在同一离散频率上。

**例。** 以 $$1\,\mathrm{kHz}$$ 采样 1000 点，$$\Delta f=1\,\mathrm{Hz}$$。幅度为 1 的 $$50\,\mathrm{Hz}$$ 余弦在 1 秒记录内有 50 个完整周期，其双边幅度谱在 $$k=50$$ 与 $$950$$ 处各有一条谱线。$$950$$ 对应 $$-50\,\mathrm{Hz}$$。若原频率为 $$50.5\,\mathrm{Hz}$$，有限记录跨越半个额外周期，峰值会分散到邻近频点。

### 谱泄漏、加窗与 FFT

截取有限记录相当于在时域乘以窗口。单频分量恰好落在 DFT 的整数频点上时，矩形窗的其他频点落在该分量的谱零点。偏离整数频点时，会出现谱泄漏。Hann 等窗口可降低旁瓣，代价是主瓣更宽，做幅度估计时还要考虑窗口的相干增益。零填充能加密频谱的取样点，区分相近频率主要取决于记录时长和窗口主瓣宽度。

![有限长度采样记录的 DFT，幅度谱能量分布在多个相邻频点](/assets/notes/mathematics/algebra-calculus-transforms/eeee2058-transforms/dft-spectral-leakage.png){: width="590" }

**DFT 参数怎样选。** 要求更细的频率分辨率，就延长记录时间 $$T_{\mathrm{obs}}$$；要求分析更高的频率，就缩短采样间隔（$$f_{\max}=f_s/2=1/(2T_s)$$）。两者都会增加样本数 $$N=T_{\mathrm{obs}}/T_s$$。

FFT 是计算同一个 DFT 的算法。直接实现的运算量级是 $$O(N^2)$$，基 2 FFT 递归分解后为 $$O(N\log_2 N)$$。基 2 分解要求 $$N$$ 为 2 的幂，混合基等实现支持其他长度。以 $$N=1024$$ 为例，直接求和的 $$N^2$$ 项和基 2 分解的 $$N\log_2 N$$ 分别是 1,048,576 和 10,240，这两个数可用来比较增长量级。若 1024 点 FFT 用时 1 s，4096 点约需 $$\frac{4096\times12}{1024\times10}\approx4.8$$ s。

基 2 FFT 的推导：把求和拆成偶数样本和奇数样本两部分，

$$
X[k]=\sum_{n=0}^{N/2-1}x[2n]e^{-j2\pi kn/(N/2)}
+e^{-j2\pi k/N}\sum_{n=0}^{N/2-1}x[2n+1]e^{-j2\pi kn/(N/2)}
=E[k]+W_N^kO[k],
$$

两部分各是一个 $$N/2$$ 点 DFT，且以 $$N/2$$ 为周期，只需算一半的值，计算量减半。反复拆分直到 1 点 DFT（就是样本本身），再自底向上合并。输入需要按位反序重新排列，正是这一递归拆分的结果。

## 4. Z 变换 {#z-transform}

### 序列、收敛域与差分方程

对因果序列 $$x[n]$$，令 $$u[n]=1$$（$$n\ge0$$），其余为零。单边 Z 变换定义为

$$
X(z)=\mathcal{Z}\{x[n]\}=\sum_{n=0}^{\infty}x[n]z^{-n}.
$$

单位样值序列 $$\delta[n]$$ 仅在 $$n=0$$ 为 1，变换为 1。用等比级数可求 $$a^n u[n]\leftrightarrow z/(z-a)$$，收敛条件为 $$\lvert z\rvert>\lvert a\rvert$$。令 $$a=1$$ 即得到单位阶跃 $$u[n]\leftrightarrow z/(z-1)$$。

| 序列或运算 | Z 域表达式 |
| --- | --- |
| 因果序列延迟 $$x[n-m]$$，$$m\ge0$$ | $$z^{-m}X(z)$$ |
| 指数加权 $$b^n x[n]$$，$$b\ne0$$ | $$X(z/b)$$ |
| 乘以样本时刻 $$nT_s\,x[n]$$ | $$-T_s z\,\mathrm{d}X(z)/\mathrm{d}z$$ |
| 因果卷积 $$y[n]=\sum_{k=0}^n x[k]h[n-k]$$ | $$Y(z)=X(z)H(z)$$ |

利用指数加权和线性，可求数字角频率为 $$\theta=\omega T_s$$ 的因果余弦序列。

$$
\mathcal{Z}\{\cos(n\theta)u[n]\}
=\tfrac12\frac{z}{z-e^{j\theta}}+\tfrac12\frac{z}{z-e^{-j\theta}}
=\frac{1-z^{-1}\cos\theta}{1-2z^{-1}\cos\theta+z^{-2}},\qquad \lvert z\rvert>1.
$$

用时刻加权性质可求斜坡序列 $$nT_s u[n]$$ 的 Z 变换。对 $$z/(z-1)$$ 求导并乘以 $$-T_s z$$，得到 $$T_s z/(z-1)^2$$，收敛域为 $$\lvert z\rvert>1$$。

**一阶差分例题。** 设 $$y[n]-a y[n-1]=x[n]$$，输入为单位阶跃，初始静止。变换后得到 $$H(z)=Y(z)/X(z)=1/(1-a z^{-1})$$，所以 $$h[n]=a^n u[n]$$。卷积给出的阶跃响应是等比和。当 $$a\ne1$$ 时，$$y[n]=(1-a^{n+1})/(1-a)$$。当 $$a=1$$ 时，$$y[n]=n+1$$。这两个表达式均适用于 $$n\ge0$$。若初始值 $$y[-1]$$ 非零，则变换 $$y[n-1]$$ 时要加上该值，结果为 $$z^{-1}Y(z)+y[-1]$$。类似地，前移一位给出 $$z[Y(z)-y[0]]$$。

**用级数求 Z 变换。** 冲激响应 $$\{1,\tfrac1{2!},\tfrac1{3!},\tfrac1{4!},\dots\}$$ 的 Z 变换为

$$
\sum_{n\ge0}\frac{z^{-n}}{(n+1)!}
=z\sum_{m\ge1}\frac{z^{-m}}{m!}
=z\bigl(e^{1/z}-1\bigr).
$$

遇到这类题，先把通项写出来，再和熟悉的幂级数（等比级数、指数级数）对齐指标。

### 单位圆与稳定性

Z 变换写成 $$z=r e^{j\theta}$$ 后，$$r$$ 控制径向权重，$$\theta$$ 表示数字角频率。当单位圆属于收敛域时，代入 $$z=e^{j\theta}$$ 得到 DTFT。因果有理系统的收敛域位于最外层极点之外，因此 BIBO 稳定要求所有传递函数极点严格位于单位圆内。上面的一阶系统在 $$\lvert a\rvert<1$$ 时满足这一条件。

![Z 平面上的单位圆与一个位于实轴内侧的极点](/assets/notes/mathematics/algebra-calculus-transforms/eeee2058-transforms/z-plane-unit-circle.png){: width="280" }

### 从连续模型到数字滤波器

将连续指数模态 $$e^{st}$$ 按间隔 $$T_s$$ 采样，得到 $$(e^{sT_s})^n$$，所以对应的离散模态极点为 $$z=e^{sT_s}$$。连续左半平面映到单位圆内，虚轴映到单位圆上。对满足收敛条件的因果信号 $$v(t)$$，以 $$V_{T_s}(z)$$ 表示其采样序列的 Z 变换，单边拉普拉斯变换可由黎曼和极限得到。

$$
\mathcal{L}\{v(t)\}=\lim_{T_s\to0^+}T_s V_{T_s}(e^{sT_s}).
$$

例如 $$v(t)=e^{-7t}u(t)$$，有 $$T_s V_{T_s}(e^{sT_s})=T_s/[1-e^{-(s+7)T_s}]$$，极限为 $$1/(s+7)$$，其中 $$\operatorname{Re}s>-7$$。

**梯形积分与双线性变换。** 对 $$y'(t)+4y(t)=x(t)$$ 在相邻两个采样时刻间积分，用梯形公式近似两项的积分，得到

$$
\begin{aligned}
y[n]-y[n-1]+2T_s\big(y[n]+y[n-1]\big)
&\approx \tfrac{T_s}{2}\big(x[n]+x[n-1]\big),\\
y[n]&=\frac{1-2T_s}{1+2T_s}y[n-1]
+\frac{T_s}{2(1+2T_s)}\big(x[n]+x[n-1]\big).
\end{aligned}
$$

求模拟滤波器的数字近似模型时，同样的梯形法给出双线性代换 $$s=(2/T_s)(1-z^{-1})/(1+z^{-1})$$。例如对 $$H(s)=1/(1+sRC)$$，令 $$\alpha=2RC/T_s$$，有

$$
H(z)=\frac{1+z^{-1}}{(1+\alpha)+(1-\alpha)z^{-1}},\qquad
y[n]=\frac{x[n]+x[n-1]-(1-\alpha)y[n-1]}{1+\alpha}.
$$

离散极点为 $$(\alpha-1)/(\alpha+1)$$。当 $$R,C,T_s>0$$ 时它在单位圆内，且 $$H(1)=1$$，保留了原 RC 低通的直流增益。双线性变换还会使频率按 $$\omega=(2/T_s)\tan(\theta/2)$$ 非线性映射。需要对齐指定的数字截止频率时，按此关系计算对应的模拟设计频率。

**RLC 低通的数字化。**
{: #bilinear-rlc }

对 $$H(s)=1/(LCs^2+RCs+1)$$ 代入双线性变换，同乘 $$T_s^2(1+z^{-1})^2$$：

$$
H(z)=\frac{T_s^2(1+2z^{-1}+z^{-2})}
{(4LC+2RCT_s+T_s^2)-(8LC-2T_s^2)z^{-1}+(4LC-2RCT_s+T_s^2)z^{-2}}.
$$

记分母三个系数为 $$a_0$$、$$-a_1$$、$$a_2$$，差分方程为

$$
a_0y[n]=T_s^2\bigl(x[n]+2x[n-1]+x[n-2]\bigr)+a_1y[n-1]-a_2y[n-2].
$$

检查直流增益：令 $$z=1$$，分子为 $$4T_s^2$$，分母为 $$4T_s^2$$，$$H(1)=1$$，与模拟低通一致。课程练习卷答案把分子写成 $$1-2z^{-1}+z^{-2}$$（那是高通的形式），并把 $$z^{-1}$$ 系数写成 $$-(8LC+2T_s^2)$$，两处都应按上式改正。

**抗混叠滤波器。** 频率相差 $$2\pi/T_s$$ 整数倍的正弦，采样后的 Z 变换完全相同，无法区分。所以采样前要用模拟低通把所有分量限制在 $$\omega T_s<\pi$$（即低于 $$f_s/2$$）以内，截止频率通常取在信号最高有用频率之上、$$f_s/2$$ 之下。
