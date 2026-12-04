---
title: "Physical Verification | 从层次版图、规则派生到 DRC 与 LVS"
date: 2026-12-04 00:00:00 +0800
note_order: 49
slug: layout-verification
categories: [Notes, "Circuits & Electronics", "Physical Design Automation"]
tags: [notes, est8717, physical design, eda]
description: DRC、LVS、PEX 的目标与工具；Calibre DESIGNrev 的图形操作与 Tcl 对象（句柄、layout、peek、filemerge、query、iterator、overlay）及脚本例子；Calibre 批处理命令；SVRF 规则文件的结构、层类型、RuleCheck 与层操作；包围规则的边界测试；超出基本 DRC 的版图检查与规则单元测试。
math: true
---

物理验证检查版图能否制造、是否与电路图一致、带寄生后是否还满足性能。一份版图可以满足线宽间距规则，却把两只晶体管的漏端接错；也可以连通完全正确，却因寄生而达不到时序。定位问题时，先判断证据来自几何规则、提取网表，还是带寄生的电路模型。

## 三类检查与工具

| 检查 | 目标 | 内容 |
| --- | --- | --- |
| DRC（代工厂强制） | 版图满足制造要求 | 几何（物理）规则、可靠性（电气）规则、DFM（可制造性/成品率）规则 |
| LVS | 版图与电路图一致 | 器件、连接、电源布线 |
| PEX | 提取带寄生的网表 | 由版图生成器件与连接的网表，提取线电阻和电容，按线段集总 R、按节点集总 C |

ERC（电气规则检查，如悬空端、阱连接、电压域连接）通常在 LVS 流程中执行。

| 功能 | Synopsys | Mentor（Siemens） | Cadence |
| --- | --- | --- | --- |
| DRC、LVS | IC Validator | Calibre DRC/LVS（签核标准） | PVS |
| PEX | StarRC（签核标准） | Calibre xRC/xACT | QRC |

## Calibre DESIGNrev：图形界面操作

- 图层面板：层的颜色、填充、搜索、排序；
- **两份版图做 XOR**：比较同一层在两个版本中的差异。对称差 $$A\triangle B=(A\setminus B)\cup(B\setminus A)$$ 为空，只说明比较区域内该层覆盖相同，不能证明网名、层次结构或其他层一致；
- **提取连通网**：设置层次连通选项后选中一个多边形，提取它所在的整条网，可展开、折叠；
- **多条最短路径提取**：在同一网上选两点求最短路径，再对另一网重复；两条网的路径若经过同一几何，即可定位 LVS 短路。

## DESIGNrev 的 Tcl 编程

**为什么要写脚本**：把手工操作自动化；学习快；数据结构和变量少，编辑效率高；可以加可视化界面；可以开发新应用。

**句柄与名字**：Tcl 不向用户暴露指针，而是用句柄。创建对象的命令返回系统生成的句柄（如 `layout0`），之后用它访问和操作对象。`layout` 是一类对象，`layout0`、`layout1` 是具体实例的句柄；名字（如 `mylayout.gds`）是用户给的。`layout create mylayout.gds` 把文件读入内存，返回第一个版图的句柄 `layout0`。

**运行模式**：

| 模式 | 调用 | GUI | Tk | 用途 |
| --- | --- | --- | --- | --- |
| 交互 GUI | `calibredrv` | 有 | 有 | 在控制台输入命令，结果反映在视图中 |
| 交互 shell | `calibredrv -shell` | 无 | 无 | 通过 Tcl 解释器创建、修改版图 |
| 批处理 | `calibredrv script.tcl` | 无 | 无 | 只用 Tcl 和非图形命令 |
| 批处理 GUI | — | 无 | 有 | 批处理中也可使用 Tk |

输入格式：GDS（`.gds`、`.gdsii` 等）、OASIS（`.oas`；DESIGNrev 读入时多边形顶点数上限为 8192）、overlay（`.ovly`）、结果数据库 RDB（`.db`、`.rdb`、`.results`）、压缩文件（`.gz`、`.Z`）。

