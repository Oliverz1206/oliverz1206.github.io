---
title: Magnetics & Energy Conversion | 磁路、电感与机电能量转换
date: 2026-12-02 00:04:00 +0800
note_order: 20
slug: magnetics-and-energy-conversion
categories: [Notes, "Power & Energy", "Magnetics & Electric Machines"]
tags: [notes, eeee2056, magnetic circuits, inductance, electric machines]
description: 从旋转运动方程与机械负载出发，建立磁路和永磁体模型，推导自感、互感、磁场储能与电磁力，再用电负荷和磁负荷估算电机转矩，并整理三相功率与额定值。
math: true
---

这篇笔记整理自我在 UNNC 三年级修读的 **EEEE2056 Electrical Energy Conditioning and Control（H62ECC）** 课程第二学期电机部分的基础内容。电机把电能经磁场转换为机械能，分析它需要三样工具：描述负载的运动方程，描述磁场的磁路，以及把两者联系起来的能量守恒。具体电机的建模见[直流电机篇]({% link _posts/notes/power-energy/magnetics-electric-machines/2026-12-02-eeee2056-dc-machines.md %})和[交流电机篇]({% link _posts/notes/power-energy/magnetics-electric-machines/2026-12-02-eeee2056-ac-machines.md %})。

## 旋转运动与机械负载
{: #mechanics }

### 旋转运动的基本量

| 量 | 符号与单位 | 关系 |
| --- | --- | --- |
| 角位置 | $$\theta_m$$，rad | — |
| 角速度 | $$\omega_m$$，rad/s | $$\omega_m=d\theta_m/dt$$ |
| 角加速度 | $$\alpha$$，rad/s² | $$\alpha=d\omega_m/dt$$ |
| 转速 | $$n_m$$，r/min | $$n_m=60\omega_m/(2\pi)$$ |
| 转矩 | $$T$$，N·m | $$T=rF\sin\theta$$ |
| 转动惯量 | $$J$$，kg·m² | 质点 $$J=mr^2$$，实心圆盘 $$J=\tfrac12mr^2$$ |

![旋转物体上力的作用点、力臂与力矩方向](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image1.png){: width="174" }

转矩等于力与力臂的乘积，$$\theta$$ 是位置矢量与力之间的夹角。转动惯量在旋转运动中扮演质量的角色，于是有旋转形式的牛顿第二定律 $$T=J\alpha$$。恒定转矩转过角度 $$\theta$$ 做功 $$W=T\theta$$，一般情况下 $$W=\int T\,d\theta$$，瞬时功率为

$$
P=\frac{dW}{dt}=T\omega_m .
$$

例如 1 hp ≈ 746 W 的电机在 1500 r/min（157 rad/s）时输出转矩约 4.75 N·m。

### 机械负载的类型

负载所需转矩随转速变化的规律决定了电机的工作点。

| 负载 | 转矩–转速关系 | 典型来源 |
| --- | --- | --- |
| 恒转矩负载 | $$T_L$$ 与转速无关 | 提升重物、轴承静摩擦 |
| 线性负载 | $$T_L=B\omega$$ | 粘性摩擦，$$B$$ 为阻尼系数 |
| 抛物线负载 | $$T_L\propto\omega^2$$ | 风机、泵等空气动力或流体负载 |

![恒定负载的扭矩与转速关系](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image2.png){: width="231" }

![线性负载的扭矩与转速关系](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image3.png){: width="218" }

![抛物线型负载的扭矩与转速关系](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image4.png){: width="165" }

### 运动方程与四象限运行

电机电磁转矩 $$T_{em}$$ 与负载转矩 $$T_L$$ 之差使转子加速。若粘性摩擦单独列出，则

$$
T_{em}-T_L=J\frac{d\omega_m}{dt}+B\omega_m .
$$

$$T_{em}>T_L+B\omega_m$$ 时转速上升，反之下降，两者相等时达到稳态工作点。直线运动有对应的 $$F_{em}-F_L=m\,dv/dt+kv$$。

以转速为横轴、转矩为纵轴可分出四个象限。第一、三象限转矩与转速同号，电机做电动运行（正转或反转）。第二、四象限两者异号，电机吸收机械能，做制动或发电运行。电动车加速与再生制动就分别对应第一象限和第二象限。

**计算例。** 电机输出 20 N·m，恒转矩负载 15 N·m，总转动惯量 $$0.5\,\mathrm{kg\cdot m^2}$$，忽略摩擦。角加速度 $$\alpha=(20-15)/0.5=10\,\mathrm{rad/s^2}$$，从静止加速到 1500 r/min（157 rad/s）约需 15.7 s。

## 电磁学基本定律
{: #electromagnetic-laws }

| 定律 | 内容 | 用途 |
| --- | --- | --- |
| 安培环路定律 | $$\oint\mathbf H\cdot d\mathbf l=\sum I=NI$$ | 由电流求磁场强度，定义磁动势 |
| 法拉第定律 | $$e=d\lambda/dt$$，$$\lambda=N\phi$$ | 磁链变化产生感应电动势 |
| 楞次定律 | 感应电流的磁场阻碍原磁通的变化 | 判断感应电动势的方向 |
| 右手螺旋定则 | 四指沿电流方向，拇指指向线圈内的磁场方向 | 判断线圈磁场方向 |
| 弗莱明左手定则 | 磁场穿掌心，四指为电流，拇指为受力方向 | 电动机 |
| 弗莱明右手定则 | 磁场穿掌心，拇指为运动方向，四指为感应电流方向 | 发电机 |

磁场强度 $$H$$（A/m）与磁通密度 $$B$$（T）之间满足 $$B=\mu H=\mu_0\mu_rH$$，其中 $$\mu_0=4\pi\times10^{-7}\,\mathrm{H/m}$$。也可写成 $$B=\mu_0(H+M)$$，磁化强度 $$M=\chi_mH$$，磁化率 $$\chi_m=\mu_r-1$$。铁磁材料的 $$\mu_r$$ 在线性段可达数千，但会随磁通密度变化。

## 磁路
{: #magnetic-circuits }

### 磁路与电路的类比

在铁芯中，磁通沿铁芯闭合，可以像电路一样处理。

| 磁路 | 电路 | 关系 |
| --- | --- | --- |
| 磁动势 $$\mathcal F=NI$$（安匝，At） | 电动势 | 驱动磁通 |
| 磁通 $$\phi$$（Wb） | 电流 | $$\phi=\mathcal F/\mathcal R$$ |
| 磁阻 $$\mathcal R=l/(\mu A)$$（At/Wb，即 H⁻¹） | 电阻 | 与长度成正比，与磁导率和截面积成反比 |
| 磁通密度 $$B=\phi/A$$ | 电流密度 | 判断是否饱和 |
| 磁路的 KCL：节点磁通代数和为零 | KCL | 并联分支 |
| 磁路的 KVL：闭合回路磁压降之和等于磁动势 | KVL | 串联分支 |

![环形磁芯的线圈、截面与磁路长度](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image5.png){: width="248" }

![磁动势、磁阻和磁通量组成的等效磁路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image6.png){: width="202" }

环形磁芯中 $$H=NI/(2\pi r)$$。磁通与一匝线圈交链，磁链 $$\lambda=N\phi$$ 则与 $$N$$ 匝交链。

### 解磁路的步骤

1. 画出磁阻网络。长度沿磁力线测量，截面积垂直于磁力线取，叠片厚度（叠高）题目未给时视为不变。截面积变化的部分分段计算，用平均磁路长度。
2. 求磁动势。线圈为 $$NI$$，多线圈时按绕向和电流方向确定各自的极性；永磁体按下一节的模型处理。
3. 按串并联求总磁阻，求总磁通 $$\phi=\mathcal F/\mathcal R_{\mathrm{total}}$$，再用分流关系求各支路磁通。
4. 求磁链 $$N\phi$$、各截面的 $$B=\phi/A$$，并检查是否超过饱和磁通密度。

除非题目说明，按线性材料、无漏磁和无边缘效应计算，气隙截面积取与铁芯相同。

**计算例：带气隙的铁芯。** 铁芯 $$\mu_r=1000$$，平均磁路长 0.3 m，截面积 $$4\,\mathrm{cm^2}$$，开有 1 mm 气隙，线圈 200 匝、电流 2 A。

$$
\begin{gathered}
\mathcal R_{\mathrm{core}}=\frac{0.3}{4\pi\times10^{-7}\times1000\times4\times10^{-4}}\approx5.97\times10^{5}\,\mathrm{At/Wb},\\
\mathcal R_{g}=\frac{10^{-3}}{4\pi\times10^{-7}\times4\times10^{-4}}\approx1.99\times10^{6}\,\mathrm{At/Wb}.
\end{gathered}
$$

总磁阻约 $$2.59\times10^6\,\mathrm{At/Wb}$$，磁通 $$\phi=400/2.59\times10^6\approx1.55\times10^{-4}\,\mathrm{Wb}$$，$$B\approx0.39\,\mathrm T$$，磁链约 0.031 Wb·匝，电感 $$L=N^2/\mathcal R\approx15.5\,\mathrm{mH}$$。仅 1 mm 的气隙占了总磁阻的 77%，所以带气隙磁路的电感主要由气隙决定，对铁芯 $$\mu_r$$ 的变化不敏感。

### 漏磁与边缘效应

部分磁通不经过预定路径而经空气闭合，称为漏磁。电路中铜的电导率约是空气的 $$10^{20}$$ 倍，漏电流可以忽略。磁路中铁芯的磁导率只比空气大几千倍，漏磁无法忽略，也难以精确计算，只能尽量减小。气隙处磁力线向外鼓出，有效截面积变大，这是边缘效应。两者通常要用有限元等数值方法估算。

![气隙有无边缘效应时的磁通分布](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image7.png){: width="477" }

## 铁磁材料与铁损
{: #magnetic-materials }

### 饱和与磁滞

铁磁材料的 $$B$$–$$H$$ 曲线有线性区、拐点和饱和区。进入饱和后，$$\mu$$ 大幅下降，磁性能接近空气，漏磁也随之增加。理想磁性材料是 $$\mu_r$$ 恒定的线性材料。

![磁感应强度随磁场强度变化的饱和曲线](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image10.png){: width="297" }

交流励磁时，材料内部的磁畴翻转滞后于外加磁场，$$H$$ 降到零时仍留有剩磁，$$B$$–$$H$$ 轨迹形成磁滞回线。回线所围面积是每周期每单位体积消耗的能量。

![励磁电流与磁滞回线的对应关系](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image8.png){: width="428" }

| 材料 | 回线形状 | 用途 |
| --- | --- | --- |
| 软磁材料 | 回线窄，剩磁和矫顽力小 | 变压器和电机铁芯 |
| 硬磁材料 | 回线宽，剩磁和矫顽力大 | 永磁体 |

![不同形状的磁滞回线及其应用](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image9.png){: width="447" }

按导电性分，铁磁材料（铁、钴、镍及其合金）导电，亚铁磁材料（铁氧体）基本绝缘，后者的涡流损耗小，适合高频。温度升高时磁性能下降，超过居里温度后材料失去自发磁化。

### 铁损

铁芯损耗由磁滞损耗和涡流损耗组成。

$$
\begin{gathered}
P_h=k_hfB_{\max}^{\,n},\\
P_e=k_eB_{\max}^2f^2t^2,
\end{gathered}
$$

其中 $$n$$ 由材料决定，课程取 2；$$t$$ 为叠片厚度。交变磁通在整块铁芯中感应出涡流，产生 $$I^2R$$ 发热。把铁芯做成相互绝缘的薄叠片后，每片中的磁通和感应电动势减小，涡流路径的电阻增大，涡流损耗随 $$t^2$$ 下降。

## 永磁体
{: #permanent-magnets }

永磁体由剩磁 $$B_r$$ 和矫顽力 $$H_c$$ 描述。在磁路中可以把它表示为磁通源 $$\phi_r=B_rA_m$$ 并联内磁阻，或表示为磁动势 $$H_cl_m$$ 串联内磁阻，其中 $$l_m$$ 是沿磁化方向的长度。

假设无漏磁、铁芯磁导率无穷大，一个磁体加一个气隙的磁路满足

$$
\begin{gathered}
H_ml_m+H_gl_g=0,\\
B_mA_m=B_gA_g=\mu_0H_gA_g,\\
B_m=-\mu_0\frac{l_mA_g}{l_gA_m}H_m .
\end{gathered}
$$

最后一式是负载线。工作点是负载线与磁体第二象限退磁曲线的交点，负载线由磁体和气隙的尺寸决定。

**计算例。** 设退磁曲线为直线 $$B_m=B_r+\mu_0H_m$$（回复磁导率取 $$\mu_0$$），记 $$P=l_mA_g/(l_gA_m)$$，联立得 $$B_m=B_rP/(1+P)$$。$$B_r=1.2\,\mathrm T$$、$$l_m=5\,\mathrm{mm}$$、$$l_g=1\,\mathrm{mm}$$、截面相同时，$$P=5$$，$$B_m=B_g=1.0\,\mathrm T$$。气隙越长，$$P$$ 越小，工作点越往退磁方向移动。

用永磁体励磁不消耗电流，没有励磁铜耗，效率和功率因数更高，功率密度也更高。缺点是成本高、磁场不可调，使用不当（过大的反向磁场或高温）会退磁。理想的永磁材料应有高剩磁、高矫顽力、线性的第二象限特性和低温度敏感性。

## 电感与能量
{: #inductance }

### 自感、互感与点标记

线圈的自感定义为单位电流产生的磁链：

$$
L=\frac{\lambda}{i}=\frac{N\phi}{i}=\frac{N^2}{\mathcal R}=\frac{\mu N^2A}{l}.
$$

线性磁路中 $$L$$ 与电流无关，进入饱和后 $$\mathcal R$$ 增大，$$L$$ 下降，上式只能用于线性段。电感两端电压 $$v=L\,di/dt$$，储能 $$\tfrac12Li^2$$。

![单绕组磁路中的自感与磁通](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image11.png){: width="209" }

两个线圈绕在同一磁路上时，一个线圈的电流在另一个线圈中产生磁链。

$$
L_{21}=\frac{\lambda_{21}}{i_1}=\frac{N_1N_2}{\mathcal R}=L_{12},\qquad M=k\frac{N_1N_2}{\mathcal R},
$$

其中耦合系数 $$0\le k\le1$$，$$k=1$$ 表示无漏磁。互感由铁芯形状、材料和线圈布置决定，两个方向的互感相等。

![双绕组磁路中的互感与磁通](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image12.png){: width="250" }

点标记说明两线圈的磁通是相助还是相消。两个电流都流入（或都流出）带点端时磁通相加，互感项取正。一个流入、一个流出时磁通相减，互感项取负：

$$
v_1=L_1\frac{di_1}{dt}\pm M\frac{di_2}{dt},\qquad v_2=L_2\frac{di_2}{dt}\pm M\frac{di_1}{dt}.
$$

### 功率流与效率

机电能量转换器在转换过程中把一部分能量变成热：绕组铜损、铁芯铁损和机械损耗（摩擦、风阻）。功率流图从输入功率开始，逐项扣除损耗，得到输出功率。变压器没有运动部件，所以没有机械损耗：

$$
\eta=\frac{P_{\mathrm{out}}}{P_{\mathrm{out}}+P_{\mathrm{Cu,p}}+P_{\mathrm{Cu,s}}+P_{\mathrm{Fe}}}.
$$

![电动机和发电机的能量流向与损耗](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image13.png){: width="365" }

效率与功率因数是两回事。效率衡量有功功率中有多少成为有用输出，功率因数衡量视在功率中有多少是有功功率。

## 机电能量转换
{: #energy-conversion }

### 磁场储能

扣除铜损后，流入的电能一部分储存在磁场中，一部分转为机械能：

$$
dW_e=e\,i\,dt=i\,d\lambda=dW_f+dW_m .
$$

若没有运动，$$dW_m=0$$，电能全部转为磁场能。线性磁路中

$$
W_f=\int_0^{\phi}\mathcal F\,d\phi=\tfrac12\mathcal R\phi^2=\tfrac12Li^2 .
$$

换成场量，单位体积储能为 $$w_f=BH/2=B^2/(2\mu)$$。气隙中 $$\mu=\mu_0$$ 很小，同样的 $$B$$ 下储能密度远大于铁芯，所以磁场能主要储存在气隙中。

### 电磁力

可动部件位移 $$dx$$ 时，$$dW_f=i\,d\lambda-F\,dx$$。保持磁通不变（$$d\lambda=0$$），力等于磁场储能随位移的减少率。对一个气隙面积为 $$A$$、磁通密度为 $$B$$ 的气隙，衔铁移动 $$dx$$ 使气隙体积减小 $$A\,dx$$，于是

$$
F=\frac{B^2A}{2\mu_0}.
$$

![带弹簧和可动衔铁的磁路](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image14.png){: width="285" }

图中衔铁两侧各有一个气隙，总吸力为 $$B^2A/\mu_0$$。例如每个极面 $$4\,\mathrm{cm^2}$$、$$B=0.8\,\mathrm T$$ 时，总吸力约 204 N。

旋转运动的对应关系是 $$dW_f=i\,d\lambda-T\,d\theta$$。若通电绕组的磁阻随转子角度变化，转子会受转矩转向磁阻最小的位置，这就是磁阻转矩。磁阻随转子位置的变化程度称为凸极性（saliency）：圆柱形转子的凸极性为零，凸极转子的凸极性大。

## 电机的转矩与额定值
{: #machine-fundamentals }

### 导体上的力与电动势

导体以速度 $$v$$ 切割磁场时感应电动势 $$e=(\mathbf v\times\mathbf B)\cdot\mathbf l$$，正交时为 $$e=Blv$$。通电导体在磁场中受力 $$\mathbf F=i\,\mathbf l\times\mathbf B$$，正交时为 $$F=BIl$$。

在均匀磁场中旋转的单匝线圈，两条有效边各感应 $$vBl$$，在磁极下合计 $$e=2vBl$$。通以电流 $$i$$ 时，两条边受力形成的转矩为 $$T=2rilB\sin\theta$$，$$\theta$$ 为线圈平面法线与磁场的夹角。实际电机中电动和发电作用同时存在：电动机转动后产生反电动势 $$E$$，于是 $$I=(V-E)/R$$，转换的功率为 $$P=EI=VI-I^2R$$。

![定子磁极间的磁通分布](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image15.png){: width="281" }

分析时假设气隙磁场均匀、气隙宽度处处相同，磁通沿最短路径垂直穿过气隙。

可变磁阻电机是磁阻转矩的直接应用：依次给定子各相绕组通电，转子凸极每次转到与通电相磁阻最小的位置，从而连续转动。

![凸极转子与定子绕组的截面](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image16.png){: width="122" }

![转子极与定子磁场之间的夹角](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image17.png){: width="182" }

### 电负荷、磁负荷与转矩

磁负荷 $$B$$ 是一个极下气隙磁通密度的平均值。电负荷 $$A$$ 是气隙圆周单位长度上的总有效电流（A/m）：

$$
A=\frac{NZI}{2\pi R},
$$

其中 $$N$$ 为槽数，$$Z$$ 为每槽导体数，$$I$$ 为导体电流的有效值，$$R$$ 为气隙半径。

![三相十二槽定子、四极转子和气隙](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image18.png){: width="247" }

圆周上一段弧 $$R\,d\theta$$ 中的电流为 $$AR\,d\theta$$，受力 $$dF=BL\,AR\,d\theta$$，转矩 $$dT=BLAR^2d\theta$$。$$B$$ 与 $$A$$ 处处正交且均匀时，

$$
T=L\int_0^{2\pi}B(\theta)A(\theta)R^2d\theta=2\pi R^2LBA=2VBA,
$$

![沿气隙圆周取微元计算电流和扭矩](/assets/notes/power-energy/magnetics-electric-machines/eeee2056-magnetics/image19.png){: width="232" }

其中 $$V=\pi R^2L$$ 是定子内腔体积。实际电机写成 $$T=kBAV$$。转矩正比于转子体积，所以要提高转矩，就要增大电机尺寸或提高电、磁负荷。

**计算例。** 内径 50 mm、叠长 100 mm、$$B=0.5\,\mathrm T$$、$$A=20000\,\mathrm{A/m}$$。按内径计算，$$V=\pi\times0.025^2\times0.1\approx1.96\times10^{-4}\,\mathrm{m^3}$$，$$T=2VBA\approx3.93\,\mathrm{N\cdot m}$$。若给出 1 mm 气隙和 0.97 的叠压系数，应按气隙中线半径 24.5 mm 和有效铁长 $$0.97\times100\,\mathrm{mm}$$ 计算，得 $$T\approx3.66\,\mathrm{N\cdot m}$$。

### 槽与齿

导体放在铁芯槽中，而不是直接放在气隙里。这样气隙可以做得很小，同样的磁动势下 $$B$$ 更大。磁通几乎全部经过槽两侧的齿，槽内磁通很少，所以电磁力实际作用在铁芯齿上，而不是导体上，铁芯更能承受大的力。

槽和齿争夺气隙附近的空间。齿窄则铜多、电负荷高，但齿容易饱和，平均 $$B$$ 下降。齿宽则 $$B$$ 高，但铜截面小、电负荷低。最大转矩通常出现在齿宽与槽宽大致相等时。

### 电压、电流与额定值

- **电压** 受绝缘限制。电压越高，绕组与铁芯、相与相之间需要的绝缘越好。绝缘有温度上限（通常 100–180 °C），寿命随温度升高而缩短。
- **电流** 受发热限制。绕组 $$I^2R$$ 损耗和铁损必须散出，电机需要风扇乃至液冷。供电本身也有限制，例如三相 415 V、32 A 的电源由熔断器或断路器保护。
- **额定方式。** 连续额定指电机可长期运行并在安全温度下达到热平衡。短时（分数）额定指只能在一部分时间内工作，例如每小时运行 1 分钟。电磁弹射等短时大力装置常按秒级额定。
- **铭牌** 给出额定功率、电压、电流、转速、接线方式、绝缘等级和工作制等参数。

### 三相连接与功率因数

| 连接 | 相电压 | 相电流 | 总功率 |
| --- | --- | --- | --- |
| 星形（Y） | $$V_{ph}=V_L/\sqrt3$$ | $$I_{ph}=I_L$$ | $$P=3V_{ph}I_{ph}\cos\varphi=\sqrt3V_LI_L\cos\varphi$$ |
| 三角形（Δ） | $$V_{ph}=V_L$$ | $$I_{ph}=I_L/\sqrt3$$ | 同上 |

题目给出的三相电压一般指线电压。功率因数 $$\cos\varphi$$ 是电压与电流之间夹角的余弦，$$P=S\cos\varphi$$，$$Q=S\sin\varphi$$。功率因数低时，传送同样的有功功率需要更大的电流，供电线路、变压器和开关设备都要按视在功率选型，线路损耗也增加，所以需要提高或补偿功率因数。效率 $$\eta=P_{\mathrm{out}}/P_{\mathrm{in}}$$ 与功率因数无关。

## 计算与验证
{: #checks }

| 已知条件或目标 | 独立核对 |
| --- | --- |
| 解带气隙的磁路 | 气隙磁阻通常占主导，磁通应接近只算气隙时的结果 |
| 求磁通密度 | 用各段自己的截面积，检查是否超过约 1.5–1.8 T 的饱和水平 |
| 求电感 | $$L=N^2/\mathcal R$$ 与 $$L=\lambda/i$$ 两种算法结果应一致 |
| 求电磁吸力 | 数清气隙个数，每个气隙按 $$B^2A/(2\mu_0)$$ 计 |
| 三相功率 | 先确认给的是线值还是相值，再判断星形或三角形 |
