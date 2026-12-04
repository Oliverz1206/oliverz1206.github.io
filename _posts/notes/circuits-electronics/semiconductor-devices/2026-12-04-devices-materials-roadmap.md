---
title: "Semiconductor Devices and Electronic Materials | 半导体器件与电子材料笔记导读"
date: 2026-12-04 00:00:00 +0800
note_order: 39
slug: devices-and-materials
categories: [Notes, "Circuits & Electronics", "Semiconductor Devices"]
tags: [notes, ece526, electronic materials]
description: 半导体器件物理与电子材料两组笔记的知识结构、阅读顺序与依赖关系、常用参数，以及一道把器件静电学与材料工艺连起来的例题。
math: true
---

这里有两组笔记。第一组是半导体器件物理：从能带和载流子统计出发，推导 PN 结、金半接触、BJT、MOS 电容和 MOSFET 的电学模型，主要参考 Muller 与 Kamins《Device Electronics for Integrated Circuits》（第 3 版）和[胡正明《Modern Semiconductor Devices for Integrated Circuits》](https://www.chu.berkeley.edu/modern-semiconductor-devices-for-integrated-circuits-chenming-calvin-hu-2010/)。第二组是电子材料：材料的结构与物性、制备工艺、表征方法，以及硅、化合物半导体、碳基与有机材料、共价有机框架等材料体系。

两组笔记的连接点是：器件模型给出“理想材料应当表现成什么样”，材料部分解释“真实材料为什么偏离理想、怎样测出偏离”。例如阈值电压公式里的 $$Q_{\rm eff}$$、$$D_{it}$$、迁移率和寿命，都是由材料与工艺决定的参数。

## 器件物理

| 顺序 | 笔记 | 核心内容 |
| --- | --- | --- |
| 1 | [能带、掺杂与平衡载流子]({% link _posts/notes/circuits-electronics/semiconductor-devices/2026-12-04-ece526-carrier-statistics.md %}) | 晶体结构与晶面、能带与有效质量、态密度与费米统计、补偿掺杂、电离与冻析 |
| 2 | [漂移、扩散与复合]({% link _posts/notes/circuits-electronics/semiconductor-devices/2026-12-04-ece526-transport-recombination.md %}) | 迁移率与电导率、扩散与爱因斯坦关系、准费米能级、SRH/辐射/Auger 复合、连续性方程、扩散长度与表面复合 |
| 3 | [PN 结的静电学、电流与储存电荷]({% link _posts/notes/circuits-electronics/semiconductor-devices/2026-12-04-ece526-pn-junction.md %}) | 耗尽近似、结电容、理想二极管方程、非理想电流、击穿、储存电荷与温度特性、隧道二极管 |
| 4 | [金半接触、异质结与光电器件]({% link _posts/notes/circuits-electronics/semiconductor-devices/2026-12-04-ece526-contacts-optoelectronics.md %}) | 肖特基势垒与热发射、欧姆接触与 TLM、MESFET/JFET、异质结与 HEMT、太阳电池、LED、光电二极管 |
| 5 | [双极型晶体管]({% link _posts/notes/circuits-electronics/semiconductor-devices/2026-12-04-ece526-bipolar-transistors.md %}) | 电流分量与增益、Gummel 数与 Gummel 图、Ebers–Moll、Early 效应、渡越时间、HBT |
| 6 | [MOS 电容与界面陷阱]({% link _posts/notes/circuits-electronics/semiconductor-devices/2026-12-04-ece526-mos-capacitance.md %}) | 平带与阈值、积累/耗尽/反型、高低频与准静态 C–V、深耗尽、氧化层电荷、$$D_{it}$$ 的四种测法 |
| 7 | [MOSFET、短沟道效应与器件演进]({% link _posts/notes/circuits-electronics/semiconductor-devices/2026-12-04-ece526-mosfet-scaling.md %}) | 体效应、长沟道 I–V、速度饱和与虚源模型、迁移率退化、阈值滚降/DIBL/SS、栅漏电与 GIDL、缩放规则、多栅器件、浮栅存储、TCAD 读图 |

**依赖关系。** 第 1、2 篇是全部器件的基础。PN 结（第 3 篇）同时是 BJT（第 5 篇）和 MOSFET 源漏结的基础。MOS 电容（第 6 篇）给出阈值和表面势，MOSFET（第 7 篇）在此之上加入沟道输运和二维静电学。已有电路基础的读者可以直接从第 6、7 篇入手，遇到亚阈值电流、漏电或复合问题时再回查第 2、3 篇。

## 电子材料

| 顺序 | 笔记 | 核心内容 |
| --- | --- | --- |
| 1 | [晶体结构、衍射与材料物性]({% link _posts/notes/circuits-electronics/electronic-materials/2026-12-04-materials-structure-properties.md %}) | 点阵与基元、晶面指数、对称性与物性禁戒、XRD 峰位与结构因子；力、电、光、热、磁性能；金属键、Matthiessen 定则与互连金属 |
| 2 | [图形转移、薄膜生长与增材制造]({% link _posts/notes/circuits-electronics/electronic-materials/2026-12-04-materials-fabrication.md %}) | 剥离与球磨、光刻胶与光刻流程、曝光方式与光源、分辨率与焦深、EBL 与纳米压印、离子注入、湿法/干法刻蚀、CMP、PVD/CVD/MOCVD/ALD、VLS 与水热、3D 打印 |
| 3 | [多尺度表征与高通量测量]({% link _posts/notes/circuits-electronics/electronic-materials/2026-12-04-materials-characterization.md %}) | 共聚焦/拉曼/STED、电镜原理与信号、TEM/SEM/STEM 衬度、球差、EDS/EELS、AFM、原位联用、X 射线显微/FIB-SEM/电子断层/APT、自主实验室、CD-SEM、XAS、冷冻电镜 |
| 4 | [硅、化合物半导体与应用需求]({% link _posts/notes/circuits-electronics/electronic-materials/2026-12-04-materials-inorganic-semiconductors.md %}) | 逻辑/射频/功率/光电对材料的要求；Si 的结构、间接带隙、Si/SiO₂ 界面、提纯与拉晶、SiGe 应变；GaAs、SiC、GaN、Ga₂O₃ 的结构、生长与器件 |
| 5 | [碳基低维材料与有机半导体]({% link _posts/notes/circuits-electronics/electronic-materials/2026-12-04-materials-carbon-organic.md %}) | 石墨烯狄拉克锥与三类开隙方法、碳纳米管手性；共轭与 HOMO/LUMO、小分子与导电聚合物、OLED 与 OPV |
| 6 | [共价有机框架]({% link _posts/notes/circuits-electronics/electronic-materials/2026-12-04-materials-covalent-organic-frameworks.md %}) | 网格化学、连接化学与拓扑、四种合成方法、结构表征；层内/层间输运、D–A 设计、极化子；传感器与忆阻器 |

## 常用参数与约定

除特别说明，两组笔记均取 300 K、$$q>0$$ 为元电荷，能量单位 eV，长度单位 cm。

| 量 | 取值 | 备注 |
| --- | --- | --- |
| 热电压 $$U_T=kT/q$$ | 25.85 mV | $$\ln(10)U_T\simeq 59.5$$ mV，即 60 mV/dec 的来源 |
| 真空介电常数 $$\varepsilon_0$$ | $$8.854\times10^{-14}$$ F/cm | |
| Si：$$\varepsilon_r$$、$$E_g$$、$$\chi$$ | 11.7、1.12 eV、4.05 eV | |
| Si：$$N_C$$、$$N_V$$ | $$2.8\times10^{19}$$、$$1.04\times10^{19}\ \mathrm{cm^{-3}}$$ | |
| Si：$$n_i$$ | 本文取 $$10^{10}\ \mathrm{cm^{-3}}$$ | 较新的测量值约 $$9.7\times10^{9}$$，老教材常用 $$1.45\times10^{10}$$ |
| Si：低掺杂迁移率 $$\mu_n$$、$$\mu_p$$ | 约 1400、450 cm²/(V·s) | 随掺杂和温度下降 |
| Si：饱和速度 $$v_{\rm sat}$$ | 约 $$10^7$$ cm/s | |
| SiO₂：$$\varepsilon_r$$、$$E_g$$ | 3.9、约 9 eV | |

引用数值结果时应注明所用的 $$n_i$$。它对费米能级位置影响不大（$$n_i$$ 差 45%，$$\ln(N/n_i)$$ 只差约 0.37），但饱和电流正比于 $$n_i^2$$，同样的差别会变成约 2 倍。

## 例题：等效氧化层厚度与界面层

栅介质从 SiO₂ 换成 HfO₂ 等高介电常数（high-k）材料时，设目标是保持单位面积栅电容不变。忽略界面层时，等效氧化层厚度（EOT）定义为

$$
\mathrm{EOT}=t_{\rm high\text{-}k}\,\frac{\kappa_{\rm SiO_2}}{\kappa_{\rm high\text{-}k}} .
$$

取 $$\kappa_{\rm SiO_2}=3.9$$、$$\kappa_{\rm high\text{-}k}=20$$，1 nm EOT 对应约 5.13 nm 的物理厚度。直接隧穿电流随势垒厚度近似指数下降，所以加厚物理层能大幅抑制栅漏电；但 HfO₂ 的禁带和导带带阶都小于 SiO₂，缺陷也多，漏电并不按厚度比例自动下降。

真实栅叠层在 HfO₂ 与 Si 之间几乎总有一层 SiOₓ 界面层，用来保证界面态密度和迁移率。串联电容的 EOT 直接相加：0.5 nm SiO₂ 加 5.13 nm HfO₂，总 EOT 约 1.5 nm。若仍要 1 nm EOT，HfO₂ 只剩 0.5 nm 的等效厚度，物理厚度约 2.56 nm。界面层直接消耗了栅控的厚度预算，这是 EOT 难以继续缩小的主要原因。

high-k 的其他代价包括：氧空位等缺陷带来陷阱辅助隧穿和阈值漂移（BTI）；远程声子散射与库仑散射降低沟道迁移率；与多晶硅栅之间的费米能级钉扎和多晶硅耗尽，使工艺必须同时换成金属栅（HKMG），并分别为 NMOS 和 PMOS 选择功函数金属。

验证一个新栅叠层可按以下顺序：用 TEM 截面和椭偏核对各层物理厚度；用 MOS 电容的积累区电容求电学 EOT；由平带电压随 EOT 的变化分离功函数差和固定电荷；用频率色散、迟滞和电导法评估界面态与边界陷阱；最后在相同等效电场下比较漏电和偏压温度应力漂移。相关方法分别见[ALD 与保形沉积]({% link _posts/notes/circuits-electronics/electronic-materials/2026-12-04-materials-fabrication.md %})、[MOS 电容与界面陷阱]({% link _posts/notes/circuits-electronics/semiconductor-devices/2026-12-04-ece526-mos-capacitance.md %})和[MOSFET 栅漏电与缩放]({% link _posts/notes/circuits-electronics/semiconductor-devices/2026-12-04-ece526-mosfet-scaling.md %})。
