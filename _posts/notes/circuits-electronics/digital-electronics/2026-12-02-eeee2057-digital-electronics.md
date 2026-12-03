---
title: Digital Electronics | 时序逻辑、存储器与可编程逻辑
date: 2026-12-02 00:06:00 +0800
note_order: 20
slug: digital-electronics
categories: [Notes, "Circuits & Electronics", "Digital Electronics"]
tags: [notes, eeee2057, digital electronics, state machines, memory, FPGA]
description: 用卡诺图和 Quine–McCluskey 法化简组合逻辑，按状态表设计计数器与 Moore、Mealy 状态机，整理逻辑门的扇出、噪声容限和功耗，再分析 ROM、SRAM、DRAM 的读写以及 CPLD 宏单元和 FPGA 查找表的配置。
math: true
---

这篇笔记整理自我在 UNNC 三年级修读的 **EEEE2057 Electronic Processing and Communications（H62EPC）** 课程第一学期的数字电子部分。它从逻辑化简和触发器出发，讲到状态机的设计方法，再落到实际器件：逻辑门的电气特性决定电路能跑多快、耗多少电，存储器保存数据，CPLD 和 FPGA 则让同一块芯片在制造后实现不同的逻辑。二年级的门电路与布尔代数基础见 [EEEE1036 的数字逻辑篇]({% link _posts/notes/circuits-electronics/digital-electronics/2026-12-01-h61inf-digital-logic.md %})。

