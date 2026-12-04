---
title: "2.5D/3D Integration & Thermal-Aware Design | 2.5D/3D 集成与热感知设计"
date: 2026-12-03 00:16:00 +0800
note_order: 56
slug: thermal-aware-2-5d-3d-design
categories: [Notes, "Circuits & Electronics", "Digital IC Design"]
tags: [notes, adic, digital IC design, 2.5D IC, 3D IC, chiplet, CoWoS, EMIB, UCIe, thermal-aware design]
description: 博士层第七篇，整理自我的 ADIC 文献综述。说明单片 SoC 走向芯粒集成的原因，区分 2.5D 硅中介层、局部硅桥与 3D 堆叠，概述 UCIe 标准的演进，分析温度与时序、漏电、电迁移之间的耦合，再按材料、物理设计、芯粒布局、快速热模型和强化学习布局五个层次梳理热感知设计的代表工作及其定量结果。
math: true
---

本篇属于博士层，整理自我在 ADIC 课程中完成的文献综述 *Thermal-Aware 2.5D and 3D IC Design: From Advanced Packaging to AI-Assisted EDA*。它把硕士层 [设计方法、测试与可靠性]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-ece539-design-test-reliability.md %}) 中的多芯片模块、良率和散热问题推到当前的先进封装，也与 [深亚微米器件与反相器]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-adic-device-and-inverter.md %}) 中的温度效应、[低功耗与能效设计]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-adic-low-power-design.md %}) 中的热点问题相连。