**主要 iTcl 类**：`layout`（整个版图对象的创建、删除、合并）、`peek`（不加载文件就读取单位、精度、单元、顶层单元、层等信息）、`overlay`（多个版图的叠加）、`cwbWorkBench` 与 `cwbLayoutView`（管理图形界面中的版图查看器和视图）。

| 命令 | 作用 |
| --- | --- |
| `layout create` / `layout merge` / `layout filemerge` | 新建；合并两个版图并自动重命名冲突单元；在磁盘上合并多个 GDS/OASIS 文件而不读入内存 |
| `layout peek file -cells -layers -precision ...` | 不加载文件直接查询信息 |
| `$L topcell`、`$L cells`、`$L children`、`$L bbox` | 顶层单元、全部单元、直接子单元、包围盒 |
| `$L create cell/layer/polygon`、`$L delete cell` | 创建、删除；删除单元时连同所有引用一起删除 |
| `$L cellname old new`、`$L modify origin`、`$L flatten cell` | 重命名、移动原点、展平 |
| `$L query ref/polygon ...` | 查询离给定点最近的对象 |
| `$L iterator`、`$L iterator count`（对象类型为 poly、wire、text 或 ref、sref、aref） | 遍历或计数指定层、单元中的对象 |
| `$L AND/OR/NOT/XOR/COPY` | 层间布尔运算 |
| `$L units database/microns/user` | 数据库单位（米）、用户单位 |
| `$L create clip`、`$L clipsout` | 定义、导出感兴趣区域 |
| `$L gdsout`、`$L oasisout` | 写出文件 |

**脚本例子**：

- 从 UNIX 提示符直接调用：`calibredrv -a puts [layout peek mix.gds -cells -precision] >> out.txt`；用别名把“列出版图中的层”做成命令。
- 输出层次结构：打开文件 → 取版图名 → 写出顶层单元 → 用递归过程打印每个单元的子单元 → 关闭文件。
- IP 保护：把所有单元改名为带前缀的名字后写出（混淆）；在单元中加入单元名文本作标签；展平层次后写出。
- 移动单元原点：读入、把原顶层改名、新建同名顶层并以偏移量引用原顶层。
- 在指定坐标查找所有引用：`$L query ref $top $start_depth $end_depth $X $Y`。
- 检查空单元：遍历所有单元和层，对每个单元统计各层对象数，报告没有任何几何的单元。
- 提取测试图形：在顶层定义若干裁剪区（clip），用 `clipsout` 导出，作为回归测试或热点库的样本。

**层次版图的坐标**：同名单元在两个文件中可能有不同定义。排查时应记录顶层、数据库单位、层号与 datatype、实例变换（平移、旋转、镜像）、查询窗口，以及窗口坐标是顶层坐标还是单元局部坐标。显示用的标记（overlay、marker）不会变成制造图形。

## Calibre 批处理命令

| 任务 | 命令 |
| --- | --- |
| DRC | `calibre -drc -hier rules.svrf` |
| LVS 只提取网表 | `calibre -spice layout.net rules.svrf`（从版图提取层次 SPICE 网表） |
| LVS 提取并比较 | `calibre -spice layout.net -lvs -hier -hcell cells rules.svrf` |
| xRC 第 1 步：建 PHDB | `calibre -xrc -phdb rules.svrf`（用版图名）；要用电路图名时先运行 `calibre -lvs -hier -spice file.sp rules.svrf` |
| xRC 第 2 步：建 PDB | `calibre -xrc -pdb -rc rules.svrf`（还可选 -c、-r、-rcc、-rcclm）（存储每条提取网的寄生模型） |
| xRC 第 3 步：输出 | `calibre -xrc -fmt rules.svrf`（输出网表或报告） |

PHDB 保存计算寄生所需的版图、连接和器件信息。LVS 结果和 DRC 结果都可以在 RVE（结果浏览器）中查看并定位到版图；也可在 Cadence Virtuoso 中调用。版图对版图（LVL）比较用于检查两个版本的几何差异。

## SVRF 规则文件

SVRF 由两类元素组成：

