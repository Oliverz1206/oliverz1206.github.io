---
title: Robot Kinematics | 齐次变换、D–H 参数与逆运动学
date: 2026-12-02 00:02:00 +0800
note_order: 30
slug: robot-kinematics
categories: [Notes, "Robotics"]
tags: [notes, eeee3076, robotics, kinematics, denavit-hartenberg, jacobian]
description: 用齐次变换描述刚体位姿，按标准 D–H 约定建立串联机械臂的正运动学，求平面 2R、SCARA 和球腕六轴机械臂的逆解分支，构造几何雅可比并判别奇异构型，最后以 DOBOT CR3 六轴机械臂贯穿全部步骤。
math: true
---

这篇笔记整理自我在 UNNC 四年级修读的 **EEEE3076 Robotics, Dynamics and Control** 课程的运动学部分。串联机械臂的建模从关节变量 $$\mathbf q$$ 开始：正运动学由关节角求末端位姿，逆运动学由目标位姿反求关节构型（通常有多个分支），雅可比则描述构型附近关节速度与末端速度的线性关系，并揭示机械臂在哪些构型下失去某个方向的运动能力。由运动学进一步推导所需力矩，以及用电机实现关节运动的控制，见[动力学与关节控制篇]({% link _posts/notes/robotics/2026-12-02-eeee3076-dynamics-and-control.md %})。

