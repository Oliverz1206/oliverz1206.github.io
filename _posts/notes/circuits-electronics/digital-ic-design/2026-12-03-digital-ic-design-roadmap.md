---
title: "Digital IC Design Roadmap | 数字集成电路设计：硕士与博士两层知识地图"
date: 2026-12-03 00:00:00 +0800
note_order: 39
slug: roadmap
categories: [Notes, "Circuits & Electronics", "Digital IC Design"]
tags: [notes, ece539, adic, digital IC design, cmos, vlsi]
description: 把 Duke ECE539（硕士）与上海交通大学高等数字集成电路设计（博士）两门课的内容按知识模块对齐，说明两层笔记各自解决什么问题、按什么顺序阅读，以及贯穿全部内容的几条主线。
math: true
---

这一组笔记来自两门课。**硕士层**是我在 Duke 修读的 **ECE 539 CMOS VLSI Design Methodologies**（2023 秋，James Morizio），教材为 Weste & Harris《CMOS VLSI Design》第 4 版，重点是全定制设计方法、Cadence 版图与验证流程、测试与可靠性。**博士层**是我在上海交通大学修读的 **高等数字集成电路设计（Advanced Digital IC Design, ADIC）**（2026 春，何卫锋、孙亚男），教材为 Rabaey《Digital Integrated Circuits》第 2 版，重点是深亚微米器件效应下的电路优化、低功耗与能效设计、时序问题，以及近年 JSSC/ISSCC 上的电路研究。

两层笔记不重复同一内容：硕士层建立“能正确设计并验证一个 CMOS 电路”的完整框架；博士层在此基础上补推导、补边界条件，并把每个主题推到当前研究前沿。阅读时建议先读同一模块的硕士篇，再读博士篇。

## 知识模块对照
{: #map }

| 模块 | 硕士层（ECE539） | 博士层（ADIC） |
| --- | --- | --- |
| 器件与工艺 | [MOS 器件、CMOS 门与版图]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-ece539-mos-devices-and-layout.md %})：长沟道 I–V、电容、工艺步骤、设计规则、棒图与闩锁 | [深亚微米器件与反相器]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-adic-device-and-inverter.md %})：速度饱和、DIBL、漏电机制、温度反转、FinFET/GAA，反相器 VTC、等效电阻与能量最优尺寸 |
| 延时、功耗与互连 | [延时、功耗与互连]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-ece539-delay-power-interconnect.md %})：RC 与 Elmore 模型、逻辑努力、动态/静态功耗、导线 RC、串扰与中继器 | 并入器件篇与组合逻辑篇：反相器链最优扇出推导、扇入的二次延时、低电压下中继器最优间距漂移 |
| 组合逻辑 | [组合逻辑电路风格]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-ece539-combinational-circuits.md %})：静态 CMOS、偏斜门、伪 NMOS、CPL、传输门、动态与 Domino | [组合逻辑优化]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-adic-combinational-logic.md %})：输入模式相关延时、渐进尺寸与管序、非对称门逻辑努力、DCVSL、动态电路四类信号完整性问题的定量分析 |
| 时序电路 | [时序电路]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-ece539-sequential-circuits.md %})：锁存器与触发器、时序约束、两相时钟、C²MOS、TSPC、NORA | [时序单元与低功耗触发器]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-adic-sequential-circuits.md %})：双稳态与亚稳态、脉冲锁存器、S2CFF/18TSPC 等无竞争单相触发器、施密特触发器与振荡器 |
| 时序与时钟 | 在时序电路篇中给出偏斜与时间借用 | [时序分析与时钟设计]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-adic-timing-and-clocking.md %})：偏斜与抖动约束、时钟网络、异步握手、同步器 MTBF、亚稳态检测与预测 |
| 低功耗 | 在延时与功耗篇中给出 $$P=\alpha CV_{DD}^2f$$ 与漏电基础 | [低功耗与能效设计]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-adic-low-power-design.md %})：活动因子、毛刺、堆叠效应、多电压域、并行/流水降压、DVFS、时钟/电源门控、体偏置、近阈值与亚阈值 |
| 算术与存储 | [算术电路与存储器]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-ece539-arithmetic-and-memory.md %})：加法器族、阵列乘法器、移位器、比较器、ROM/SRAM/DRAM/CAM/PLA | [高性能算术与存储器]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-adic-arithmetic-and-memory.md %})：前缀树分类、Booth 与 Wallace/Dadda、SRAM 读写尺寸约束与稳定性、DRAM 电荷分享、存内计算 |
| 方法学与可靠性 | [设计方法、测试与可靠性]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-ece539-design-test-reliability.md %})：设计风格与 CAD 流程、电路陷阱、故障模型、扫描与 BIST、良率模型与失效物理、封装与供电 | [2.5D/3D 集成与热感知设计]({% link _posts/notes/circuits-electronics/digital-ic-design/2026-12-03-adic-2p5d-3d-thermal-design.md %})：CoWoS 与 EMIB、热–时序–可靠性耦合、热感知布局与快速热模型 |