## 组合逻辑与时序电路
{: #digital-logic }

### 卡诺图与 Quine–McCluskey 法

组合逻辑的输出由当前输入决定。卡诺图把真值表按格雷码排列。求积之和时，将相邻的 1 和有助于化简的无关项圈成 1、2、4、8 等个格子的矩形组。首尾可相邻，组之间允许重叠。每组保留该组内取值恒定的变量，最终覆盖所有必须为 1 的格子。

Quine–McCluskey 法先按最小项中 1 的个数分组，合并只差一位的项，用 `–` 标出消去的变量。重复合并得到主蕴含项，再用覆盖表选择必要主蕴含项及覆盖其余最小项的组合。无关项可参与合并，但无需出现在最终覆盖中。

### D 触发器、计数器与自启动

时序电路用触发器保存状态。D 触发器在有效时钟边沿采样输入，状态方程为 $$Q^+=D$$。设计时先列当前状态与下一状态，再用组合逻辑从当前状态生成各个 $$D$$ 输入。

![三位计数器按 5、7、3、2、6 的顺序循环的状态图](/assets/notes/circuits-electronics/digital-electronics/eeee2057-digital-electronics/counter-states.png){: width="288" }

以一个按 5、7、3、2、6 循环的三位计数器为例。用 $$A,B,C$$ 表示从最高位到最低位的三个状态位。

| 当前状态 | 下一状态 | D 输入 |
| --- | --- | --- |
| 5（`101`） | 7（`111`） | `111` |
| 7（`111`） | 3（`011`） | `011` |
| 3（`011`） | 2（`010`） | `010` |
| 2（`010`） | 6（`110`） | `110` |
| 6（`110`） | 5（`101`） | `101` |

把未使用的 `000`、`001`、`100` 暂记为无关项，可化简得到

$$
\begin{aligned}
D_A&=\overline B+\overline C,\\
D_B&=\overline A+C,\\
D_C&=A.
\end{aligned}
$$

化简后还要代回未使用状态检验冷启动。上式使 `000` 和 `001` 下一拍进入 `110`，`100` 进入 `101`，所以这三个状态都会回到正常循环。若系统要求从指定状态开始，还要设置复位。带外部保持输入的计数器则在状态表中增加输入列。例如保持信号为 1 时令 $$Q^+=Q$$，为 0 时才计数。

![带保持输入的两位计数器，输入为 1 时停留在当前状态](/assets/notes/circuits-electronics/digital-electronics/eeee2057-digital-electronics/counter-with-hold.png){: width="305" }

带外部输入的计数器同样处理。2 位加减计数器在输入为 0 时按 0→1→2→3→0 加计数，为 1 时按 0→3→2→1→0 减计数。状态图有四个状态，每个状态引出两条边，分别标输入 0 和 1。四个状态需要两个触发器，一般 $$M$$ 个状态至少需要 $$\lceil\log_2M\rceil$$ 个。

### 触发器的时序参数

- **传播延迟 $$t_{pd}$$**：有效时钟沿到输出稳定变化所需的时间。
- **建立时间 $$t_{su}$$**：输入在时钟沿到来之前必须保持稳定的时间。
- **保持时间 $$t_h$$**：输入在时钟沿之后还要保持稳定的时间。

同步电路的最短时钟周期约为前级触发器的 $$t_{pd}$$、两级之间组合逻辑的延迟与后级 $$t_{su}$$ 之和。

## 有限状态机
{: #state-machines }

设当前状态为 $$Q$$，输入为 $$X$$，两种有限状态机都用 $$Q^+=f(Q,X)$$ 描述状态转移。Moore 机的输出为 $$Z=g(Q)$$，标在状态节点上。Mealy 机的输出为 $$Z=g(Q,X)$$，用 `输入/输出` 标在转移边上。Mealy 输出可在两次时钟边沿之间随输入变化，因此需考虑组合路径延迟和毛刺。

以检测连续两个高电平样值为例。下图的 Moore 机用 `00`、`01`、`11` 分别表示尚未检测到 1、已检测到一个 1、已检测到至少两个连续的 1。由状态表得到 $$D_A=B X$$、$$D_B=X$$、$$Z=A$$。

![检测连续两个 1 的 Moore 状态机，只有第三个状态输出为 1](/assets/notes/circuits-electronics/digital-electronics/eeee2057-digital-electronics/moore-detector.png){: width="580" }

Mealy 机只用一个位 $$Q$$ 保存上一拍的输入，取 $$D=X$$、$$Z=QX$$。当前输入为 1 且上一拍已经采到 1 时，组合输出即为 1。两个实现都可按状态图、编码、状态表、输入与输出方程、电路图的顺序设计。

![两状态 Mealy 检测器，标有 1/1 的转移在 S1 检测到当前输入 1](/assets/notes/circuits-electronics/digital-electronics/eeee2057-digital-electronics/mealy-detector.png){: width="230" }

**判断例。** 一个两状态的状态图，边上标有 `0/0`、`1/0`、`1/1`：输出写在转移边上，随输入改变，所以是 Mealy 机。它只在已处于 S1（上一拍为 1）且当前输入又为 1 时输出 1，用于检测两个相邻的 1。两个状态用一个触发器即可表示。

## 逻辑门的电气特性
{: #logic-gate-characteristics }

- **扇出（fan-out）**。对同类负载分别用高、低电平下的可用驱动电流除以单个输入所需电流的大小，取较小值并向下取整。高速电路还应检查总输入电容及边沿时间。
- **高电平噪声容限**。前级保证的最低输出高电平减去后级保证识别的最低高电平，即 $$NM_H=V_{OH(\min)}-V_{IH(\min)}$$。
- **低电平噪声容限**。后级保证识别的最高低电平减去前级保证的最高输出低电平，即 $$NM_L=V_{IL(\max)}-V_{OL(\max)}$$。
- **传播延迟**。$$t_{pLH}$$、$$t_{pHL}$$ 分别对应输出低到高、高到低的传播延迟，按规定的输入与输出阈值测量。
- **功耗**。静态功耗在电平保持不变时仍存在。对 CMOS 的电容性负载，主要的开关功耗近似为 $$P_{\mathrm{dyn}}=\alpha C_L V_{DD}^2 f$$，其中 $$\alpha$$ 是每周期平均的 0→1 转换次数。

![逻辑输出电流分配给多个下一级门的输入](/assets/notes/circuits-electronics/digital-electronics/eeee2057-digital-electronics/fan-out.png){: width="250" }

对负载电容充电一次，电源供应约 $$C_LV_{DD}^2$$ 的能量，其中一半存入电容，一半耗散在充电路径上。随后放电时，电容内的能量也被耗散。因此每周期完成一轮充放电的时钟负载，其平均动态功耗约为 $$C_LV_{DD}^2 f$$。

**计算例。** CMOS 反相器驱动 50 pF 负载，电源 3 V，要求动态功耗不超过 5 mW。由 $$P=CV^2f$$ 得 $$f\le5\,\mathrm{mW}/(50\,\mathrm{pF}\times9\,\mathrm V^2)\approx11.1\,\mathrm{MHz}$$。动态功耗与电源电压的平方成正比，把电源从 5 V 降到 3 V，同频下功耗降为 36%。

## 存储器
{: #memory }

ROM 是非易失的，断电后内容保留；RAM 是易失的，断电后数据丢失。

### ROM 与非易失性存储

存储阵列用行选线选择字，用列线读出所选字的各位。下图是课程中的两行 ROM 示例。按图中连接读取，选第一行得到 `1010`，选第二行得到 `1100`。

![两行四列 ROM 阵列，通过字线选择一行并从列线读出数据](/assets/notes/circuits-electronics/digital-electronics/eeee2057-digital-electronics/rom-array.png){: width="320" }

- **Mask ROM** 在制造时写入固定内容。
- **PROM** 在制造后可编程一次。
- **EPROM** 可通过紫外线擦除并重新编程。
- **EEPROM** 可用电信号擦写，通常支持较细粒度的更新。
- **Flash** 通常按块电擦除、按页编程。

### SRAM 与 DRAM

**SRAM** 用交叉耦合反相器保存状态。典型六晶体管单元由字线 $$WL$$ 控制两个访问管，把存储节点连接到差分位线 $$BL$$ 与 $$\overline{BL}$$。写入时驱动位线，读取时由感测放大器检测位线差值，闲置时关闭字线。只要持续供电，单元无需定期刷新。

![六晶体管 SRAM 单元，字线控制访问管，交叉耦合反相器保存一位](/assets/notes/circuits-electronics/digital-electronics/eeee2057-digital-electronics/sram-cell.png){: width="300" }

**DRAM** 用电容的电荷表示一位数据。选通字线后，电容与位线交换电荷，感测放大器检测并恢复读出的值。电荷会随时间泄漏，控制器必须按器件要求定期刷新。DRAM 单元密度高，常用于主存。SRAM 常用于高速缓存。同步 DRAM 按内存接口时钟传输，DDR 在时钟的上升沿和下降沿都传输数据。

![课程中的 DRAM 单元示意，访问电路将存储电容接至读写和恢复路径](/assets/notes/circuits-electronics/digital-electronics/eeee2057-digital-electronics/dram-cell.png){: width="320" }

### SRAM 与 DRAM 的读写操作

**SRAM 写入。** 设单元存的是 0。要写入 1，先把位线 $$BL$$ 驱动为高、$$\overline{BL}$$ 驱动为低，再拉高字线 $$WL$$ 打开两只访问管。外部驱动强于单元内部的反相器，把两个存储节点强行翻转，交叉耦合的反相器随即锁存新值。关闭字线后数据保持。

**DRAM 读出。** 课程电路中，行线选通存储管，三态缓冲器 A 受刷新信号控制，B、C 受读写信号 $$R/\overline W$$ 控制。行线为高、刷新为低、$$R/\overline W$$ 为高时，缓冲器 A 断开，B 导通、C 断开，存储电容经列线送到输出 $$D_{\mathrm{out}}$$，执行的是读操作。刷新为高时 A 导通，读出的值被写回电容，补充泄漏的电荷。

## 可编程逻辑
{: #programmable-logic }

小规模逻辑可以用 74 系列逻辑芯片搭建。ASIC（专用集成电路）面向固定应用，常采取全定制或标准单元设计。CPLD 和 FPGA 则可在制造后配置逻辑与互连。

### CPLD 与乘积项逻辑

典型 CPLD 包含输入输出块、功能块和可编程互连。功能块可用与阵列生成乘积项，再用或阵列把乘积项组合起来。传统 PLA 的与、或阵列均可编程，PAL 的与阵列可编程，或阵列固定。

![CPLD 内的功能块通过互连阵列连接，并经 I/O 块访问引脚](/assets/notes/circuits-electronics/digital-electronics/eeee2057-digital-electronics/cpld-blocks.png){: width="395" }

宏单元可用多路复用器选择组合输出或经触发器锁存的输出，还可以通过三态缓冲器控制引脚驱动。以图中的反相选择为例，选位为 0 时输出 $$F$$，选位为 1 时输出 $$\overline F$$，等效为异或。三态缓冲器被禁用时，输出引脚呈高阻态。许多 CPLD 使用非易失性配置存储，上电即可加载内部配置。

![CPLD 宏单元用多路复用器选择反相与寄存路径，并控制三态输出](/assets/notes/circuits-electronics/digital-electronics/eeee2057-digital-electronics/cpld-macrocell.png){: width="420" }

### FPGA 与 DSP

FPGA 的可配置逻辑块由查找表（LUT）、触发器和多路选择器等组成。一个四输入 LUT 用 16 个配置位存储真值表。四个输入组成地址，选出相应的一位输出。芯片也可包含可编程路由、片上 RAM、时钟管理模块及硬件乘加单元。

FPGA 可把滤波和乘加等数据通路展开成并行或流水电路。DSP 处理器则通过执行程序调用乘加、寻址和存储资源，便于表达控制分支和更新算法。比较实现时，可在同一字长和算法下衡量吞吐、延迟、资源和功耗。

### 用 LUT 和多路选择器实现逻辑

**计算例。** FPGA 的可配置逻辑块有两个四输入 LUT（F 和 G）、一个由 $$H_1$$ 控制的二选一多路选择器 H，以及若干选择输出路径的多路选择器。要实现一个五变量函数 $$Z(A,B,C,D,E)$$，令 $$A=H_1$$，把 $$Z$$ 按香农展开拆成

$$
Z=A\,G(B,C,D,E)+\overline A\,F(B,C,D,E),
$$

$$G$$ 是 $$A=1$$ 时的余函数，$$F$$ 是 $$A=0$$ 时的余函数。分别用卡诺图化简，课程考题得到 $$G=\overline C+D$$、$$F=B+\overline C$$，于是 G 的输入接 $$C$$、$$D$$，F 的输入接 $$B$$、$$C$$，其余输入接固定电平。每个余函数只剩四个变量，正好装进一个四输入 LUT；再通过选择线把 $$Z$$ 送到触发器，或直接把 F 的输出送到引脚。

这种做法把超过 LUT 输入数的函数拆成若干个小函数，再用多路选择器组合，是 FPGA 综合工具映射大函数的基本思路。

## 计算与验证
{: #checks }

| 已知条件或目标 | 独立核对 |
| --- | --- |
| 化简结果 | 代回真值表中几个必须为 1 和必须为 0 的行 |
| 计数器设计 | 代入未使用的状态，确认能回到正常循环 |
| Moore 与 Mealy | 输出标在状态上是 Moore，标在边上是 Mealy |
| 触发器数量 | $$M$$ 个状态至少需要 $$\lceil\log_2M\rceil$$ 个触发器 |
| 动态功耗 | $$P\approx\alpha CV^2f$$，注意电压平方关系 |
| 香农展开 | $$A=1$$ 和 $$A=0$$ 分别代入原式，应得到 $$G$$ 和 $$F$$ |
