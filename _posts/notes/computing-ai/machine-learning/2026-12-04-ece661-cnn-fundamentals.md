---
title: "From Linear Models to CNNs | 从线性模型到卷积神经网络"
date: 2026-12-04 00:01:00 +0800
note_order: 40
slug: linear-models-to-cnns
categories: [Notes, "Computing & AI", "Machine Learning"]
tags: [notes, ece661, deep learning, cnn, convolution, backpropagation]
description: ECE661 第一篇。梳理神经网络从 Adaline、LMS、Madaline 到反向传播和卷积网络的发展脉络，说明全连接层处理图像的困难，整理卷积的步长、填充与形状规则、多通道卷积层的参数量与乘加量、池化与全连接层，以及 LeNet-5 的结构。
math: true
---

这一组笔记整理自我在 Duke 硕士第二学期修读的 **ECE 661 Computer Engineering Machine Learning and Deep Neural Nets**（2024 春，Yiran Chen）。课程的主线不是“怎样设计新模型”，而是**怎样从工程上改进深度神经网络的训练与推理**：精度、模型大小、运行时间、能耗和安全性。全部实验基于 PyTorch。

| 篇目 | 内容 | 课程讲次 |
| --- | --- | --- |
| 本篇 | 线性模型、反向传播、卷积与 CNN 组件 | 第 1–4 讲 |
| [训练卷积神经网络]({% link _posts/notes/computing-ai/machine-learning/2026-12-04-ece661-training-cnns.md %}) | 网络设计、激活与初始化、损失与优化器、正则化、BN、数据与超参数 | 第 5–6 讲 |
| [网络结构：CNN、RNN 与 Transformer]({% link _posts/notes/computing-ai/machine-learning/2026-12-04-ece661-architectures.md %}) | 经典与紧凑 CNN、RNN/LSTM、注意力、BERT/GPT 与 LLM | 第 7–10 讲 |
| [深度学习硬件与模型压缩]({% link _posts/notes/computing-ai/machine-learning/2026-12-04-ece661-efficient-deep-learning.md %}) | CPU/GPU/TPU、剪枝与稀疏、量化 | 第 11–15 讲 |
| [对抗鲁棒性与 AutoML]({% link _posts/notes/computing-ai/machine-learning/2026-12-04-ece661-security-and-automl.md %}) | 对抗攻击与防御、后门、超参数优化与 NAS | 第 16–20 讲 |

感知机、LMS 和多层感知机反向传播的逐步推导已经整理在 [Neurons & Perceptrons]({% link _posts/notes/computing-ai/machine-learning/2026-12-02-eeee3077-neurons-and-perceptrons.md %}) 和 [Backpropagation & RBF Networks]({% link _posts/notes/computing-ai/machine-learning/2026-12-02-eeee3077-backpropagation-and-rbf.md %})，本篇只补充 ECE661 的视角。用卷积网络近似价值函数的强化学习见 [深度强化学习]({% link _posts/notes/computing-ai/machine-learning/2026-12-04-drl-reinforcement-learning.md %})。