- **操作**作用于版图数据：层派生（生成多边形、边、边段）；连通提取（识别电连接区域即网）；器件识别；文本附着（把标签名赋给网，建立版图与电路图的初始对应点）。
- **说明语句**控制环境：层定义、单元排除、结果（数据库文件名与类型、报告文件、DRC 输出）、输入输出文件位置。

**语法约定**：大小写不敏感；语句中的主关键字顺序不能交换；`{}` 内为必填参数，`|` 表示二选一；关键字是保留字，不能用作变量、单元、RuleCheck 或层的名字。注释有三种：`//` 行注释，`/* */` 块注释（不可嵌套），`@` 为 RuleCheck 内的用户注释，会显示在 RVE 中。

**变量**：在文件内用 `VARIABLE pspace 3.0`，或用 `VARIABLE pspace ENVIRONMENT` 引用 shell 环境变量。**包含**：`INCLUDE file` 把整个文件按原样插入，最先处理，可嵌套但不可递归。**通配符**：`?` 用于非单元名，匹配零个或多个字符（与 UNIX 不同）；`*` 用于单元名。**条件编译**：`#DEFINE`、`#UNDEFINE`、`#IFDEF ... #ELSE ... #ENDIF`、`#IFNDEF`。

**DRC 规则文件的四部分**：

```text
// 1. 版图定义
LAYOUT SYSTEM OASIS
LAYOUT PATH "fullchip.oas"
LAYOUT PRIMARY "top"
// 2. 输出定义
DRC SUMMARY REPORT drc.report HIER
DRC RESULTS DATABASE drc.db
DRC KEEP EMPTY NO
// 3. 层定义与连接规则
INCLUDE "layer.svrf"
// 4. 设计规则
INCLUDE "drc.svrf"
```

LVS 还需要 `SOURCE SYSTEM`、`SOURCE PATH`、`SOURCE PRIMARY` 指定电路图。`LAYER` 定义输入层名与层号，`LAYER MAP` 把 GDSII/OASIS 的层号–datatype（或 texttype）映射到 Calibre 层号。

**四种层**：

| 层 | 来源 | 说明 |
| --- | --- | --- |
| 原始层（drawn） | `LAYER diff 2` | 版图原始数据；可用名字或层号引用 |
| 派生多边形层 | 布尔运算、多边形导向的尺寸检查 | 可继续参与运算 |
| 派生边层 | 拓扑边操作、边导向的尺寸检查 | 可继续参与运算 |
| 派生错误层 | 错误导向的尺寸检查 | 只能输出，不能再被其他操作使用 |

不能重定义原始层，不能把同一名字赋给不同层号；可以给同一层号起多个名字，也可以用多个层组成层集合（`LAYER ALL_METAL METAL1 METAL2`）。

**RuleCheck**：名字、`{`、可选的层定义、至少一个独立操作、可选的 `@` 注释、`}`。

```text
MY_RULECHECK {
  @ Check for METAL2 line width < 5 um.
  INTERNAL metal2 < 5
}
```

Calibre 依次求值并把结果写入 DRC 结果数据库；一个层的数据在不再被后续 RuleCheck 需要时才释放，所以把使用同一派生层的 RuleCheck 放在一起可以节省内存和时间。RuleCheck 外定义的是全局层，所有 RuleCheck 可用；内部定义的是局部层，只在本 RuleCheck 内有效，并覆盖同名全局层。

**约束**是非负数的区间，用于尺寸测量和边/多边形计数，Calibre 选出满足约束的数据。约束要写成“抓住问题几何”的形式：规则要求宽度 ≥ 5，检查就写 `< 5`。

**层操作**分为边导向、多边形导向和错误导向三类；又可分为**构造器**（创建新多边形，如布尔运算、SIZE、DENSITY）和**选择器**（从输入中选出已有多边形或边）。派生层的**来源层**是其派生链上最后一次构造器操作的输出；没有构造器时就是链的初始层。来源层在尺寸检查和保留网号的操作中很重要。