## 齐次变换
{: #transforms }
$$ {}^{A}T_B $$ 表示坐标系 $$\{B\}$$ 相对于 $$\{A\}$$ 的位姿。它把同一点在 $$\{B\}$$ 中的坐标换算为在 $$\{A\}$$ 中的坐标。右上角的 $$ {}^{A}\mathbf p_B $$ 是 $$\{B\}$$ 原点在 $$\{A\}$$ 中的位置，旋转矩阵 $$ {}^{A}R_B $$ 的三列分别是 $$x_B,y_B,z_B$$ 在 $$\{A\}$$ 中的单位方向向量。

$$
{}^{A}T_B=
\begin{bmatrix}{}^{A}R_B&{}^{A}\mathbf p_B\\\mathbf 0^\mathsf T&1\end{bmatrix},
\qquad
\begin{bmatrix}{}^{A}\mathbf p_P\\1\end{bmatrix}
={}^{A}T_B\begin{bmatrix}{}^{B}\mathbf p_P\\1\end{bmatrix}.
$$

复合变换要求相邻的坐标系标号匹配。逆变换的旋转块是 $$R^\mathsf T$$，平移量用逆旋转换到新参考系。

$$
{}^{A}T_C={}^{A}T_B\,{}^{B}T_C,\qquad
{}^{B}T_A=({}^{A}T_B)^{-1}
=\begin{bmatrix}R^\mathsf T&-R^\mathsf T\mathbf p\\\mathbf 0^\mathsf T&1\end{bmatrix},
$$

其中 $$R={}^AR_B$$，$$\mathbf p={}^A\mathbf p_B$$。若连乘得到的是法兰位姿，而需要的是工具中心点（TCP），就继续右乘固定工具变换 $$ {}^nT_{\mathrm{TCP}} $$。做逆解时，给定 TCP 目标后可先在右边乘 $$ ({}^nT_{\mathrm{TCP}})^{-1} $$，换算成法兰目标。

同一个齐次变换有三种读法，计算式相同，含义不同：

| 读法 | 含义 | 写法 |
| --- | --- | --- |
| 坐标系的描述 | $$\{B\}$$ 在 $$\{A\}$$ 中的位置和朝向 | $$ {}^AT_B $$ 的列就是 $$\{B\}$$ 的轴与原点 |
| 坐标映射 | 同一个点从 $$\{B\}$$ 坐标换到 $$\{A\}$$ 坐标 | $$ {}^A\mathbf p={}^AT_B\,{}^B\mathbf p $$ |
| 算子 | 在同一坐标系内把点 $$P_1$$ 移动到 $$P_2$$ | $$ {}^A\mathbf p_2=T\,{}^A\mathbf p_1 $$ |

例如把 $$ {}^A\mathbf p_1=(3,7,0)^\mathsf T $$ 绕 $$z_A$$ 转 $$30^\circ$$，再沿 $$x_A$$ 平移 10、沿 $$z_A$$ 平移 5，算子为平移部分 $$(10,0,5)^\mathsf T$$、旋转部分 $$R_z(30^\circ)$$ 的齐次矩阵，结果为 $$ {}^A\mathbf p_2=(3\cos30^\circ-7\sin30^\circ+10,\ 3\sin30^\circ+7\cos30^\circ,\ 5)^\mathsf T\approx(9.098,\,7.562,\,5)^\mathsf T $$。

### 基本旋转与组合顺序
{: #rotation-composition }
绕坐标轴的基本旋转为

$$
R_x(\theta)=\begin{bmatrix}1&0&0\\0&c&-s\\0&s&c\end{bmatrix},\quad
R_y(\theta)=\begin{bmatrix}c&0&s\\0&1&0\\-s&0&c\end{bmatrix},\quad
R_z(\theta)=\begin{bmatrix}c&-s&0\\s&c&0\\0&0&1\end{bmatrix},
$$

其中 $$c=\cos\theta,\ s=\sin\theta$$。旋转矩阵的行和列都是两两正交的单位向量，$$R^{-1}=R^\mathsf T$$，$$\det R=1$$；矩阵乘法一般不可交换，先绕 $$z$$ 转 $$30^\circ$$ 再绕 $$x$$ 转 $$30^\circ$$，与次序相反的结果不同。组合时关键看每次旋转绕的是哪组轴：

- **绕固定轴（参考系 $$\{A\}$$ 的轴）依次旋转**：后做的旋转**左乘**。先绕 $$z_A$$ 转 $$\theta$$、再绕 $$x_A$$ 转 $$\phi$$，得 $$ {}^AR_B=R_x(\phi)R_z(\theta) $$。
- **绕运动轴（当前 $$\{B\}$$ 的轴）依次旋转**：后做的旋转**右乘**。先绕 $$z_B$$ 转 $$\theta$$、再绕新的 $$x_B$$ 转 $$\phi$$，得 $$ {}^AR_B=R_z(\theta)R_x(\phi) $$。

D–H 连乘 $$A_1A_2\cdots A_n$$ 属于后一种：每个 $$A_i$$ 都是相对上一个坐标系定义的。

### RPY 角与 Z–Y–X 欧拉角
{: #rpy }
**RPY 角**绕固定轴定义：先绕 $$x_A$$ 转横滚角 $$\alpha$$（roll），再绕 $$y_A$$ 转俯仰角 $$\beta$$（pitch），最后绕 $$z_A$$ 转偏航角 $$\gamma$$（yaw）。按固定轴左乘，

$$
{}^AR_B=R_z(\gamma)R_y(\beta)R_x(\alpha)=
\begin{bmatrix}
c_\beta c_\gamma & c_\gamma s_\beta s_\alpha-s_\gamma c_\alpha & c_\gamma s_\beta c_\alpha+s_\gamma s_\alpha\\
c_\beta s_\gamma & s_\gamma s_\beta s_\alpha+c_\gamma c_\alpha & s_\gamma s_\beta c_\alpha-c_\gamma s_\alpha\\
-s_\beta & c_\beta s_\alpha & c_\beta c_\alpha
\end{bmatrix}.
$$

**Z–Y–X 欧拉角**绕运动轴依次转 $$z_B$$（$$\gamma$$）、$$y_B$$（$$\beta$$）、$$x_B$$（$$\alpha$$），右乘得到同一个矩阵：绕固定轴按 X–Y–Z 顺序旋转，等价于绕运动轴按相反的 Z–Y–X 顺序旋转。由矩阵 $$R=[r_{ij}]$$ 反求角度时，取 $$\cos\beta>0$$ 的一支，

$$
\beta=\operatorname{atan2}\!\bigl(-r_{31},\sqrt{r_{11}^2+r_{21}^2}\bigr),\quad
\alpha=\operatorname{atan2}(r_{32},r_{33}),\quad
\gamma=\operatorname{atan2}(r_{21},r_{11}).
$$

必须用双参数的 $$\operatorname{atan2}$$，单参数 $$\tan^{-1}$$ 会丢掉象限。$$\cos\beta=0$$（$$\beta=\pm90^\circ$$）时 $$\alpha$$ 与 $$\gamma$$ 只能确定和或差，这是欧拉角表示本身的奇异，与机械臂构型无关。

**例：** 由

$$
R=\begin{bmatrix}-0.250&0.433&-0.866\\0.433&-0.750&-0.500\\-0.866&-0.500&0.000\end{bmatrix}
$$

得 $$\sqrt{r_{11}^2+r_{21}^2}=\sqrt{0.0625+0.1875}=0.5$$，于是 $$\beta=\operatorname{atan2}(0.866,0.5)=60^\circ$$，$$\alpha=\operatorname{atan2}(-0.5,0)=-90^\circ$$，$$\gamma=\operatorname{atan2}(0.433,-0.25)=120^\circ$$。代回 $$R_z(120^\circ)R_y(60^\circ)R_x(-90^\circ)$$ 可逐元素复现 $$R$$。

> 课程讲义这道例题给出的答案为 $$\alpha=90^\circ,\ \beta=40.89^\circ,\ \gamma=-60^\circ$$，代回后不能复现原矩阵。错误有三处：俯仰角公式的分子误写为 $$-r_{32}$$（应为 $$-r_{31}=0.866$$），且分母 $$\sqrt{0.0625+0.1875}=0.5$$ 被当作 1 计算；横滚角用单参数反正切丢失了符号（$$r_{32}<0$$ 时应为 $$-90^\circ$$）；偏航角分子误用 $$-r_{21}$$，又未按 $$r_{11}<0$$ 修正象限。正确结果为 $$\alpha=-90^\circ,\ \beta=60^\circ,\ \gamma=120^\circ$$。
{: .prompt-warning }

### 柱坐标与球坐标

柱坐标型和球坐标型机器人的末端位置也可以写成基本变换的组合。柱坐标先沿 $$x$$ 平移 $$r$$，再绕 $$z$$ 转 $$\theta$$，最后沿 $$z$$ 平移 $$z$$，三步都绕固定轴，故 $$T=D_z(z)R_z(\theta)D_x(r)$$，末端位置为 $$(r\cos\theta,\ r\sin\theta,\ z)$$。球坐标先沿 $$z$$ 平移 $$r$$，再绕 $$y$$ 转 $$\alpha$$，再绕 $$z$$ 转 $$\beta$$，得 $$T=R_z(\beta)R_y(\alpha)D_z(r)$$，位置为 $$(r\sin\alpha\cos\beta,\ r\sin\alpha\sin\beta,\ r\cos\alpha)$$。

## 用标准 D–H 求正解
{: #forward-kinematics }
标准 Denavit–Hartenberg（D–H）约定把第 $$i$$ 个关节的轴记作 $$z_{i-1}$$。对中间坐标系，令 $$x_i$$ 沿 $$z_{i-1}$$ 与 $$z_i$$ 的公法线，原点 $$O_i$$ 取在公法线与 $$z_i$$ 的交点，再用右手定则确定 $$y_i$$。两轴相交时，$$a_i=0$$，可用垂直于两轴的方向作为 $$x_i$$。平行轴可选便于读数的公法线。基座原点取在第一关节轴上。末端系可根据法兰或工具定义选取，若工具定义不满足 D–H 约束，就追加固定工具变换。

| 参数 | 几何定义 |
| --- | --- |
| $$\theta_i$$ | 绕 $$z_{i-1}$$ 从 $$x_{i-1}$$ 转到 $$x_i$$ 的有向角 |
| $$d_i$$ | 沿 $$z_{i-1}$$ 从 $$O_{i-1}$$ 到公法线的有向距离 |
| $$a_i$$ | 沿 $$x_i$$ 从 $$z_{i-1}$$ 到 $$z_i$$ 的有向距离 |
| $$\alpha_i$$ | 绕 $$x_i$$ 从 $$z_{i-1}$$ 转到 $$z_i$$ 的有向角 |

转动关节（R）把 $$\theta_i$$ 写成关节角加固定零位偏置。移动关节（P）把 $$d_i$$ 写成关节位移加固定偏置。用统一的长度单位填表。手算可以用度，调用常见编程语言的三角函数前要将角度转换为弧度。修正 D–H（Craig）约定把第 $$i$$ 个关节轴记作 $$z_i$$，变换次序为 $$R_x(lpha_{i-1})T_x(a_{i-1})R_z(	heta_i)T_z(d_i)$$，两种参数表不能混用。

把第 $$i$$ 行代入相邻坐标系的变换。以下四个因子均表示齐次变换。记 $$c_i=\cos\theta_i,\ s_i=\sin\theta_i,\ C_i=\cos\alpha_i,\ S_i=\sin\alpha_i$$。

$$
\begin{aligned}
A_i&={}^{i-1}T_i
=R_z(\theta_i)\,T_z(d_i)\,T_x(a_i)\,R_x(\alpha_i)\\[3pt]
&=\begin{bmatrix}
c_i&-s_i C_i&s_i S_i&a_i c_i\\
s_i&c_i C_i&-c_i S_i&a_i s_i\\
0&S_i&C_i&d_i\\
0&0&0&1
\end{bmatrix}.
\end{aligned}
$$

从基座到末端按关节编号相乘。最终矩阵的平移列和旋转块给出末端位姿，中间变换还提供后续计算雅可比所需的关节轴和原点。

$$
{}^0T_n=A_1A_2\cdots A_n.
$$

以肘型 RRR 为例，肩高为 $$h$$，两段臂长为 $$L_2,L_3$$。D–H 表的三行 $$ (a_i,\alpha_i,d_i,\theta_i) $$ 依次为 $$ (0,90^\circ,h,\theta_1) $$、$$ (L_2,0,0,\theta_2) $$ 和 $$ (L_3,0,0,\theta_3) $$。连乘后，令 $$\rho=L_2\cos\theta_2+L_3\cos(\theta_2+\theta_3)$$，末端位置为

$$
\mathbf p=
\begin{bmatrix}
\rho\cos\theta_1\\
\rho\sin\theta_1\\
h+L_2\sin\theta_2+L_3\sin(\theta_2+\theta_3)
\end{bmatrix}.
$$

三角度为零时，$$\mathbf p=(L_2+L_3,0,h)^\mathsf T$$，与两段臂沿 $$+x_0$$ 水平伸直的图形一致。用这种一眼能看出的构型核对轴向和零位，再用 $$R^\mathsf TR=I$$、$$\det R=1$$ 检查旋转块。

### 从关节速度到点速度
{: #geometric-jacobian }
对固连于机器人某一连杆的点 $$P$$，记 $$\mathbf p$$ 为其位置，$$\mathbf p_{i-1}$$ 和 $$\mathbf z_{i-1}$$ 为第 $$i$$ 个关节轴上的原点和单位方向，均在基座系表示。将点的线速度和所在连杆的角速度堆叠成 $$\boldsymbol\nu=(\mathbf v^\mathsf T,\boldsymbol\omega^\mathsf T)^\mathsf T=J(\mathbf q)\dot{\mathbf q}$$，几何雅可比的第 $$i$$ 列为

$$
J_{:,i}=
\begin{cases}
\begin{bmatrix}\mathbf z_{i-1}\times(\mathbf p-\mathbf p_{i-1})\\\mathbf z_{i-1}\end{bmatrix},
 & \text{转动关节},\\[4pt]
\begin{bmatrix}\mathbf z_{i-1}\\\mathbf 0\end{bmatrix},
 & \text{移动关节}.
\end{cases}
$$

若关节在该连杆下游，对应列为零。计算末端、TCP 或质心的速度时，叉积中的位置应采用相应点。线速度块也可由 $$J_v=\partial\mathbf p/\partial\mathbf q$$ 独立核验。从速度关系求加速度时，还要计入雅可比随构型变化的项 $$\dot J\dot{\mathbf q}$$。

做速度逆解时，先选定任务分量，再看相应雅可比的秩。例如平面 2R 的位置任务使用 $$2\times2$$ 位置雅可比。方阵满秩时可解线性方程 $$J\dot{\mathbf q}=\boldsymbol\nu_{\mathrm d}$$。秩下降时，可实现的速度方向减少。接近奇异构型时，有些方向会要求很大的关节速度，数值实现要结合速度限幅或阻尼最小二乘。

## 平面 2R 的两支逆解
{: #planar-2r }
设两段连杆长为 $$L_1,L_2>0$$，两个关节绕同向的 $$z$$ 轴旋转。标准 D–H 表中 $$a_1=L_1,\ a_2=L_2$$，所有 $$d_i,\alpha_i$$ 为零。令末端朝向 $$\phi=\theta_1+\theta_2$$，正解为

$$
\begin{aligned}
x&=L_1\cos\theta_1+L_2\cos\phi,\\
y&=L_1\sin\theta_1+L_2\sin\phi,\\
{}^0R_2&=R_z(\phi).
\end{aligned}
$$

只给定目标点 $$(x,y)$$ 时，先将两条位置等式平方相加。由 $$\cos(\phi-\theta_1)=\cos\theta_2$$ 得

$$
D=\cos\theta_2=\frac{x^2+y^2-L_1^2-L_2^2}{2L_1L_2}.
$$

$$\lvert D\rvert\le1$$ 是不考虑关节限位时的可达条件，等价于 $$\lvert L_1-L_2\rvert\le\sqrt{x^2+y^2}\le L_1+L_2$$。对可达目标，保留正负两支的正弦值，并分别求相应的 $$\theta_1$$。

$$
\begin{aligned}
s_2&=\pm\sqrt{1-D^2},\\
\theta_2&=\operatorname{atan2}(s_2,D),\\
\theta_1&=\operatorname{atan2}(y,x)
-\operatorname{atan2}(L_2s_2,L_1+L_2D).
\end{aligned}
$$

第一项 $$\operatorname{atan2}(y,x)$$ 是基座到目标点的方位角。第二项是目标连线相对于第一段连杆的有向夹角。$$\operatorname{atan2}(y,x)$$ 根据两个分量确定象限，遇到两个输入同时为零时要回到几何条件判断角度是否可确定。

**例题。** 取 $$L_1=2,\ L_2=1$$，目标点为 $$(2,1)$$。此时 $$D=0$$，两支的 $$\theta_2$$ 为 $$\pm90^\circ$$。正支的 $$\theta_1=26.565^\circ-26.565^\circ=0^\circ$$。负支的 $$\theta_1=26.565^\circ+26.565^\circ\approx53.130^\circ$$。

![两组平面 2R 构型都由基座到达目标点 (2,1)。第一支肘点在 (2,0)，第二支肘点在 (1.2,1.6)。](/assets/notes/robotics/eeee3076-kinematics/planar-2r-branches.png){: width="630" }

两支的末端朝向分别是 $$90^\circ$$ 和约 $$-36.870^\circ$$。如果还要求末端朝向 $$\phi=90^\circ$$，只保留第一支。一般给定平面位姿时，可从目标旋转矩阵读出 $$\phi=\operatorname{atan2}(r_{21},r_{11})$$，再检查每支是否满足 $$\theta_1+\theta_2\equiv\phi\pmod{2\pi}$$。

在完全伸直或折叠的构型，$$\sin\theta_2=0$$。二维位置雅可比的行列式为 $$L_1L_2\sin\theta_2$$，此时末端只能沿垂直于两杆的方向瞬时移动。对于非零目标点，两支解在可达半径的边界合并。若 $$L_1=L_2$$ 且目标点为原点，则 $$\theta_2=\pi$$（模 $$2\pi$$），仅给定位置时 $$\theta_1$$ 可任取。若同时给定朝向 $$\phi$$，则 $$\theta_1=\phi-\pi$$（模 $$2\pi$$）。

## SCARA 与球腕六轴逆解
{: #spatial-ik }
### 从矩阵里分离关节变量

写出 $$A_1(q_1)\cdots A_n(q_n)=T_{\mathrm d}$$。可比较平移列或旋转矩阵中的元素，也可以左乘 $$A_1^{-1}$$，令 $$A_1^{-1}T_{\mathrm d}=A_2\cdots A_n$$。找右侧的常数元素或只含少量关节变量的元素，列式并逐步消元。若机械臂能投影到简单的平面，先用图形找出余弦定理和方位角对应的量，再用变换矩阵复核。

### SCARA 的平面位置、升降与朝向

对常见的四轴 SCARA（关节 1、2、4 转动，关节 3 竖直移动），前两个转动关节决定 $$p_x,p_y$$，直接套用平面 2R 的位置逆解。移动轴正方向朝下，故 $$p_z=-d_3-d_4$$，其中 $$d_4$$ 是固定偏置。末端 $$z$$ 轴朝下，姿态可写作 $$R=R_z(\phi)R_x(\pi)$$，其中 $$\phi=\theta_1+\theta_2-\theta_4$$。因此对每支平面解都有

$$
d_3=-p_z-d_4,\qquad
\phi=\operatorname{atan2}(r_{21},r_{11}),\qquad
\theta_4=\theta_1+\theta_2-\phi .
$$

若基座高度或关节正方向的约定不同，就从实际正解的平移列和旋转列重新读出符号。给定完整姿态时，还要检查目标旋转是否符合末端 $$z$$ 轴朝下的条件。

### 球腕六轴的位置与姿态解耦

当第 4、5、6 个转动关节的轴线交于同一点（球腕），腕心的位置由前三轴决定。后三轴转动时腕心固定，有偏移的工具原点会随姿态改变位置。对腕心到末端沿末端 $$+z$$ 轴相距 $$d_6$$ 的常见结构，给定 $$ {}^0T_{6,\mathrm d} $$ 后，取目标平移 $$\mathbf p_{\mathrm d}$$ 和目标旋转 $$R_{\mathrm d}$$ 的第三列 $$\mathbf a$$，可先求腕心再求腕部旋转。

$$
\mathbf p_w=\mathbf p_{\mathrm d}-d_6\mathbf a,\qquad
{}^3R_{6,\mathrm d}=\bigl({}^0R_3(q_1,q_2,q_3)\bigr)^\mathsf T R_{\mathrm d}.
$$

1. 由 $$\mathbf p_w$$ 求前三轴各支候选解，算出各支的 $$ {}^0R_3 $$。
2. 将对应的 $$ {}^3R_{6,\mathrm d} $$ 与 $$ {}^3R_4\,{}^4R_5\,{}^5R_6 $$ 作比较，求后三轴。角度提取公式取决于腕部 D–H 表。
3. 若提取式的分母趋近于零，检查腕部是否处于奇异构型。例如在腕首尾轴共线时，姿态可能只约束两个腕角的和或差。应从矩阵直接求受约束的组合，再结合关节限位选角。

### 复核逆解

生成候选解后，先按固定偏置还原关节坐标，枚举限位内的等价角，再将每组解代回正运动学。位置误差可取 $$\lVert\mathbf p-\mathbf p_{\mathrm d}\rVert_2$$，姿态误差可取相对旋转 $$R_{\mathrm d}^\mathsf TR$$ 的转角。计算反余弦或平方根时，只对落在浮点容差内的越界量做截断。连续轨迹通常从候选解中选与上一构型接近的一支，并检查关节速度与奇异构型。

## 例题：DOBOT CR3 六轴机械臂
{: #dobot-cr3 }
### 由 D–H 表求正解

以下采用 DOBOT CR3 的坐标系、尺寸与零位模型。$$q_i$$ 是模型输入的关节角，$$\theta_i=q_i+\delta_i$$ 是代入标准 D–H 矩阵的角度。

| $$i$$ | $$a_i$$ (mm) | $$\alpha_i$$ | $$d_i$$ (mm) | $$\delta_i$$ |
| --- | ---: | ---: | ---: | ---: |
| 1 | 0 | $$90^\circ$$ | 134.8 | $$0^\circ$$ |
| 2 | 274 | $$0^\circ$$ | 0 | $$90^\circ$$ |
| 3 | 230 | $$0^\circ$$ | 0 | $$0^\circ$$ |
| 4 | 0 | $$-90^\circ$$ | 128.3 | $$-90^\circ$$ |
| 5 | 0 | $$90^\circ$$ | 116 | $$0^\circ$$ |
| 6 | 0 | $$0^\circ$$ | 105 | $$0^\circ$$ |

取 $$\mathbf q=(-60,-45,70,-35,-90,45)^\circ$$。加偏置后 $$\boldsymbol\theta=(-60,45,70,-125,-90,45)^\circ$$。逐项相乘得到

$$
{}^0T_6\approx
\begin{bmatrix}
-0.55098&0.67377&-0.49240&-104.469\\
-0.45989&0.24722&0.85287&-75.654\\
0.69636&0.69636&0.17365&669.469\\
0&0&0&1
\end{bmatrix}.
$$

下列逆解以未舍入的 $$ {}^0T_6 $$ 为目标。显示矩阵的舍入值适合核对数量级和符号。

### 由完整位姿求逆解分支

CR3 模型中关节 2、3、4 的轴互相平行，关节 4、5、6 的轴没有共同交点。可先消去第六轴的轴向偏移，再利用平行轴把中间关节的求解化为平面 2R。以下推导使用 D–H 角 $$\theta_i$$，并设目标旋转的第三列为 $$\mathbf a$$、末端位置为 $$\mathbf p$$。

令 $$\mathbf b=\mathbf p-d_6\mathbf a$$，它是坐标系 $$\{5\}$$ 的原点。将它在水平面投影，定义 $$U$$ 为投影沿 $$(\cos\theta_1,\sin\theta_1,0)^\mathsf T$$ 的有向分量。第 4 行 D–H 的 $$d_4$$ 给出垂直于该方向的水平偏移。由此得到

$$
U=\pm\sqrt{b_x^2+b_y^2-d_4^2},\qquad
\theta_1=\operatorname{atan2}(b_y,b_x)+\operatorname{atan2}(d_4,U).
$$

根号内为负时没有实数肩部解，为零时两支合并。对每个 $$\theta_1$$，令 $$\mathbf e_r=(\cos\theta_1,\sin\theta_1,0)^\mathsf T$$、$$\mathbf e_t=(\sin\theta_1,-\cos\theta_1,0)^\mathsf T$$，并记 $$\gamma=\theta_2+\theta_3+\theta_4$$。由目标旋转的第三列可读出

$$
\begin{aligned}
\cos\theta_5&=\mathbf e_t^\mathsf T\mathbf a,\\
\sin\theta_5&=\pm\sqrt{(\mathbf e_r^\mathsf T\mathbf a)^2+a_z^2},\\
\gamma&=\operatorname{atan2}\!\left(\frac{a_z}{\sin\theta_5},
                         \frac{\mathbf e_r^\mathsf T\mathbf a}{\sin\theta_5}\right).
\end{aligned}
$$

用 $$\operatorname{atan2}(\sin\theta_5,\cos\theta_5)$$ 得到两支腕角。以下步骤适用于 $$\sin\theta_5\ne0$$。若 $$\sin\theta_5=0$$，姿态的第三列无法确定 $$\gamma$$，需回到完整位姿方程处理该奇异分支。

扣除 $$d_1,d_5$$ 对位置的贡献后，$$u=U+d_5\sin\gamma$$、$$v=b_z-d_1-d_5\cos\gamma$$ 满足

$$
\begin{bmatrix}u\\v\end{bmatrix}
= a_2\begin{bmatrix}\cos\theta_2\\\sin\theta_2\end{bmatrix}
+ a_3\begin{bmatrix}\cos(\theta_2+\theta_3)\\\sin(\theta_2+\theta_3)\end{bmatrix}.
$$

将 $$(u,v)$$ 和臂长 $$(a_2,a_3)$$ 代入平面 2R 的公式，得到 $$\theta_2,\theta_3$$，再求 $$\theta_4=\gamma-\theta_2-\theta_3$$。最后算出 $$M=({}^0R_5)^\mathsf T R_{\mathrm d}$$。第 6 行的 $$\alpha_6=0$$，所以 $$M=R_z(\theta_6)$$，可以读出 $$\theta_6=\operatorname{atan2}(M_{21},M_{11})$$。

每支候选解减去零位偏置后得到模型输入 $$q_i$$。下表列出主值区间内恢复目标的两组构型（单位为度，保留三位小数）。若机构允许多圈旋转，可进一步按限位枚举相差整圈的角度。

| 分支 | $$q_1$$ | $$q_2$$ | $$q_3$$ | $$q_4$$ | $$q_5$$ | $$q_6$$ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 第一支 | −60.000 | −45.000 | 70.000 | −35.000 | −90.000 | 45.000 |
| 第二支 | −60.000 | 18.004 | −70.000 | 41.996 | −90.000 | 45.000 |

用表内舍入后的角度代回正解，两支位置误差均小于 $$0.002\,\mathrm{mm}$$。两支的末端姿态相同，下面比较它们的瞬时速度响应。

### 用同一条运动链求雅可比
{: #cr3-jacobian }
CR3 的六列均使用转动关节公式，常数零位偏置满足 $$\dot\theta_i=\dot q_i$$。例如 $$\mathbf p_0=\mathbf 0$$、$$\mathbf z_0=(0,0,1)^\mathsf T$$，第一列是 $$(-p_{6,y},p_{6,x},0,0,0,1)^\mathsf T$$。第六轴上有 $$\mathbf p_6-\mathbf p_5=d_6\mathbf z_5$$，因此第六列的线速度块为零，角速度块为 $$\mathbf z_5$$。

**同一位姿，两种速度响应。** 代入上面求得的两组逆解构型，只令 $$\dot q_3=0.1\,\mathrm{rad/s}$$，其余关节速度为零。用各自的第三列乘以 $$0.1$$，得到以下基座系中的瞬时线速度。

| 逆解分支 | $$v_x$$ (mm/s) | $$v_y$$ (mm/s) | $$v_z$$ (mm/s) |
| --- | ---: | ---: | ---: |
| 第一支 | −17.046 | 29.525 | −18.046 |
| 第二支 | −13.704 | 23.737 | 9.797 |

两组构型下，第三关节轴的方向相同，但轴线所经过的 $$\mathbf p_2$$ 不同。叉积的力臂随肘部构型改变，所以第一支在这一瞬间使末端下降，第二支使末端上升。

### 用雅可比解释逆解中的奇异分支

对 CR3 的 $$6\times6$$ 几何雅可比，$$\det J=0$$ 意味着有些末端瞬时速度无法由关节速度实现。用本例按线速度、角速度排列的行次序，可以将行列式写成

$$
\det J=a_2a_3\sin\theta_3\,\sin\theta_5\,U,\qquad
U=a_2\cos\theta_2+a_3\cos(\theta_2+\theta_3)-d_5\sin\gamma .
$$

手算时可以把速度参考点从 $$O_6$$ 移到 $$O_5$$。这一步给线速度加上角速度的线性组合，保留行列式。再以基座竖直方向为轴转动表达坐标，把第一关节的径向方向对齐 $$x$$ 轴。此时 $$O_5$$ 的水平切向速度行只在第一列有分量 $$U$$。沿该行展开，把第二列和第三列依次减去各自的后一列，剩余行列式可分成肘部的平面运动和腕部的角速度两部分。

| 奇异条件 | 与逆解的对应关系 |
| --- | --- |
| $$U=0$$（肩部） | $$b_x^2+b_y^2=d_4^2$$，肩部的两个平方根分支合并。 |
| $$\sin\theta_3=0$$（肘部） | 平面 2R 的两段臂共线，两个肘部解合并。 |
| $$\sin\theta_5=0$$（腕部） | 姿态的第三列无法单独确定 $$\gamma$$，常规腕部公式中的除法失效。 |

以正解得到的 $$\mathbf p_5$$ 复核，$$U=\mathbf e_r^\mathsf T\mathbf p_5$$。上面的两个数值构型均避开表中的条件，其雅可比的秩均为 6。
