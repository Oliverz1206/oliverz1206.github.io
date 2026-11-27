---
title: "EvoInfer: Agentic Self-Evolution of LLM Inference Systems"
date: 2026-11-27 00:00:00 +0800
slug: evoinfer
categories: [Publications]
tags: [LLM Inference, Coding Agents, Performance Engineering]
authors: [yangbo_wei, shaoqiang_lu, qifan_wang, zhen_huang, zhenyu_su, qiyan_fang, yunfan_zhang, chen_wu, lei_he]
author_names:
  yangbo_wei: yangbo wei
description: >-
  EvoInfer uses coding agents and evolutionary search to adapt an LLM inference engine to a model, hardware platform, and workload.
---

## Overview

EvoInfer lets coding agents propose and combine changes to an inference engine over successive generations. It checks candidate logits against a reference model, measures throughput against the parent engine on the same device, and uses held-out workloads for final evaluation.

The manuscript reports 1.85× the end-to-end throughput of vLLM 0.30 on a held-out workload for Qwen3.5-35B-A3B on an A100. Separate variants target long-context inference and a 32 GB consumer GPU.
