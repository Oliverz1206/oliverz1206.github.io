---
title: RF Circuits | 传输线、S 参数与微带滤波器
date: 2026-12-02 00:01:00 +0800
note_order: 30
slug: rf-circuits
categories: [Notes, "Signals & Communications", "RF & Microwave"]
tags: [notes, eeee3102, rf, transmission-lines, smith-chart, s-parameters, microstrip-filter]
description: 从分布参数模型推导传输线的特性阻抗、反射系数和输入阻抗，用 Smith 图完成单支节匹配；再用 S 参数描述多端口网络与定向耦合器，区分转换增益、可用增益和工作增益，用 Rollett 判据判断稳定性，再把 Butterworth 原型变换为阶跃阻抗微带低通滤波器，并整理反馈与负阻振荡器和三阶互调。
math: true
---

这篇笔记整理自我在 UNNC 四年级修读的 **EEEE3102 Analogue Electronics** 课程的射频部分。频率升高到导线长度与波长相当时，电压和电流沿线变化，必须把导线当作分布参数的传输线：负载不匹配会产生反射，一段线又能把负载阻抗变换成源希望看到的值。在微波频段，电压和电流难以直接测量，网络改用入射波与反射波之比——S 参数——来描述，由此计算放大器在不同匹配下的增益、判断它会不会自激，并把低频的 LC 滤波器原型变成微带电路。低频放大器的设计见[晶体管放大器篇]({% link _posts/notes/circuits-electronics/analogue-circuits/2026-12-02-eeee3102-transistor-amplifiers.md %})。

