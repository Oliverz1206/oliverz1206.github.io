---
title: "Telemetry Storage and Cloud Services | 遥测存储、云服务与查询"
date: 2026-12-04 00:00:00 +0800
note_order: 46
slug: telemetry-storage-and-cloud-services
categories: [Notes, "Computing & AI", "Embedded & IoT Systems"]
tags: [notes, ece590, sws3025, IoT]
description: 从云服务模型与数据库基础出发，定义遥测记录的粒度、时钟与唯一键，用 SQL 实现去重、按测量时间查询与聚合，并估算容量与界面新鲜度。
math: true
---

设备上传「23.4」后，数据库至少要回答四件事：哪台设备、测的什么、什么时候测到、用什么单位。服务收到消息的先后会受断线与重试影响。若表结构只能表示收到的最后一个数字，界面上的「最新值」很容易被一条迟到的旧记录覆盖。

## 从本地到云

| 维度 | 本地 | 云端 |
|---|---|---|
| 存储 | 内容在这台机器上，换设备无法访问 | 内容在云中，任何联网设备都能访问 |
| 计算 | 本机 CPU/GPU/FPGA，前期投入大、难以扩展 | 按需租用，无前期投入、可动态扩展，但依赖网络 |
| 应用 | 购买并安装在本机 | 订阅使用，经浏览器或 API 访问，无需安装 |

云服务按「谁管理哪一层」分为三类。软件栈自下而上为：网络、存储、服务器、虚拟化、操作系统、中间件、运行时、数据、应用。

| 模型 | 用户管理 | 厂商管理 | 例子 |
|---|---|---|---|
| 传统自建 | 全部各层 | 无 | 自有机房 |
| IaaS 基础设施即服务 | 操作系统及以上 | 虚拟化及以下 | 租用虚拟机实例 |
| PaaS 平台即服务 | 数据与应用 | 运行时及以下 | 托管的应用运行平台、托管数据库 |
| SaaS 软件即服务 | 只管使用和自己的数据 | 应用及以下 | 在线办公、托管的 IoT 仪表盘 |

IaaS 通常按用量计费，支持多种操作系统与应用；PaaS 覆盖应用从开发到交付的完整生命周期，但应用要针对特定平台开发。无论采用哪种形态，测量的含义、采样身份和权限规则仍要由系统设计者定义。

一个最小的端到端遥测系统可以这样组成：端节点定时采样，经 Wi-Fi 以 HTTP POST 上传 JSON；云端虚拟机上的 Web 框架（如 Flask）接收请求并写入关系数据库（如 PostgreSQL）；同一服务再提供查询接口和可视化页面。服务进程的内存只适合暂存正在处理的请求，长期历史、跨进程去重和故障恢复都需要持久化存储。

## 数据库基础

**数据库**是结构化数据的集合，按「记录」以及记录之间的关系组织；**数据库管理系统（DBMS）** 是位于数据之前、负责创建、修改和访问数据库的软件。常见数据类型包括文本、数值、二进制、日期时间、JSON、图、地理空间和时间序列等。

关系数据库把数据组织成表：关系 = 表，元组 = 行，属性 = 列，每列有确定的数据类型。SQL 常用类型有整数（INT、SMALLINT、BIGINT）、浮点（REAL、DOUBLE）、定点（DECIMAL(n,m)）、字符串（CHAR(n) 定长、VARCHAR(n) 变长）、布尔、DATE（YYYY-MM-DD）和带时区的 TIMESTAMP。**主键**唯一标识一行，**外键**引用另一张表的主键，表达表间关系。

| 操作 | SQL 语句 | 作用 |
|---|---|---|
| 建表 | `CREATE TABLE` | 定义列、类型和约束 |
| 插入 | `INSERT INTO ... VALUES` | 新增行 |
| 查询 | `SELECT ... FROM ... WHERE` | 按条件取出列；多表时用连接条件关联 |
| 改表结构 | `ALTER TABLE ... ADD` | 增加列等 |
| 更新与删除 | `UPDATE`、`DELETE FROM ... WHERE` | 修改或删除满足条件的行 |

| 维度 | 关系型（SQL） | 非关系型（NoSQL） |
|---|---|---|
| 数据模型 | 行列表，预定义模式 | 键值、文档、宽列、图，模式灵活 |
| 典型扩展方式 | 传统上以纵向扩展为主，也有分布式方案 | 常为横向分片设计 |
| 适合 | 多条件筛选、关联、强约束 | 按固定访问路径读写大量对象 |
| 例子 | MySQL、PostgreSQL、SQLite | MongoDB、Cassandra、Redis、DynamoDB |

这张表描述的是典型倾向，不是绝对界线：许多 NoSQL 系统支持事务，关系数据库也能分布式扩展。实际选择取决于查询模式、并发写入量、约束和一致性需求。相机图像等大对象可以把对象本身放进对象存储、把可检索的元数据放进数据库，并规定两者只写成功一半时如何恢复。

## 一行遥测代表什么