## 为什么走向芯粒集成
{: #motivation }

单片 SoC 继续变大会同时撞上几道墙：

- **良率**：随机缺陷下良率约为 $$e^{-AD_0}$$，芯片面积越大，良率下降越快；把大芯片拆成几个小芯粒，每个芯粒可以单独测试，只组装已知良好裸片（KGD）。
- **光罩尺寸**：单次曝光的最大面积有上限，超大芯片必须拼接或拆分。
- **存储带宽与互连能量**：AI 加速器需要的带宽远超片外封装引脚能提供的；数据搬运的能量比计算更高。
- **工艺灵活性**：逻辑用最先进节点，I/O、模拟和缓存可以留在成熟节点，降低成本。

异构集成把逻辑、存储、I/O 和加速器拆到不同的裸片上，再用高密度封装连回一个系统。

## 集成方式
{: #taxonomy }

| 方式 | 结构 | 代表技术 | 特点 |
| --- | --- | --- | --- |
| 2D | 单个裸片装在有机基板上 | 传统封装 | 片间互连密度低 |
| 2.5D：全局硅中介层 | 多个裸片并排放在一块大的硅中介层上，由中介层提供高密度布线 | TSMC CoWoS-S | 适合 GPU/加速器与多颗 HBM 的规则宽总线连接；中介层面积和成本大 |
| 2.5D：局部硅桥 | 只在相邻裸片的接口处嵌入一小块硅桥，其余部分用普通封装基板 | Intel EMIB | 硅面积小、成本低，适合连接点有限的布局 |
| 3D 堆叠 | 裸片竖直堆叠，用硅通孔（TSV）、微凸点或混合键合互连 | HBM、Intel Foveros、TSMC SoIC | 互连最短、密度最高，但散热最困难 |

英特尔 Panther Lake 是一个具体例子：计算模块用 Intel 18A，较大的 GPU 模块用 TSMC N3E，平台控制器用 TSMC N6，通过 Foveros-S 封装集成（[TechPowerUp](https://www.techpowerup.com/341807/intel-18a-gets-head-start-on-tsmc-n2-with-fab-52-ramp)）。

### 芯粒互连标准 UCIe

不同厂商的芯粒能否互连，取决于开放的裸片间接口标准。UCIe（Universal Chiplet Interconnect Express）是目前的主要标准：

| 版本 | 发布时间 | 主要内容 |
| --- | --- | --- |
| 1.0 | 2022 年 3 月 | 定义物理层、协议栈与封装形式 |
| 2.0 | 2024 年 8 月 | 支持 3D 封装，统一多芯粒系统的管理、调试与测试架构 |
| 3.0 | 2025 年 8 月 | UCIe-S 与 UCIe-A 的数据率从 32 GT/s 提高到 48 和 64 GT/s，增加运行时重校准等节能功能 |
| 4.0 | 2026 年 11 月 | 新增 UCIe.mem，标准化计算 SoC 与存储逻辑裸片之间的连接；改进能效，增加芯粒安全与车规可靠性功能 |

来源：[UCIe 3.0 发布新闻](https://www.businesswire.com/news/home/20250805909613/en)、[HPCwire 关于 UCIe 4.0 的报道](https://www.hpcwire.com/2026/11/12/ucie-consortium-tackles-the-memory-wall-with-new-4-0-chiplet-spec/)。

## 设计流程的变化
{: #flow }

单片 SoC 的实现和签核基本以一个裸片为边界。2.5D/3D 系统中，早期的架构划分决定了裸片间带宽、芯粒尺寸、HBM 位置、中介层或硅桥的拓扑、封装寄生、散热可行性、KGD 要求和组装良率。这些决定无法留到封装布局时再做，因为它们同时影响时序收敛、电源完整性、信号完整性、热可靠性和成本。设计流程因此从“先芯片后封装”变成芯片–封装协同设计。

## 温度是耦合最强的变量
{: #thermal-coupling }

- **横向集成**：为缩短连线把高功耗芯粒排得很紧，热点会互相叠加。
- **竖直堆叠**：远离散热器的有源层要穿过多层介质、键合层和硅才能散热，热阻增大；上下层还会互相加热。

温度随后影响几乎所有设计指标：

| 受影响的量 | 机制 |
| --- | --- |
| 延时 | 超阈值电压下迁移率下降使电路变慢；低电压下可能出现温度反转 |
| 漏电 | 随温度指数增加；漏电又产生热量，存在正反馈，极端情况下导致热失控 |
| 可靠性 | 电迁移寿命遵循 Black 方程，随温度指数缩短；温度梯度造成热应力 |
| 互连 | 金属电阻随温度增大，IR 压降和 RC 延时增大 |
| 时钟 | 温度梯度使不同区域的延时不同，增加时钟偏斜 |

所以一个按连线最优的布局，加上热约束后可能不再最优。热感知设计要在布局、布线和封装的循环中同时考虑温度。

## 热感知设计的五个层次
{: #five-levels }

### 材料层：高导热绝缘体

Koroglu 与 Pop（IEEE EDL, 2023）从材料出发：3D 堆叠中热量必须穿过层间介质，而 SiO₂ 的热导率很低，成为竖直散热的瓶颈。他们比较了 SiO₂、AlN 和 hBN：

- 用 AlN 替代 SiO₂，叠层的等效竖直热导率从 3.4 W/(m·K) 提高到 150 W/(m·K)，有利于把热量竖直导出；
- hBN 的面内热导率很高，适合把局部热点的热量横向扩散，并在热学上隔离相邻热点。

意义在于：如果材料层已经限制了散热路径，后面的布局和布线算法只能做有限的补偿。下一步需要在可制造的 3D 叠层中验证界面热阻、键合兼容性、介质可靠性和寿命。

### 物理设计层：热感知 3D 布局布线

Cong 与 Zhang（ISPD 2006）提出了一个把温度作为设计目标、贯穿布局规划、布局和布线的 3D 物理设计流程，并与热仿真器交换信息：

- **布局规划**：与 2D 布局规划相比，3D 布局规划把总线长减少约 90%，说明了竖直集成的互连优势；但只按线长优化会把高功耗块叠在一起。热感知的 3DFP-T 把最高温度比只按线长优化的结果降低 45%，代价是面积增加 28%、线长增加 14%。
- **布局**：热感知的 T3Place 把芯片温度降低约 30%。
- **布线与热通孔规划**：TMARS 用热 TSV 满足目标温度，与只按线长的 3D 布线器相比，最终温度降到原来的约 44%，线长只增加 2%、运行时间增加 76%；多级交替方向的通孔规划比按比例分配的启发式方法减少 69% 的热 TSV。

### 封装层：芯粒布局（TAP-2.5D）

TAP-2.5D（DATE 2021）把问题转到异构 2.5D 系统：芯粒并排放在中介层上，要决定芯粒位置、HBM 位置、芯粒间连线和封装面积。方法用“芯粒占用矩阵”表示候选布局，用模拟退火搜索，用 HotSpot 估算温度，用混合整数线性规划估算芯粒间线长。

| 案例 | 布局 | 峰值温度 | 芯粒间总线长 |
| --- | --- | --- | --- |
| 多 GPU 系统 | 紧凑布局 | 95.31 °C | 88,059 mm |
| 多 GPU 系统 | TAP-2.5D（无中继、非流水链路） | 91.25 °C | 96,906 mm |
| 多 GPU 系统 | TAP-2.5D（带中继站的链路） | 91.52 °C | 线长下降 |
| 华为 Ascend 910 | 紧凑布局 | 75.13 °C | 23,794 mm |
| 华为 Ascend 910 | TAP-2.5D | 75.47 °C | 16,597 mm |

多 GPU 的例子显示了温度与线长的取舍；Ascend 910 的例子则说明，若原有拓扑并非全局最优，热感知搜索也可能同时改善线长。

### 方法层：多保真度热模型（MFIT）

即使目标函数正确，布局优化也要评估大量候选方案，而异构封装的精细热仿真太慢，无法放进优化的内循环。MFIT（ACM TODAES, 2025）用低保真度模型快速探索、用高保真度模型校准少数候选。在 16、36、64 个芯粒的 2.5D 系统和 16×3 的 3D 系统上，它把热建模时间从数天缩短到秒级甚至毫秒级，精度损失可以忽略。剩下的问题是模型在不同叠层、散热条件、功耗图和芯粒几何之间的可迁移性。

### 搜索层：强化学习布局（RLPlanner）

RLPlanner（DATE 2024）把芯粒布局建模为序贯决策：智能体逐个放置芯粒，用动作掩码去掉不可行的位置，用微凸点分配估计连接，奖励函数结合线长与温度。它的快速热评估模型相对 HotSpot 的平均绝对误差约 0.25 K、速度快 120 倍以上；在相近运行时间下，线长–温度综合目标比模拟退火基线改善 20.28%。

## 近期扩展与评价
{: #extensions }

五项工作构成一条跨层次的设计链：材料改善物理散热通道，物理设计把温度纳入实现流程，TAP-2.5D 把优化推到封装级，MFIT 降低热评估成本，RLPlanner 用学习提高搜索效率。近期工作沿三个方向让这条链更真实：

- **热–机械协同优化**：STAMP-2.5D 指出，紧凑布局在造成热瓶颈的同时，还会因热膨胀系数不匹配产生机械应力，因此用有限元分析同时优化温度、应力和互连。
- **更精确的异构热模型**：3D-ICE 4.0 保留工业版图中材料的异质性和各向异性，采用自适应的竖直分层和温度感知的非均匀网格，面向 2.5D/3D 异构芯粒系统。
- **端到端评估**：ChiPBench 发现，一些 AI 布局算法在中间指标上表现良好，经过完整实现流程后的最终 PPA 却不理想。热感知的 AI 布局器同样不能只用内部奖励评价，而要看封装可布线性、热签核、时序余量、电源完整性和机械可靠性。

**我的结论**：热感知 2.5D/3D 设计不是一个单独的算法问题，而是一个闭环。架构选择决定封装方案，封装决定热行为和供电，热与供电又影响时序和可靠性，签核失败可能迫使架构或封装返工，硅后的失效分析又影响下一代设计。AI/ML 在这个闭环中最有价值的地方，是降低探索耦合设计空间的成本，而不是取代基于物理的签核。

## 参考文献
{: #references }

1. A. Koroglu, E. Pop, “High thermal conductivity electrical insulators for thermal management in 3D integrated circuits,” *IEEE EDL*, vol. 44, no. 3, 2023.
2. J. Cong, Y. Zhang, “Thermal-aware physical design flow for 3-D ICs,” *ISPD*, 2006.
3. Y. Ma et al., “TAP-2.5D: A thermally-aware chiplet placement methodology for 2.5D systems,” *DATE*, 2021.
4. S. R. Srinivasa et al., “MFIT: Multi-fidelity thermal modeling for 2.5D and 3D multi-chiplet architectures,” *ACM TODAES*, 2025.
5. Y. Duan et al., “RLPlanner: Reinforcement learning based floorplanning for chiplets with fast thermal analysis,” *DATE*, 2024.
6. V. D. Parekh et al., “STAMP-2.5D: Structural and thermal aware methodology for placement in 2.5D integration,” arXiv:2504.21140, 2025.
7. K. Zhu et al., “3D-ICE 4.0: Accurate and efficient thermal modeling for 2.5D/3D heterogeneous chiplet systems,” arXiv:2512.05823, 2025.
8. Z. Wang et al., “Benchmarking end-to-end performance of AI-based chip placement algorithms,” arXiv:2407.15026, 2024.
9. K. Banerjee et al., “3-D ICs: A novel chip design for improving deep-submicrometer interconnect performance and systems-on-chip integration,” *Proc. IEEE*, vol. 89, no. 5, 2001.