## 传输线与阻抗匹配
{: #transmission-lines }
### 从集总参数到传播模型

当互连长度占导波波长的比例不可忽略时，沿线电压和电流会随位置变化。在微带线中，导波波长通常短于自由空间波长。集总元件也会受寄生参数影响，例如电容的串联寄生电感导致自谐振，谐振以上可能呈感性。应结合工作频率判断用集总模型还是分布模型。

设传输线单位长度参数为 $$R',L',G',C'$$，取时间因子 $$e^{j\omega t}$$：

$$

Z_0=\sqrt{\frac{R'+j\omega L'}{G'+j\omega C'}},
\qquad \gamma=\alpha+j\beta=\sqrt{(R'+j\omega L')(G'+j\omega C')}.

$$

无损线有 $$Z_0=\sqrt{L'/C'}$$、$$v_p=1/\sqrt{L'C'}$$、$$\lambda_g=v_p/f$$。长度为 $$\ell$$ 的线，其电气长度 $$\theta=\beta\ell=2\pi\ell/\lambda_g$$。对实数参考阻抗 $$Z_0$$，负载及距负载 $$\ell$$ 的输入端反射系数分别为

$$

\begin{aligned}
\Gamma_L &= \frac{Z_L-Z_0}{Z_L+Z_0},&
\Gamma_{\mathrm{in}} &= \Gamma_L e^{-2\gamma\ell},\\
\mathrm{VSWR} &= \frac{1+\lvert \Gamma\rvert }{1-\lvert \Gamma\rvert },&
\mathrm{RL}_{\mathrm{dB}} &= -20\log_{10}\lvert \Gamma\rvert .
\end{aligned}

$$

$$\lvert \Gamma\rvert ^2$$ 是对应端面上的反射功率比例。无损线上 $$\lvert \Gamma\rvert $$ 不变，移动参考面只改变相位。回波损耗 $$\mathrm{RL}_{\mathrm{dB}}$$ 越大，反射越小。

### 输入阻抗与边界情况

无损线的输入阻抗为

$$

Z_{\mathrm{in}}=Z_0\frac{Z_L+jZ_0\tan\theta}{Z_0+jZ_L\tan\theta}
=Z_0\frac{1+\Gamma_{\mathrm{in}}}{1-\Gamma_{\mathrm{in}}}.

$$

| 无损线条件 | 输入阻抗 |
| --- | --- |
| 匹配终端 $$Z_L=Z_0$$ | 任意长度均有 $$Z_{\mathrm{in}}=Z_0$$ |
| 短路终端 | $$Z_{\mathrm{in}}=jZ_0\tan\theta$$，短线呈感性 |
| 开路终端 | $$Z_{\mathrm{in}}=-jZ_0\cot\theta$$，短线呈容性 |
| 四分之一波长线 | $$Z_{\mathrm{in}}=Z_0^2/Z_L$$，开短互换 |
| 半波长线 | $$Z_{\mathrm{in}}=Z_L$$ |

**计算例。** $$Z_0=75\,\Omega$$、$$Z_L=55+j2\,\Omega$$、$$\ell=\lambda_g/8$$。由公式算得 $$\Gamma_L=-0.1536+j0.0177=0.1546\angle173.4^\circ$$。向源端移动 $$\lambda_g/8$$ 时，反射系数顺时针转 $$90^\circ$$。由 $$\Gamma_{\mathrm{in}}\approx0.0177+j0.1536$$ 得 $$Z_{\mathrm{in}}\approx74.07+j23.31\,\Omega$$。两端的 VSWR 约为 1.366。

**计算例（直接用公式）。** $$Z_0=80\,\Omega$$ 的线长 10 mm，终端 $$Z_L=30+j50\,\Omega$$，工作在 4 GHz，按 $$v_p=c$$ 计算 $$\lambda=75\,\mathrm{mm}$$。$$\Gamma_L=(-50+j50)/(110+j50)\approx-0.205+j0.548=0.585\angle110.5^\circ$$。$$\beta\ell=2\pi\times10/75=48^\circ$$，$$\tan\beta\ell\approx1.11$$，代入输入阻抗公式得 $$Z_{\mathrm{in}}\approx247.6+j114.8\,\Omega$$；输入端 $$\lvert\Gamma_{\mathrm{in}}\rvert$$ 仍为 0.585（无损线只转相位），VSWR $$=(1+0.585)/(1-0.585)\approx3.82$$。若是真实微带线，$$\lambda_g=\lambda_0/\sqrt{\varepsilon_{\mathrm{eff}}}$$ 会更短，电气长度要相应增大。

> 往年模拟卷（H63ANE Mock）参考答案把这里的 $$\Gamma_L$$ 写成 $$0.2+j0.54$$，实部符号错误：$$(-1+j)/(2.2+j)=(-1.2+j3.2)/5.84\approx-0.205+j0.548$$。负载电阻 30 Ω 小于 $$Z_0$$，$$\Gamma_L$$ 的实部必然为负。
{: .prompt-warning }

### Smith 图与单支节匹配

1. 先将负载归一化为 $$z_L=Z_L/Z_0$$。图心是 $$z=1$$，外圆上的点满足 $$\lvert \Gamma\rvert =1$$。阻抗图上半部为感性、下半部为容性。
2. 无损线上，向源端沿等 $$\lvert \Gamma\rvert $$ 圆顺时针移动，外圈以波长计的刻度每半波长重复一次。串联元件适合在阻抗图上沿等电阻圆相加，处理并联支节时用 $$y_L=1/z_L$$。在同一张阻抗网格上读取导纳时，需把阻抗点旋转 $$180^\circ$$ 再按网格读数。
3. 做**并联单支节匹配**，沿主线从负载向源端找 $$y=1+jb$$ 的位置。并联支节在该处提供归一化电纳 $$-jb$$。若支节参考阻抗也等于主线 $$Z_0$$，开路支节的 $$b_{\mathrm{stub}}=\tan(\beta\ell_{\mathrm{stub}})$$，短路支节的 $$b_{\mathrm{stub}}=-\cot(\beta\ell_{\mathrm{stub}})$$。半波长内通常可找到两个主线位置，再根据所需支节长度和实现方式选解。
4. 给实数负载做**四分之一波长变换**时，若主线为 $$Z_{\mathrm{main}}$$、负载为 $$R_L$$，变换线取 $$Z_t=\sqrt{Z_{\mathrm{main}}R_L}$$ 与 $$\ell_t=\lambda_{g,t}/4$$。例如 $$80\,\Omega$$ 接到 $$75\,\Omega$$ 主线，所需 $$Z_t\approx77.46\,\Omega$$。复负载可先用一段线将阻抗变为实数，再用四分之一波长线变换。

## S 参数与射频放大器
{: #rf-amplifiers }
### 多端口与定向耦合器

用功率归一化的入射波 $$\mathbf a$$、出射波 $$\mathbf b$$ 表示网络，$$\mathbf b=\mathbf S\mathbf a$$。$$S_{ij}=b_i/a_j$$ 的定义要求其他端口的入射波为零，即接参考阻抗匹配终端。两端口里，$$S_{11},S_{22}$$ 是端口反射，$$S_{21},S_{12}$$ 是正向和反向传输。用同一实数参考阻抗时，互易网络满足 $$\mathbf S=\mathbf S^T$$，无损网络满足 $$\mathbf S^\dagger\mathbf S=\mathbf I$$。两端口匹配终接时，正向传输功率比为 $$\lvert S_{21}\rvert ^2$$，换成 dB 就是 $$20\log_{10}\lvert S_{21}\rvert $$。

对于四端口定向耦合器，先从图中辨认输入、直通、耦合和隔离端口。采用正 dB 的损耗约定，令 $$P_{\mathrm{in}},P_{\mathrm{c}},P_{\mathrm{iso}}$$ 分别为输入、耦合和隔离端的功率，则耦合度 $$C=10\log_{10}(P_{\mathrm{in}}/P_{\mathrm c})$$，隔离度 $$I=10\log_{10}(P_{\mathrm{in}}/P_{\mathrm{iso}})$$，方向性 $$D=I-C$$。直通插入损耗按输入与直通功率之比计算，注意是否另行扣除了被耦出的功率。Wilkinson 功分器利用隔离电阻隔离两个输出端，环行器则利用非互易传输按指定方向送往下一端口。

两端口需要级联时，可将 S 参数转为 ABCD 矩阵，在一致的端口与电流方向约定下按级联顺序相乘。

### 三种功率增益

| 增益 | 定义 | 分母与分子的条件 |
| --- | --- | --- |
| 传输功率增益 $$G_T$$ | $$P_L/P_{\mathrm{avs}}$$ | 负载实际取得的功率与信号源可用功率之比 |
| 工作功率增益 $$G_P$$ | $$P_L/P_{\mathrm{in}}$$ | 以网络输入端实际吸收的功率为基准 |
| 可用功率增益 $$G_A$$ | $$P_{\mathrm{avn}}/P_{\mathrm{avs}}$$ | 分子是网络输出端共轭匹配时的可用功率 |

在相同实数参考阻抗下，源、负载反射系数分别为 $$\Gamma_S,\Gamma_L$$，则

$$

G_T=\frac{(1-\lvert \Gamma_S\rvert ^2)\lvert S_{21}\rvert ^2(1-\lvert \Gamma_L\rvert ^2)}
{\left\lvert (1-S_{11}\Gamma_S)(1-S_{22}\Gamma_L)
-S_{12}S_{21}\Gamma_S\Gamma_L\right\rvert ^2}.

$$

双端均接参考阻抗时，$$\Gamma_S=\Gamma_L=0$$，所以 $$G_T=\lvert S_{21}\rvert ^2$$。若可忽略 $$S_{12}$$ 且器件在该频率稳定，可分别做 $$\Gamma_S=S_{11}^*$$ 与 $$\Gamma_L=S_{22}^*$$ 的单向近似匹配。双向模型中反向传输使两个匹配条件相互耦合。

### 稳定性与匹配顺序

$$

\begin{aligned}
\Gamma_{\mathrm{in}} &= S_{11}+\frac{S_{12}S_{21}\Gamma_L}{1-S_{22}\Gamma_L},\\
\Gamma_{\mathrm{out}} &= S_{22}+\frac{S_{12}S_{21}\Gamma_S}{1-S_{11}\Gamma_S},\\
\Delta &= S_{11}S_{22}-S_{12}S_{21},\qquad
K=\frac{1-\lvert S_{11}\rvert ^2-\lvert S_{22}\rvert ^2+\lvert \Delta\rvert ^2}{2\lvert S_{12}S_{21}\rvert }.
\end{aligned}

$$

对常规双向两端口，给定偏置、频率下满足 $$K>1$$ 且 $$\lvert \Delta\rvert <1$$ 时，通过 Rollett 无条件稳定判据。若 $$S_{12}S_{21}=0$$，直接检查两端口的反射幅度。若未通过判据，用 $$\lvert \Gamma_{\mathrm{in}}\rvert =1$$ 或 $$\lvert \Gamma_{\mathrm{out}}\rvert =1$$ 画出对应的稳定圆，以匹配点或其他测试点判别稳定区域，再在稳定区内选匹配点。满足无条件稳定时，最大可用功率增益为 $$G_{\max}=(\lvert S_{21}\rvert /\lvert S_{12}\rvert )(K-\sqrt{K^2-1})$$。射频设计需在目标频带及其邻近频率检查稳定性。

**计算例。** 2 GHz 下，$$S_{11}=0.8\angle-60^\circ$$、$$S_{22}=0.7\angle-30^\circ$$、$$S_{21}=2.5\angle100^\circ$$、$$S_{12}=0.02\angle55^\circ$$。先把两个复数乘积转为直角坐标，相减得 $$\Delta\approx0.0453-j0.5811$$。由 $$\lvert \Delta\rvert \approx0.583$$ 得 $$K\approx2.10$$，因此该器件在该频率与偏置下无条件稳定。

**最大增益设计。** 3 GHz 下 $$S_{11}=0.72\angle-80^\circ$$、$$S_{21}=2.5\angle75^\circ$$、$$S_{12}=0.01\angle-75^\circ$$、$$S_{22}=0.7\angle80^\circ$$，得 $$\lvert\Delta\rvert=0.479<1$$、$$K=4.42>1$$，无条件稳定。可以对两端同时共轭匹配 $$\Gamma_S=\Gamma_{\mathrm{in}}^*$$、$$\Gamma_L=\Gamma_{\mathrm{out}}^*$$，$$G_{\max}=(2.5/0.01)(4.42-\sqrt{4.42^2-1})\approx28.6$$，即约 14.6 dB。**无条件稳定**的含义是：对任意无源的源和负载（$$\lvert\Gamma_S\rvert<1$$、$$\lvert\Gamma_L\rvert<1$$），都有 $$\lvert\Gamma_{\mathrm{in}}\rvert<1$$ 与 $$\lvert\Gamma_{\mathrm{out}}\rvert<1$$，不会出现负阻而自激。

## 设计例：微带低通滤波器
{: #microstrip-filter }

设计要求：50 Ω 端口，截止频率 3 GHz，5 GHz 处衰减至少 14 dB，通带最大插入损耗 0.5 dB。设计从 Butterworth LC 梯形原型开始，再把串联电感和并联电容换成高、低阻抗的微带线段，最后用 $$S_{21}$$ 与 $$S_{11}$$ 检查指标。

### 用开路或短路支节实现电抗

在 $$0<\theta<\pi/2$$ 内，开路支节呈容性，短路支节呈感性。将输入电抗分别与电容、电感的电抗相等，可以得到该频点的精确电气长度：

$$

\theta_C=\arctan(\omega C Z_{0C}),\qquad
\theta_L=\arctan(\omega L/Z_{0L}).

$$

只有 $$\theta$$ 足够小时，才可用 $$\tan\theta\approx\theta$$，其中 $$\theta$$ 须用弧度。用另一种终端状态实现同号电抗时，最短解比上述解长四分之一波长。

| 5 GHz 实现目标 | 支节 $$Z_0$$ 与终端 | 精确 $$\theta$$ | 短线公式换算成角度 |
| --- | --- | ---: | ---: |
| 4 pF | 30 Ω，开路 | 75.14° | 216.00° |
| 4 pF | 10 Ω，开路 | 51.49° | 72.00° |
| 1 nH | 80 Ω，短路 | 21.44° | 22.50° |
| 1 nH | 120 Ω，短路 | 14.67° | 15.00° |

因此，在给定选项中，4 pF 选 10 Ω 开路较短，仍应按精确式求长度。1 nH 选 120 Ω 短路时短线近似较好。这个比较针对单端口支节。滤波器中各线段是级联的两端口，须重新检查完整网络的响应。

### 定阶、缩放与选线

理想 Butterworth 低通以 $$f_c$$ 为半功率频率，插入损耗为

$$

\mathrm{IL}(f)=10\log_{10}\left[1+(f/f_c)^{2N}\right].
$$

取 $$f_c=3\,\mathrm{GHz}$$、$$f_s=5\,\mathrm{GHz}$$、$$\mathrm{IL}(f_s)\ge14\,\mathrm{dB}$$，得 $$N\ge\log_{10}(10^{14/10}-1)/[2\log_{10}(5/3)]\approx3.116$$。三阶在 5 GHz 只有约 13.51 dB，故选 **4 阶**，理想衰减约 17.82 dB。独立的 0.5 dB 通带指标还需要给出通带边缘 $$f_p$$。两项指标同时给出时，可把 3 GHz 作为约 −3 dB 点，另外给出 0.5 dB 频率。四阶理想原型的 0.5 dB 点约为 2.306 GHz，微带实现则要从仿真曲线另读。

源、负载原型值均为 1，中间 $$g_1,\ldots,g_4=(0.7654,1.8478,1.8478,0.7654)$$。以串联 $$L_1$$ 开始，随后交替接并联 $$C_1$$、串联 $$L_2$$ 和并联 $$C_2$$。令 $$R_0=50\,\Omega$$、$$\omega_c=2\pi f_c$$，串联电感用 $$L=R_0g/\omega_c$$，并联电容用 $$C=g/(R_0\omega_c)$$。

将无损线矩阵在 $$\theta=0$$ 附近展开，串联项约为 $$jZ_0\theta$$，并联项约为 $$j\theta/Z_0$$。高阻线增强串联感性项，低阻线增强并联容性项，因此以 $$\theta_L\approx\omega_c L/Z_{0L}$$ 和 $$\theta_C\approx\omega_c CZ_{0C}$$ 为初值。这里取高阻线 120 Ω、低阻线 20 Ω。ADS LineCalc 以 $$Z_0$$、3 GHz 处的 $$\theta$$ 及基板参数合成线宽和长度。基板取 $$h=2.5\,\mathrm{mm}$$、$$\varepsilon_r=4.2$$。

| 从输入到输出 | 缩放后的元件 | $$Z_0$$ | $$\theta$$（3 GHz） | 微带宽 × 长 |
| --- | --- | ---: | ---: | ---: |
| 第一段 | $$L_1=2.0303\,\mathrm{nH}$$ | 120 Ω | 18.273° | 0.662 × 2.995 mm |
| 第二段 | $$C_1=1.9606\,\mathrm{pF}$$ | 20 Ω | 42.348° | 16.600 × 6.171 mm |
| 第三段 | $$L_2=4.9014\,\mathrm{nH}$$ | 120 Ω | 44.113° | 0.662 × 7.229 mm |
| 第四段 | $$C_2=0.8121\,\mathrm{pF}$$ | 20 Ω | 17.542° | 16.600 × 2.556 mm |

![四阶阶跃阻抗微带版图。沿信号路径交替排列两段窄线与两段宽线。](/assets/notes/signals-communications/rf-microwave/eeee3102-rf-circuits/cw2-microstrip-layout.png){: width="660" }

### 用 S 参数检查指标

端口匹配时，以 $$\mathrm{IL}_{\mathrm{dB}}=-20\log_{10}\lvert S_{21}\rvert $$ 读插入损耗，以 $$-20\log_{10}\lvert S_{11}\rvert $$ 读回波损耗。5 GHz 至少 14 dB 衰减，等价于 $$20\log_{10}\lvert S_{21}\rvert \le-14\,\mathrm{dB}$$。下表是 ADS 仿真曲线上的标记值。

| 实现 | 截止附近的 $$20\log_{10}\lvert S_{21}\rvert$$ | 5 GHz 的 $$20\log_{10}\lvert S_{21}\rvert$$ |
| --- | ---: | ---: |
| 四阶理想 LC | −3.011 dB @ 3.000 GHz | −17.821 dB |
| 四阶理想传输线 | −3.175 dB @ 3.000 GHz | −14.488 dB |
| 四阶微带 | −3.175 dB @ 3.000 GHz | −14.546 dB |
| 五阶微带 | −3.187 dB @ 2.950 GHz | −18.428 dB |

![四阶微带的 ADS 仿真。蓝线为 S21，红线为 S11。蓝线在 3 GHz 为 −3.175 dB，在 5 GHz 为 −14.546 dB。](/assets/notes/signals-communications/rf-microwave/eeee3102-rf-circuits/cw2-microstrip-response.png){: width="840" }

四阶微带在 5 GHz 的仿真裕量约为 0.55 dB。两段线在 3 GHz 已超过 40°，短线近似的误差在更高频率尤其值得检查。五阶变体在 5 GHz 多衰减约 3.88 dB，同时要重查截止频率和尺寸。阻抗阶跃处的边缘电场、导体厚度、基板损耗和线宽公差都可能改变响应。对比材料或铜厚时，要记录几何尺寸和模型设置是否相同。厚度改变也会改变有效线宽和阻抗，应结合 $$S_{11}$$ 判断曲线变化中有多少来自失配。

**材料与厚度扫描。** ADS 导出图中，厚度模型取 0、0.1、0.5 mm 时，接近 −3 dB 的标记频率分别为 3.00、2.85、2.75 GHz。在另一组固定 35 μm 厚度的对比中，理想导体、金、铜在 5 GHz 的 $$20\log_{10}\lvert S_{21}\rvert $$ 分别约为 −14.557、−14.588、−14.583 dB。若导体换成导电性很差的碳纤维模型，通带衰减会变得很严重。材料扫描展示的是对应参数下的仿真趋势，读通带损耗时应选在通带内同一频率比较。

## 振荡与非线性
{: #oscillators }

- **反馈振荡。** 在选频网络的工作频率处，按正反馈环路定义令总相位为 $$0^\circ\bmod360^\circ$$。小信号启动需要环路增益大于 1，振幅稳定后由器件非线性或稳幅机制使有效环路增益回到 1。
- **LC 与晶体。** 理想 Colpitts 用 $$C_{\mathrm{eq}}=C_1C_2/(C_1+C_2)$$，$$f_0=1/(2\pi\sqrt{LC_{\mathrm{eq}}})$$。Hartley 把电感分段，忽略互感时 $$L_{\mathrm{eq}}=L_1+L_2$$。石英晶体用动支路 $$R_m,L_m,C_m$$ 串联后与 $$C_0$$ 并联，串联谐振 $$f_s=1/(2\pi\sqrt{L_mC_m})$$；与 $$C_0$$ 构成的并联谐振 $$f_p=1/\bigl(2\pi\sqrt{L_mC_mC_0/(C_m+C_0)}\bigr)$$ 略高于 $$f_s$$，两者之间晶体呈感性。晶体的 Q 可达 $$10^5$$ 量级，所以在需要高频率稳定度的射频系统中作为频率基准。
- **一端口负阻振荡。** 串联等效模型在稳态满足有源阻抗与谐振负载阻抗之和为零，也可写为 $$\Gamma_{\mathrm{active}}\Gamma_L=1$$。启动时有源负阻的幅值需要超过谐振网络的损耗，频率还须满足电抗抵消。
- **互调。** 两个邻近输入 $$f_1,f_2$$ 会经三阶非线性产生 $$2f_1-f_2$$ 与 $$2f_2-f_1$$。它们靠近原信号，难以靠带通滤波移除。小信号区的双音测试中，输入功率每增 1 dB，基波输出约增 1 dB，三阶互调约增 3 dB。两条直线延长后的交点给出输入或输出三阶截点 IIP3/OIP3。