## 发展脉络
{: #history }

| 时期 | 关键进展 | 解决的问题 |
| --- | --- | --- |
| 1950–60 年代 | 感知机、Adaline、LMS、Madaline | 线性分类与回归；多个 Adaline 组合表示非线性 |
| 1975–1980 | Neocognitron | 局部感受野、平移不变的特征 |
| 1986 起 | 反向传播 | 端到端训练多层网络 |
| 1998 | LeNet-5 | 卷积网络用于手写数字识别 |
| 1990–2000 年代 | “黑暗期” | 梯度消失、数据和算力不足，手工特征工程主导 |
| 2012 起 | AlexNet 与 GPU | 大数据、大模型、GPU 训练，深度学习复兴 |
| 2017 起 | Transformer、大语言模型 | 注意力取代循环结构，预训练加微调 |

## 线性模型与梯度下降
{: #linear-model }

机器学习的目标是建立一个模型，处理输入数据完成学习任务。最简单的出发点是线性模型（Adaline）：输入为 $$N$$ 维特征向量 $$X_k$$（加一个常数 1 作偏置），权重 $$W$$ 为 $$N+1$$ 维。

| 任务 | 推理 | 训练损失 |
| --- | --- | --- |
| 回归 | $$s_k=W^TX_k$$ | 均方误差 $$L_k=(d_k-s_k)^2$$ |
| 分类 | $$s_k=\operatorname{sgn}(W^TX_k)$$ | 感知机准则或均方误差 |

对整个数据集，均方误差有闭式解（最小二乘解，也称 Wiener 解）$$W^*=(X^TX)^{-1}X^Td$$。数据量大、无法一次求解或者损失没有闭式解时，用梯度下降迭代：LMS 每次只用一个样本更新

$$
W_{k+1}=W_k+2\mu\,(d_k-W_k^TX_k)\,X_k.
$$

学习率 $$\mu$$ 太大会发散，太小收敛太慢。ECE661 第一次作业要求比较直接求解与逐样本 LMS 的结果，并分析学习率对收敛的影响。

**Madaline** 把多个 Adaline 组合起来，用多数表决等方式表示 XOR 这类线性不可分函数。它的训练用“误差修正规则”：把错误的责任分给最接近翻转的 Adaline，试着翻转它的输出，若误差减小就调整它的权重。这种方法难以扩展到深层网络，最终被反向传播取代。

## 反向传播
{: #backprop }

把网络写成层的复合 $$y=f_n(W_n,f_{n-1}(\cdots f_1(W_1,x)))$$，训练循环为：

1. 前向传播，逐层计算到预测值 $$y$$；
2. 用损失函数 $$L(y,d)$$ 与目标比较；
3. 反向传播，用链式法则逐层求梯度：

$$
\frac{\partial L}{\partial W_i}=\frac{\partial L}{\partial f_n}\cdot\frac{\partial f_n}{\partial f_{n-1}}\cdots\frac{\partial f_{i+1}}{\partial f_i}\cdot\frac{\partial f_i}{\partial W_i};
$$

4. 优化器用梯度更新权重。

反向传播的计算量约为前向的两倍，因为每层既要对输入求梯度（向前一层传递），也要对权重求梯度（用于更新）。训练时还必须保存前向的中间激活，这是训练比推理占用更多内存的主要原因。

## 卷积层
{: #convolution }

### 全连接层处理图像的困难

把一张 224 × 224 × 3 的图像展平后接一个全连接层，若输出与输入同样大小，权重数约为 $$(1.5\times10^5)^2\approx2\times10^{10}$$。而且全连接层不利用图像特征的两个性质：

- **局部性**：有用的特征（边缘、车灯）只占图像的一小块；
- **平移不变性**：同一个特征可能出现在图像的任何位置。

卷积层用一个在图像上滑动的小滤波器（线性滤波函数）提取局部特征，同一个滤波器在所有位置共享权重，正好对应这两个性质。

### 步长、填充与形状规则

- **步长 $$S$$**：滤波器每次移动的像素数；
- **填充 $$P$$**：在输入四周补零，常用于保持输出尺寸；步长为 1、核大小为 $$K$$ 时取 $$P=(K-1)/2$$ 可保持尺寸不变。

输入尺寸为 $$H_1\times W_1$$，核为 $$K\times K$$，则输出尺寸为

$$
H_2=\left\lfloor\frac{H_1-K+2P}{S}\right\rfloor+1,\qquad W_2=\left\lfloor\frac{W_1-K+2P}{S}\right\rfloor+1.
$$

例如 5 × 5 输入、3 × 3 核：$$S=1,P=0$$ 时输出 3 × 3；$$S=2,P=0$$ 时输出 2 × 2；$$S=1,P=1$$ 时输出 5 × 5。

经典的固定卷积核可以说明卷积在做什么：Sobel 算子分别检测水平和垂直边缘，均值核做平滑，拉普拉斯核做锐化。CNN 的区别在于卷积核不是人工设计，而是从数据中学出来的。

### 多通道卷积

输入有 $$C_1$$ 个通道时，每个滤波器的形状为 $$C_1\times K\times K$$，在所有输入通道上做卷积后求和，得到一个输出通道；$$C_2$$ 个滤波器得到 $$C_2$$ 个输出通道。

| 量 | 公式 |
| --- | --- |
| 权重数 | $$C_2\times C_1\times K\times K$$（另加 $$C_2$$ 个偏置） |
| 乘加次数（MAC） | $$C_1\times K\times K\times C_2\times H_2\times W_2$$ |

**例。** 输入 3 × 32 × 32，4 个 5 × 5 滤波器，步长 1，无填充，输出 4 × 28 × 28。权重数 $$4\times3\times5\times5=300$$，乘加次数 $$3\times5\times5\times4\times28\times28=235{,}200$$。卷积层的参数很少，但计算量很大；全连接层正好相反。这一区别决定了后面压缩和硬件优化的不同侧重。

## CNN 的其他组件
{: #components }

**激活函数**提供非线性。没有非线性，多层网络退化为单层线性模型，连 XOR 都无法表示。早期用 Sigmoid 和 tanh，现代 CNN 默认用 ReLU，详见训练篇。

**池化**定期缩小特征图，降低计算量并增大感受野。池化在每个通道上独立进行，通常池化窗口大小等于步长：

- **最大池化**：取窗口内最大值，最常用；
- **平均池化**：取平均值，计算量稍大，常用于网络末端的全局平均池化。

**全连接层**位于网络末端，把卷积提取的特征映射到类别得分。现代网络常用全局平均池化代替大部分全连接层，以减少参数。

**LeNet-5（1998）**的结构为 CONV–POOL–CONV–POOL–FC–FC–FC。越往深层，特征图越小、特征越抽象。它对输入的缩放、轻微旋转、噪声和不同书写风格都表现出一定的鲁棒性，但 CNN 并不完美：对抗样本、分布外输入和可解释性仍是活跃的研究问题，见本组最后一篇。

## 计算与验证
{: #checks }

| 已知条件或目标 | 独立核对 |
| --- | --- |
| 输出尺寸 | $$(H-K+2P)/S+1$$；$$K=3,P=1,S=1$$ 时尺寸不变 |
| 卷积权重数 | 与输入图像尺寸无关 |
| 卷积 MAC | 等于输出元素数 × 每个输出所需的 $$C_1K^2$$ 次乘加 |
| 无激活函数的多层网络 | 等价于一个线性层 |
| 最小二乘解 | $$W^*=(X^TX)^{-1}X^Td$$；LMS 学习率足够小时收敛到它附近 |