| 字段 | 约定 | 为什么保留 |
|---|---|---|
| device_id、boot_id、seq、metric | 设备、启动轮次、采样序号与测量通道 | 联合构成记录身份，重启、重传和多通道都能区分 |
| measured_at、received_at | 换算到统一时基的采样时刻，以及服务接收时刻 | 分别解释物理变化和网络积压；端侧时钟不可靠时附质量标记 |
| value、unit、quality | 换算后的数值、单位、是否有效 | 避免把缺失当成零，或把不同单位直接平均 |
| schema_version | 数据格式或解释规则的版本 | 字段含义变化后仍能还原旧记录 |

把身份字段设为主键或唯一约束，写入时遇到重复就忽略，即可让重试变得安全（以下语法适用于 SQLite 与 PostgreSQL）：

~~~sql
CREATE TABLE readings (
  device_id      TEXT    NOT NULL,
  boot_id        INTEGER NOT NULL,
  seq            INTEGER NOT NULL,
  metric         TEXT    NOT NULL,
  measured_at    TEXT    NOT NULL,
  received_at    TEXT    NOT NULL,
  value          REAL,
  unit           TEXT    NOT NULL,
  quality        TEXT    NOT NULL,
  schema_version INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (device_id, boot_id, seq, metric)
);

INSERT INTO readings (device_id, boot_id, seq, metric,
                      measured_at, received_at, value, unit, quality)
VALUES (:device, :boot, :seq, :metric, :measured, :received, :value, :unit, :quality)
ON CONFLICT (device_id, boot_id, seq, metric) DO NOTHING;
~~~

生产环境里时间列应使用带时区的时间戳类型，这里用 ISO 8601 文本只为便于演示。

**迟到记录的例子**：节点在 09:00 和 09:01 分别测得 22.0 °C 和 24.0 °C。后者在 09:01:02 先到达，前者直到 09:04 才补传。按接收时间取最后一行会显示 22.0 °C；按测量时间取最后一行才是正确的 24.0 °C。最新有效值的查询应写成：

~~~sql
SELECT measured_at, value, unit
FROM readings
WHERE device_id = :device AND metric = :metric AND quality = 'valid'
ORDER BY measured_at DESC, boot_id DESC, seq DESC
LIMIT 1;
~~~

若设备只有单调计数器而没有可靠时钟，应把计数值、启动轮次和一次同步基准一起保存，事后再换算；比较没有统一时基的两台设备时，要先估计时钟偏差与不确定度。

## 时间范围查询与聚合

~~~sql
SELECT measured_at, value, unit
FROM readings
WHERE device_id = :device AND metric = :metric
  AND quality = 'valid'
  AND measured_at >= :start_time AND measured_at < :end_time
ORDER BY measured_at, boot_id, seq;
~~~

使用**左闭右开**区间，相邻时间窗可以无缝拼接且不重复计数。若主要查询是「某台设备某种测量的一段时间」，按 `(device_id, metric, measured_at)` 建索引有明确收益，但索引会增加写入与存储开销。

只保存每分钟平均值时，必须同时保存有效样本数。两段分别有 1 次和 9 次读数、均值为 20 和 30，合并后的逐样本均值是 $$(1\times20+9\times30)/10=29$$，而不是两个均值的简单平均 25。若要估计连续时间上的平均，采样间隔不均匀时还应规定按时间加权或先重采样。

## 容量估算

100 台设备每 10 s 上报一条，每天共 $$100\times86400/10=864000$$ 条。若每条有效记录占 80 B，每天约 69.12 MB，30 天约 2.07 GB（十进制单位），尚未计入索引、备份和副本。缩短上报周期会同时增加端侧耗电、空口争用和云端写入量。制定保存期限时，可分别计算原始记录与聚合记录的用量，例如原始数据保留 30 天、分钟均值保留一年。

## 界面上的「新鲜度」

展示层应把三件事分开显示：**最后测量时刻**、**最后通信时刻**和**数据质量**。网络刚恢复时，通信状态已在线，设备却可能正在回补昨天的数据；图表应按测量时间把点放回原位，缺口显示为空段而不是连线跨过去。训练用的时间窗若只能使用当时已经到达的记录，还需要保留接收时间，见[传感数据整理、窗口与验证集]({% link _posts/notes/computing-ai/machine-learning/2026-12-04-iot-data-preparation.md %})。

## 易错点

- **按接收时间取「最新值」**。迟到的旧记录会覆盖新读数，应按测量时间排序。
- **没有唯一约束就重试写入**。网络超时后的重传会产生重复行；联合主键加 `ON CONFLICT DO NOTHING` 是最简单的防线。
- **把缺失写成 0**。缺失应为 NULL 或带质量标记，否则会拉低平均值。
- **平均值的平均**。合并分段均值必须按样本数加权。
- **时间区间两端都闭合**。相邻窗口会重复计入边界上的样本。
- **不记单位与格式版本**。固件升级改变单位或比例后，旧数据将无法正确解释。
- **把 IaaS 当成全托管**。租用虚拟机后，操作系统补丁、数据库备份和安全配置仍由用户负责。
- **以为 SQL 与 NoSQL 的区别就是事务或扩展性**。应按查询模式和一致性需求选型。
