---
title: Dynamics & Joint Control | 机械臂动力学与单关节控制
date: 2026-12-02 00:01:00 +0800
note_order: 31
slug: robot-dynamics-and-joint-control
categories: [Notes, "Robotics"]
tags: [notes, eeee3076, robotics, robot-dynamics, lagrangian, joint-control, pid]
description: 用质心雅可比构造动能和势能，由欧拉–拉格朗日方程得到惯性矩阵、科氏与离心项和重力项，介绍牛顿–欧拉递推，完成 RP 机构的力矩推导；再从电机与减速器建模出发，用 PD 极点配置、PID、饱和处理和前馈设计单关节位置控制。
math: true
---

这篇笔记整理自我在 UNNC 四年级修读的 **EEEE3076 Robotics, Dynamics and Control** 课程的动力学与控制部分。运动学只回答“到哪里”，动力学回答“需要多大的力”：机械臂的惯量随构型变化，各关节之间还有科氏力、离心力和重力的耦合。有了动力学模型，就能为每个关节选择电机和减速器，并设计让关节准确跟踪目标角度的控制器。坐标变换、D–H 参数和雅可比见[运动学篇]({% link _posts/notes/robotics/2026-12-02-eeee3076-kinematics.md %})。

## 串联机械臂的一般动力学
{: #robot-dynamics }
正动力学给定当前 $$\mathbf q,\dot{\mathbf q}$$ 和驱动力，求 $$\ddot{\mathbf q}$$。逆动力学给定 $$\mathbf q,\dot{\mathbf q},\ddot{\mathbf q}$$，求实现该运动所需的驱动力。对固定基座的刚体串联机械臂，常把方程写成

$$
M(\mathbf q)\ddot{\mathbf q}
+\mathbf h(\mathbf q,\dot{\mathbf q})
+\mathbf g(\mathbf q)
+\boldsymbol\tau_{\mathrm{fr}}
=\boldsymbol\tau+J^\mathsf T\mathbf w_{\mathrm{ext}} .
$$

$$M$$ 是惯性矩阵（也常记作 $$D$$），$$\mathbf h=C(\mathbf q,\dot{\mathbf q})\dot{\mathbf q}$$ 汇集科氏和离心项，$$\mathbf g$$ 为重力补偿项，$$\boldsymbol\tau_{\mathrm{fr}}$$ 是克服摩擦所需的广义力。转动关节的 $$\tau_i$$ 是力矩，移动关节的 $$\tau_i$$ 是力。上式约定 $$\mathbf w_{\mathrm{ext}}$$ 为环境作用在机器人上的外部力和力矩。$$J$$ 与该外部力系应采用同一参考点、坐标表达和线量在前的排列。由瞬时功率 $$\mathbf w_{\mathrm{ext}}^\mathsf T J\dot{\mathbf q}=(J^\mathsf T\mathbf w_{\mathrm{ext}})^\mathsf T\dot{\mathbf q}$$，可知外力对关节的贡献为 $$J^\mathsf T\mathbf w_{\mathrm{ext}}$$。正动力学可移项后以 $$M$$ 为系数矩阵解线性方程。

### 用质心雅可比构造动能

为每根连杆标出质心 $$\mathbf p_{c_i}$$ 和质量 $$m_i$$，将给定的惯性张量表达在过质心的连杆坐标系。若给的是关于另一原点的惯性，应先用平行轴定理换算。由正运动学求质心位置和连杆朝向 $$R_i$$，用[雅可比列公式]({% link _posts/notes/robotics/2026-12-02-eeee3076-kinematics.md %}#geometric-jacobian)求 $$\mathbf v_{c_i}=J_{v,i}\dot{\mathbf q}$$ 与 $$\boldsymbol\omega_i=J_{\omega,i}\dot{\mathbf q}$$。在基座系计算动能时，惯性张量也要旋转到基座系，得到 $$I_i^0=R_i I_{c_i}^{\mathrm{body}}R_i^\mathsf T$$。因此

$$
\begin{aligned}
K &= \sum_i \tfrac12\left(m_i\mathbf v_{c_i}^\mathsf T\mathbf v_{c_i}
+\boldsymbol\omega_i^\mathsf T I_i^0\boldsymbol\omega_i\right)
=\tfrac12\dot{\mathbf q}^\mathsf T M(\mathbf q)\dot{\mathbf q},\\
M(\mathbf q)&=\sum_i \left(
m_iJ_{v,i}^\mathsf T J_{v,i}+J_{\omega,i}^\mathsf T I_i^0 J_{\omega,i}\right).
\end{aligned}
$$

每项都与一个连杆的平移或转动动能对应。惯性参数非退化且关节坐标独立时，$$M$$ 应对称正定。若 $$M_{ij}\ne0$$，第 $$j$$ 轴的加速度会进入第 $$i$$ 轴的力矩方程。即使 $$M$$ 为对角阵，只要对角项随构型变化，速度也可能通过 $$\mathbf h$$ 耦合。

### 用欧拉–拉格朗日方程求重力与速度项

若 $$\mathbf g_0=(0,0,-g)^\mathsf T$$ 是指向下方的重力加速度，重力势能取 $$V=-\sum_i m_i\mathbf g_0^\mathsf T\mathbf p_{c_i}=\sum_i m_i g z_{c_i}$$。定义 $$\mathcal L=K-V$$，对每个独立关节坐标应用

$$
\frac{d}{dt}\frac{\partial\mathcal L}{\partial\dot q_i}
-\frac{\partial\mathcal L}{\partial q_i}
=\tau_i+(J^\mathsf T\mathbf w_{\mathrm{ext}})_i-\tau_{\mathrm{fr},i}.
$$

含位置变量的惯性项在求时间导数时也要微分。若已求出 $$M$$ 和 $$V$$，可直接用下式计算剩余项。$$\partial_j$$ 表示对 $$q_j$$ 求偏导。

$$
g_i=\partial_i V,\qquad
h_i=\tfrac12\sum_{j,k}
\bigl(\partial_k M_{ij}+\partial_j M_{ik}-\partial_i M_{jk}\bigr)
\dot q_j\dot q_k .
$$

检验重力符号时，可令速度和加速度都为零。无外载和摩擦时，保持构型所需的广义力即为 $$\mathbf g(\mathbf q)$$。例如竖直平面内的一根杆，若 $$q$$ 从水平正向朝上量，质心高度为 $$\ell_c\sin q$$，则重力补偿力矩为 $$mg\ell_c\cos q$$。无驱动、摩擦和外力时，还可检查总机械能 $$K+V$$ 是否守恒。若 $$M$$ 为常数，速度二次项为零，但仍可有惯性耦合，如两条不正交的移动轴。

### 牛顿–欧拉递推

逆动力学也可逐根连杆做力和力矩平衡。向外从基座到末端求各质心运动。对已有雅可比的模型，可直接用 $$\boldsymbol\omega_i=J_{\omega,i}\dot{\mathbf q}$$、$$\boldsymbol\alpha_i=J_{\omega,i}\ddot{\mathbf q}+\dot J_{\omega,i}\dot{\mathbf q}$$ 和 $$\mathbf a_{c_i}=J_{v,i}\ddot{\mathbf q}+\dot J_{v,i}\dot{\mathbf q}$$。随后在基座系中计算惯性和重力所需的合力，以及关于质心的惯性力矩。

$$
\mathbf F_i=m_i(\mathbf a_{c_i}-\mathbf g_0),\qquad
\mathbf N_i=I_i^0\boldsymbol\alpha_i+
\boldsymbol\omega_i\times(I_i^0\boldsymbol\omega_i).
$$

向内递推时，记 $$\mathbf f_i,\mathbf n_i$$ 为上游连杆作用在第 $$i$$ 根连杆上的力和力矩，以关节原点 $$O_{i-1}$$ 为参考点。用 $$\mathbf r_i=\mathbf p_{c_i}-\mathbf p_{i-1}$$ 表示质心力臂，用 $$\boldsymbol\ell_i=\mathbf p_i-\mathbf p_{i-1}$$ 表示下一关节的力臂。所有向量继续在基座系表示。

$$
\begin{aligned}
\mathbf f_i&=\mathbf f_{i+1}+\mathbf F_i,\\
\mathbf n_i&=\mathbf n_{i+1}
+\boldsymbol\ell_i\times\mathbf f_{i+1}
+\mathbf r_i\times\mathbf F_i+\mathbf N_i .
\end{aligned}
$$

无外载时令 $$\mathbf f_{n+1}=\mathbf n_{n+1}=\mathbf 0$$。有外载时，先将环境作用在末端上的力和力矩换算到 $$O_n$$，再取负作递推初值。转动关节的驱动力矩为 $$\mathbf z_{i-1}^\mathsf T\mathbf n_i$$，移动关节的驱动力为 $$\mathbf z_{i-1}^\mathsf T\mathbf f_i$$。欧拉–拉格朗日法便于读取能量和质量矩阵，牛顿–欧拉法可按连杆传递力和力矩，两者在同一理想模型下应给出相同的逆动力学结果。

### 例题：RP 机构的力矩与伸缩力
{: #rp-dynamics }
考虑一个绕竖直轴转动、沿水平方向伸缩的 RP 机构。仍然可以从正运动学读出质心位置，再对关节变量求偏导。令 $$\psi$$ 为从基座 $$+x_0$$ 量起的伸缩方向角，令 $$d$$ 为第二连杆质心到转轴的水平距离。$$d$$ 等于滑块位移加上固定偏置，所以 $$\dot d$$ 就是第二关节的伸缩速度。

$$
\mathbf p_{c2}=
\begin{bmatrix}d\cos\psi\\d\sin\psi\\h_2\end{bmatrix},
\qquad
\mathbf v_{c2}=
\begin{bmatrix}
-d\sin\psi&\cos\psi\\
d\cos\psi&\sin\psi\\
0&0
\end{bmatrix}
\begin{bmatrix}\dot\psi\\\dot d\end{bmatrix}.
$$

位置雅可比的两列沿切向和径向，彼此正交。第一杆的质心在转轴上，两杆的质心高度保持恒定。设 $$I_0$$ 为两根连杆各自绕竖直质心轴的转动惯量之和，重力势能可取零，拉格朗日量为

$$
\mathcal L=\tfrac12(I_0+m_2d^2)\dot\psi^2+\tfrac12m_2\dot d^2.
$$

使用欧拉–拉格朗日方程，令正转矩沿 $$\psi$$ 增大的方向，正伸缩力沿 $$d$$ 增大的方向。在理想模型中，驱动需求为

$$
\begin{aligned}
\tau_1&=(I_0+m_2d^2)\ddot\psi+2m_2d\dot d\,\dot\psi,\\
F_2&=m_2(\ddot d-d\dot\psi^2).
\end{aligned}
$$

把两杆视为均匀长方体。第一杆的水平截面为 $$1\,\mathrm m\times1\,\mathrm m$$，第二杆的水平截面为 $$12\,\mathrm m\times2\,\mathrm m$$。代入 $$m_1=100\,\mathrm{kg}$$、$$m_2=200\,\mathrm{kg}$$，得到 $$I_0=m_1(1^2+1^2)/12+m_2(12^2+2^2)/12=(7450/3)\,\mathrm{kg\,m^2}$$。转矩中的 $$2m_2d\dot d\,\dot\psi$$ 来自对角动量 $$ (I_0+m_2d^2)\dot\psi $$ 使用乘积法则。若伸缩距离保持不变而关节仍在转动，$$F_2=-m_2d\dot\psi^2$$，指向转轴。

### 例题：两移动关节（PP）机构

第一移动关节沿竖直方向，位移 $$q_1$$；第二移动关节固定在第一杆上，沿与水平面成 $$\theta=30^\circ$$ 的方向伸缩，位移 $$q_2$$。两杆只平移，质心速度雅可比是常数：$$J_{v,c1}=[\mathbf e_z\ \ \mathbf 0]$$，$$J_{v,c2}=[\mathbf e_z\ \ \mathbf u]$$，其中 $$\mathbf u=(\cos\theta,0,\sin\theta)^\mathsf T$$。于是

$$
M=\begin{bmatrix}m_1+m_2&m_2\sin\theta\\m_2\sin\theta&m_2\end{bmatrix},\qquad
V=m_1gq_1+m_2g(q_1+q_2\sin\theta)+\text{常数}.
$$

$$M$$ 为常数，所以科氏和离心项全为零，但非对角元 $$m_2\sin\theta$$ 让两轴的加速度互相耦合：

$$
\begin{aligned}
(m_1+m_2)\ddot q_1+m_2\sin\theta\,\ddot q_2+(m_1+m_2)g&=\tau_1,\\
m_2\sin\theta\,\ddot q_1+m_2\ddot q_2+m_2g\sin\theta&=\tau_2.
\end{aligned}
$$

只有当第二轴水平（$$\theta=0$$）时两轴才完全解耦。

### 例题：两转动关节（RR）机械臂
{: #rr-dynamics }
第一关节绕竖直轴 $$z_0$$ 转动，第一杆水平伸出 $$L_1$$；第二关节轴水平，第二杆长 $$L_2$$ 在竖直平面内摆动，$$q_2=0$$ 时水平。标准 D–H 参数为 $$(\theta,d,a,\alpha)=(q_1,0,0,90^\circ)$$ 与 $$(q_2,L_1,L_2,0)$$。质量集中在各杆末端：

$$
\mathbf p_{c1}=\begin{bmatrix}L_1\sin q_1\\-L_1\cos q_1\\0\end{bmatrix},\qquad
\mathbf p_{c2}=\begin{bmatrix}L_1\sin q_1+L_2\cos q_1\cos q_2\\-L_1\cos q_1+L_2\sin q_1\cos q_2\\L_2\sin q_2\end{bmatrix}.
$$

取 $$m_1=m_2=1$$、$$L_1=2$$、$$L_2=1$$、$$g=10$$，质心系惯性张量 $$I_1=\operatorname{diag}(4,4,0)$$、$$I_2=\operatorname{diag}(0,2,2)$$。按质心雅可比逐项求和，得

$$
M(\mathbf q)=\begin{bmatrix}12+3\cos^2q_2&-2\sin q_2\\-2\sin q_2&3\end{bmatrix},\qquad
V=m_2gL_2\sin q_2=10\sin q_2 .
$$

$$M_{11}$$ 随 $$q_2$$ 变化：第二杆抬起时，绕竖直轴的转动惯量减小。代入欧拉–拉格朗日方程，

$$
\begin{aligned}
\tau_1&=(12+3\cos^2q_2)\ddot q_1-2\sin q_2\,\ddot q_2-3\sin2q_2\,\dot q_1\dot q_2-2\cos q_2\,\dot q_2^2,\\
\tau_2&=-2\sin q_2\,\ddot q_1+3\ddot q_2+\tfrac32\sin2q_2\,\dot q_1^2+10\cos q_2 .
\end{aligned}
$$

静止核对：$$q_2=0$$ 时第二杆水平，需要 $$\tau_2=m_2gL_2=10\,\mathrm{N\,m}$$ 向上托住它，与 $$+10\cos q_2$$ 一致。$$\dot q_1^2$$ 项是第一轴转动带来的离心效应，把第二杆甩向水平；$$\dot q_1\dot q_2$$ 项是科氏耦合。

> 往年卷（2020–21）此题的参考答案有两处错误。其一，$$\frac{d}{dt}\frac{\partial\mathcal L}{\partial\dot q_2}$$ 中写成了 $$-2\sin^2q_2\,\ddot q_1$$，由 $$\partial\mathcal L/\partial\dot q_2=3\dot q_2-2\sin q_2\,\dot q_1$$ 求导应为 $$-2\sin q_2\,\ddot q_1$$。其二，势能 $$P=10\sin q_2$$ 求出后，拉格朗日量写成了 $$K+10\sin q_2$$（应为 $$K-P$$），导致 $$\tau_2$$ 中重力项符号错为 $$-10\cos q_2$$，正确为 $$+10\cos q_2$$。
{: .prompt-warning }

## 单关节位置控制
{: #joint-control }
关节控制的输入是一条时间参数化的参考轨迹 $$q_{\mathrm d}(t)$$。若参考在末端空间给定，先选连续的逆解分支，再生成符合速度和加速度约束的关节轨迹。驱动器将控制指令转成电压、电流或力矩，传感器提供实际关节位置及可用的速度反馈。逐轴设计时，通常在选定工作点将本轴惯量近似为常数，并把其他轴的耦合、重力和摩擦归入负载或前馈模型。

### 关节轨迹：三次多项式与 LSPB
{: #trajectory }
从静止的 $$\theta_0$$ 运动到静止的 $$\theta_f$$、用时 $$t_f$$，最简单的平滑轨迹是三次多项式 $$\theta(t)=a_0+a_1t+a_2t^2+a_3t^3$$。四个条件（两端位置、两端速度为零）给出

$$
a_0=\theta_0,\quad a_1=0,\quad
a_2=\frac{3(\theta_f-\theta_0)}{t_f^2},\quad
a_3=-\frac{2(\theta_f-\theta_0)}{t_f^3}.
$$

速度 $$\dot\theta=2a_2t+3a_3t^2$$ 是抛物线，在 $$t_f/2$$ 达到峰值 $$1.5(\theta_f-\theta_0)/t_f$$；加速度 $$\ddot\theta=2a_2+6a_3t$$ 线性地从 $$6(\theta_f-\theta_0)/t_f^2$$ 变到其相反数。例如 $$-10^\circ\to75^\circ$$、$$t_f=3\,\mathrm s$$：$$a_2=28.33$$、$$a_3=-6.296$$，峰值速度 $$42.5^\circ/\mathrm s$$，起止加速度 $$\pm56.67^\circ/\mathrm s^2$$。三次多项式在起点和终点的加速度会从零突变，若还要求两端加速度为零，需要六个条件，改用五次多项式。

**线性段加抛物线过渡（LSPB）**让中段匀速，两端用恒加速度的抛物线段平滑衔接，位置曲线为「抛物线—直线—抛物线」。对称情形下，过渡时间为 $$t_b$$（需 $$t_b\le t_f/2$$）时，匀速段速度 $$V=(\theta_f-\theta_0)/(t_f-t_b)$$，过渡段加速度 $$V/t_b$$。上例取 $$t_b=1\,\mathrm s$$：$$V=42.5^\circ/\mathrm s$$，加速度 $$42.5^\circ/\mathrm s^2$$；$$t=1\,\mathrm s$$ 时到达 $$11.25^\circ$$，匀速到 $$t=2\,\mathrm s$$ 的 $$53.75^\circ$$，再减速停在 $$75^\circ$$。与三次多项式相比，LSPB 的峰值速度出现在整个中段，加速度为分段常数，更便于直接对应电机的速度和加速度上限。

### 电机、减速器与被控对象

用永磁直流电机说明从电压到关节角的模型。设减速比 $$N=\omega_m/\dot q>1$$，把电机与关节的正方向统一。理想刚性传动满足 $$\theta_m=Nq$$。电机侧的等效惯量、黏性阻尼分别为 $$J_e=J_m+J_L/N^2$$、$$B_e=B_m+B_L/N^2$$，其中下标 $$m,L$$ 分别指电机侧和关节侧。额外的关节侧阻力矩 $$\tau_L$$ 反射到电机侧为 $$\tau_L/N$$。平方关系可由两侧动能相等核对，例如 $$J_L\dot q^2=J_L\omega_m^2/N^2$$。

$$
\begin{aligned}
V_a&=L_a\dot i_a+R_ai_a+K_b\omega_m,\\
J_e\dot\omega_m+B_e\omega_m&=K_t i_a-\tau_L/N .
\end{aligned}
$$

$$R_a,L_a$$ 为电枢电阻、电感，$$K_t$$ 为转矩常数，$$K_b$$ 为反电动势常数。令额外负载扰动为零并取零初始条件，从电压到关节角的传递函数为

$$
G_{V\to q}(s)
=\frac{K_t/N}{s\big[(L_a s+R_a)(J_e s+B_e)+K_tK_b\big]}.
$$

电气时间常数 $$L_a/R_a$$ 远小于所关注的闭环时间尺度时，可近似忽略电感。此时电机侧的有效阻尼为 $$B_e+K_tK_b/R_a$$，其中后一项来自反电动势。若传感器测的是电机角 $$\theta_m$$，则电压到该测量量的传递函数是 $$N G_{V\to q}(s)$$。例如取 $$N=200$$、$$J_m=0.0015$$、$$J_L=12.6\,\mathrm{kg\,m^2}$$。反射后的电机侧惯量为 $$0.001815\,\mathrm{kg\,m^2}$$。再取 $$R_a=0.62\,\Omega$$、$$K_t=K_b=0.12$$，忽略黏性阻尼时，电机侧速度环节的时间常数为 $$J_eR_a/(K_tK_b)\approx0.0781\,\mathrm s$$。

### 例：比例控制加速度反馈的位置伺服
{: #servo-example }
一种经典的单关节伺服结构是：位置误差经比例增益 $$K$$、功放增益 2 驱动电机，电机电压到转速为一阶环节 $$a/(\tau s+1)$$，再积分得到角度；反馈通道为电位器加测速，即 $$1+k_vs$$。闭环传递函数为

$$
\frac{\Theta(s)}{\Theta_{\mathrm{dem}}(s)}=
\frac{2Ka/\tau}{s^2+\dfrac{1+2Kak_v}{\tau}s+\dfrac{2Ka}{\tau}},
\qquad
\omega_n^2=\frac{2Ka}{\tau},\quad
2\zeta\omega_n=\frac{1+2Kak_v}{\tau}.
$$

由 $$\Theta/V=(K_t/R)/[s(J s+K_tK_b/R)]$$ 可读出 $$a=1/K_b$$、$$\tau=JR/(K_tK_b)$$，$$J$$ 为折算到电机侧的总惯量。给定 $$\zeta$$ 和响应时间先求 $$\omega_n$$，再得

$$
K=\frac{\tau\omega_n^2}{2a},\qquad
k_v=\frac{2\zeta\omega_n\tau-1}{2Ka}.
$$

单位阶跃刚开始时，响应近似 $$\theta\approx\tfrac12\omega_n^2t^2$$，即初始角加速度为 $$\omega_n^2$$，电机需提供的初始转矩为 $$J\omega_n^2/\eta$$（$$\eta$$ 为传动效率），电流为转矩除以 $$K_t$$。

用前面的数据（$$J=0.001815$$、$$\tau=0.0781\,\mathrm s$$、$$a=8.33$$）：

| 指标 | $$\omega_n$$ (rad/s) | $$K$$ | $$k_v$$ (s) | 初始转矩 |
| --- | ---: | ---: | ---: | --- |
| $$\zeta=1$$，约 0.02 s 达到 0.9 | 200（$$\omega_nt\approx4$$） | 187.5 | 0.00968 | $$72.6\,\mathrm{N\,m}$$（$$\eta=1$$） |
| $$\zeta=0.8$$，0.15 s 首次到达 1 | 27.3（$$\omega_nt\approx4.1$$） | 3.49 | 0.0414 | $$1.69\,\mathrm{N\,m}$$，$$14.1\,\mathrm A$$（$$\eta=0.8$$） |

「上升时间」的定义直接决定 $$\omega_n$$：欠阻尼时可取首次到达终值的时间（$$\zeta=0.8$$ 时 $$\omega_nt_r=(\pi-\arccos\zeta)/\sqrt{1-\zeta^2}\approx4.16$$）；临界阻尼永远不到终值，只能取到达某一比例（如 90%）的时间；常用近似 $$t_r\approx1.8/\omega_n$$ 对应 $$\zeta\approx0.5$$ 时的 10%–90% 上升时间。

> 两份往年卷参考答案的 $$k_v$$ 都算错了：2019–20 卷给出 $$k_v=0.421$$，按其自身的 $$K=3.49$$、$$\omega_n=27.3$$ 代入公式应为 $$0.0414$$（差 10 倍）；2020–21 卷给出 $$k_v=1.53$$，按 $$K=187.5$$、$$\omega_n=200$$ 应为 $$0.00968$$。2020–21 卷的初始转矩写作 $$(0.0015+12.6/200^2)\times200^2=14.7\,\mathrm{N\,m}$$，该式实际等于 $$72.6\,\mathrm{N\,m}$$；14.7 对应的是 $$\omega_n=90$$（即按 $$t_r=1.8/\omega_n$$ 计算），与同一答案中求 $$K$$ 所用的 $$\omega_n=200$$ 不一致。
{: .prompt-warning }

### PD 极点配置与稳态误差

若驱动内环能快速实现力矩指令，可用关节侧模型 $$\bar J\ddot q+\bar B\dot q=u-d$$ 设计位置环。$$u$$ 是指令力矩，$$d>0$$ 表示扰动力矩指向关节负向。若使用忽略电感的直接电压驱动模型，可折算到同一形式，其中 $$u=NK_tV_a/R_a$$、$$\bar J=N^2J_e$$、$$\bar B=N^2(B_e+K_tK_b/R_a)$$。选择了模型和输入单位后，取 $$e=q_{\mathrm d}-q$$，使用位置误差和测量速度反馈 $$u=K_pe-K_d\dot q$$。无扰动时

$$
\frac{Q(s)}{Q_{\mathrm d}(s)}=
\frac{K_p}{\bar J s^2+(\bar B+K_d)s+K_p},\qquad
\omega_n=\sqrt{\frac{K_p}{\bar J}},\quad
\zeta=\frac{\bar B+K_d}{2\sqrt{\bar J K_p}} .
$$

按目标自然频率与阻尼比配系数，得到 $$K_p=\bar J\omega_n^2$$、$$K_d=2\zeta\bar J\omega_n-\bar B$$。例如归一化对象 $$G(s)=1/[s(s+1)]$$，目标极点为 $$-1,-3$$。目标多项式为 $$s^2+4s+3$$，由此得 $$K_p=3,\ K_d=3$$。若改用 $$K_d\dot e$$，闭环极点相同，参考通道的分子则变为 $$K_p+K_d s$$。位置参考突变时，对测量速度求反馈可避免理想微分器直接作用于参考阶跃。

当闭环稳定、参考位置恒定而 $$d$$ 为常值时，稳态速度为零，比例项必须平衡负载，因此 $$e_{\mathrm{ss}}=d/K_p$$。无常值扰动时，PD 可实现零位置阶跃稳态误差。有恒定负载时可用积分或已知负载的前馈补偿。

### PID、饱和与前馈

令 $$\dot\eta=e$$，在力矩指令中加入 $$K_i\eta$$。二阶力矩对象配理想 PID 后，特征多项式为

$$
\bar J s^3+(\bar B+K_d)s^2+K_p s+K_i .
$$

对 $$\bar J>0$$，Routh–Hurwitz 条件要求 $$\bar B+K_d>0$$、$$K_p>0$$、$$K_i>0$$，且 $$(\bar B+K_d)K_p>\bar J K_i$$。稳定、无饱和且负载可由执行器提供时，积分可消除常值跟踪误差。电压、电流或力矩指令达到上限时，误差仍可能积累到积分器中。可在饱和且误差会推动输出进一步饱和时暂停积分，或用限幅前后的指令差做反算。

对于可二次微分的参考轨迹，可将预计需要的力矩作为前馈。例如用 $$u_{\mathrm{ff}}=\bar J\ddot q_{\mathrm d}+\bar B\dot q_{\mathrm d}+\hat d_{\mathrm{nom}}$$ 补偿标称惯量、阻尼和已知负载，再由反馈处理模型误差与外扰。多关节轨迹也可将期望位置、速度和加速度代入逆动力学生成前馈。若在传递函数框图中直接设计前馈，使用稳定且分子阶数不超过分母阶数的近似逆。位置对象的严格逆通常需要对参考信号微分，会放大高频分量。

## 计算与验证
{: #checks }

| 已知条件或目标 | 独立核对 |
| --- | --- |
| 正逆解与雅可比 | 检查零位与工具偏置；候选逆解代回正解；用位置差分核对雅可比的线速度列 |
| 动力学方程 | 惯性矩阵 $$M$$ 应对称正定；静止时只剩重力项，方向应与重力补偿相反；构型相关的惯量在时间微分时会产生速度项 |
| 关节控制 | 先确认输入是转矩还是电压、传感器在电机侧还是负载侧，再用闭环极点、稳态平衡和执行器限幅核对设计 |