**宽度–长度相关的间距规则**（例）：金属间距须 ≥ 4 µm；但若金属边长 > 10 µm 且该处宽度 < 3 µm，这些边的间距须 ≥ 5 µm。一种实现思路（语法细节以 SVRF 手册为准）：

```text
METAL_SPACING {
  EXT metal < 4           // 普通间距
  X = LENGTH metal > 10   // 长边
  Y = INT [X] metal < 3   // 其中位于窄线上的边
  EXT metal Y < 5         // 这些边的加严间距
}
```

另一例：`X = CONVEX EDGE METAL1 ...` 选出线端边（派生边层），`Y = EXPAND EDGE X INSIDE BY 0.2` 扩成多边形（派生多边形层），`CONTACT INTERACT Y` 输出靠近线端的接触孔（错误输出）。

## 包围规则的构造与边界测试

验证“金属在通孔四边各包围至少 $$m$$”，不能只测两层是否相交。Calibre 有专门的 `ENC via metal < m`；用布尔运算理解时，可把通孔向四边各扩 $$m$$，扩后区域减去金属，差集非空处即包围不足。这假定各方向阈值相同；若规则区分线端、方向或邻近图形，要拆成相应条件。

**例**：要求包围至少 2 个数据库单位。方孔 x、y 范围均为 4–6，金属均为 2–8，四边包围都是 2。把金属右边界从 8 移到 7，孔仍在金属内，但右侧包围降为 1；差集正是 x 为 7–8、y 为 2–8 的条带，直接指出要修的边。

**边界测试**：把右侧包围依次设为 1、2、3，其余三边不变。对“至少为 2”的规则，只有第一个应报错。三个都不报错时，先查顶层、层映射和数据库单位；前两个都报错时，查比较符是否把“等于阈值”也算作违例。这正是规则单元测试的思路。

## 超出基本 DRC 的版图检查

**超出基本 DRC 的检查**：

| 类别 | 检查 |
| --- | --- |
| 模拟匹配 | 接触孔平衡、器件方向、多边形中心线对齐、每个有源区等栅间距、栅相对间距、金属走线相对间距、接触孔相对间距 |
| 可靠性 | 电流拥挤的接触孔行长与位置、金属重叠区的最大通孔覆盖、无硅化物电阻、悬空线、冗余相互作用 |

此外还有版图特征提取类的检查，例如查找圆形多边形、统计焊盘行数等。

**例：多边形中心线对齐**。用标记层圈出选定器件。

1. 求主层与标记层的交、主层两侧的标记区域，以及这些区域与主层图形的公共边；
2. 用 DFM PROPERTY 检查与主层相互作用的“标记减主层”多边形面积是否相等、公共边段长度是否相等（容差取很小的值，如 0.0001）；不等则输出错误；
3. 用 DFM RDB 输出结果。

测试用例：标记与主层没有公共面积时不输出；标记没有被主层切开时输出；左右对称时正确通过。

**开发流程**：规则开发者写明功能与规格并用 SVRF 实现；验证者独立评审规格，用 DESIGNrev Tcl 生成测试版图，并用 Tcl 搭建回归系统，每次修改规则后自动重跑全部用例。

**单元测试**：逐个验证实现功能需求的代码单元，越早发现缺陷修复越便宜，测试用例也起到文档作用，并使后续修改和集成更安全。白盒测试了解内部结构，按设计和需求测试；黑盒测试不了解内部。好的单元测试只验证单个单元而非集成，小而隔离、命名清楚、运行快、可复用；可以手工执行，也可以自动化为回归测试。

## 易错点

- DRC 只能发现已启用规则覆盖的问题；“DRC 干净”不代表 LVS、ERC 或时序没问题。
- XOR 为空只说明比较的那一层几何相同。
- 派生错误层不能再参与运算；需要继续处理的中间结果应写成派生多边形层或边层。
- 写规则前要先确定输出的是整个多边形、一对边还是一块错误区域，否则计数对得上却可能标错位置。
- SVRF 的 `?` 匹配零个或多个字符，与 UNIX 的单字符含义不同。
- 层号相同、datatype 不同的数据在 `LAYER MAP` 中要分别映射，否则会被合并或漏掉。