## 贯穿全部内容的主线
{: #threads }

1. **一切延时都是 RC。** 晶体管看作受控电阻，负载看作电容，门延时约为 $$0.69RC$$，多节点网络用 Elmore 延时求和。逻辑努力是把 RC 模型归一化后的设计工具。
2. **一切动态功耗都是 $$CV^2$$。** 每次 0→1 翻转从电源取 $$CV_{DD}^2$$，一半存进电容，一半消耗在上拉电阻。降低 $$V_{DD}$$ 收益最大，但延时随之增加，因此低功耗设计本质上是在延时约束下找能量最小点。
3. **一切时序都是不等式。** 建立约束限制最长路径与时钟周期，保持约束限制最短路径。偏斜、抖动和时间借用只是改变不等式两侧的项。
4. **鲁棒性来自“恢复”。** 静态 CMOS 输出每级恢复到电源轨；比例逻辑、传输管和动态节点不恢复，因此要处理阈值损失、比例失败、电荷分享和漏电。课程中所有“坏电路”都可以归到这几类。
5. **工艺缩放改变的是假设。** 长沟道平方律、可忽略的漏电和导线延时，在深亚微米和 FinFET/GAA 时代都不再成立。博士层笔记的主要工作，就是指出这些假设在哪里失效、失效后设计方法如何调整。

## 符号约定
{: #notation }

| 符号 | 含义 |
| --- | --- |
| $$V_{DD},\ V_{tn},\ \lvert V_{tp}\rvert$$ | 电源电压，NMOS/PMOS 阈值电压 |
| $$\beta=\mu C_{ox}W/L,\ k'=\mu C_{ox}$$ | 器件跨导系数，工艺跨导参数 |
| $$R,\ C$$ | 单位尺寸 NMOS 的等效导通电阻与单位栅电容（Weste 的 RC 模型） |
| $$\tau=3RC$$ | 逻辑努力中的时间单位，单位反相器驱动同尺寸反相器的延时约为 $$\tau$$ |
| $$g,\ h,\ p,\ b$$ | 逻辑努力、电气努力（扇出）、寄生延时、分支努力 |
| $$\alpha$$ | 活动因子，指每个时钟周期节点发生 0→1 翻转的概率（时钟信号 $$\alpha=1$$） |
| $$t_{pd},\ t_{cd}$$ | 传播延时（最大），污染延时（最小） |
| $$t_{pcq},\ t_{ccq},\ t_{setup},\ t_{hold}$$ | 时钟到 Q 的传播/污染延时、建立时间、保持时间 |

Rabaey 与 Weste 的记号略有不同：Rabaey 用 $$t_{c\text{-}q}$$、$$t_{su}$$，用 $$\gamma=C_{int}/C_g$$ 表示自载比；Weste 用 $$p_{inv}$$ 表示同一个量。逻辑努力中的 $$\gamma$$（PMOS/NMOS 迁移率之比约为 2）与体效应系数 $$\gamma$$ 也是不同的量，阅读时以上下文为准。

## 课程资源
{: #resources }

- 教材：N. Weste, D. Harris, *CMOS VLSI Design: A Circuits and Systems Perspective*, 4th ed., 2010；J. Rabaey, A. Chandrakasan, B. Nikolić, *Digital Integrated Circuits: A Design Perspective*, 2nd ed., 2003。
- ECE539 实验：在 Cadence Virtuoso 中完成原理图、版图、DRC/LVS 与仿真。Lab 1 用 INV 与 NAND 单元拼成三输入 AND；Lab 2 做反相器、传输门与 D 触发器；Lab 3 分别用无比例的互补 CMOS 和有比例的伪 NMOS 实现 $$F=ABC+DE$$，并确定伪 NMOS 上拉管的尺寸；Lab 4 先做 D 锁存器，再按层次化方法拼成 8 位寄存器。课程项目是一个全定制 PWM 发生器，由带 16 位超前进位加法器的计数器、比较周期寄存器（ARR）的大于等于比较器和比较占空寄存器（CCR）的翻转逻辑组成，目标为 1.2 V、50 MHz，约 3000 个晶体管。
- ADIC 项目：用 10 nm PTM FinFET 模型和 HSPICE 设计能效优先的 8 位 LFSR，见项目页 [Energy-Efficient 8-bit Fibonacci LFSR]({% link _posts/projects/2026-05-06-energy-efficient-8-bit-lfsr.md %})。
- ADIC 文献综述：*Thermal-Aware 2.5D and 3D IC Design: From Advanced Packaging to AI-Assisted EDA*，要点整理在 2.5D/3D 篇。
