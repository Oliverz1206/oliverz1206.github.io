---
title: "MosaicMPL: Graph Coloring for Multiple-Patterning Lithography"
date: 2026-11-27 00:00:00 +0800
slug: mosaicmpl
categories: [Projects]
tags: [physical design, graph coloring, combinatorial optimization]
description: We extended OpenMPL to test where learned proposals can help three-mask layout decomposition, from generating colorings to choosing what to repair.
image:
  path: /assets/projects/mosaicmpl/img/three-mask-layout.png
  alt: An illustrative layout layer before and after assigning its features to three lithography masks.
teaser:
  path: /assets/projects/mosaicmpl/img/mask-assignment-thumbnail.png
  alt: A schematic chip layout with traces assigned to three color-coded masks.
---

## From layout geometry to a coloring problem

In multiple-patterning lithography, nearby features on one layout layer may be too close to print on the same mask. A decomposer assigns each feature a mask, represented by a color. It can also split a feature to give its pieces more room in the coloring, at the cost of a stitch when the pieces use different masks. We built MosaicMPL around OpenMPL to ask where learning could help this search, from proposing a full coloring to choosing a small region to reoptimize. [OpenMPL](https://github.com/limbo018/OpenMPL)

The project starts with a GDS layout and exports a graph of fragments, spacing conflicts, and candidate stitches. Two close fragments of the same color activate a conflict. Several fragment pairs can belong to the same pair of original polygons, so the score counts that polygon pair once if **any** of its fragment pairs conflicts. Our three-mask experiments minimize **J = C + 0.1S**, where **C** is the number of active polygon-pair conflicts and **S** counts stitches between fragments assigned to different masks.

## A classical pipeline that preserves the layout objective

We adapted DSATUR, a greedy coloring heuristic that prioritizes vertices with more distinct neighbor colors, to score candidate colors against the layout objective. The stronger pipeline starts from two candidate colorings. It refines them and combines their best assignments across independent blocks, splitting only where no conflict group or stitch couples the blocks. It then spends the remaining budget on local repair. Smaller blocks use fixed-boundary CP-SAT, a constraint solver, and larger blocks use tabu search.

A repair has to account for conflict pairs beyond the vertices it can recolor. If an unchanged pair outside the region still activates the same polygon-pair group, **C** stays the same even after the repair clears the local conflict. We keep those external pairs in the local objective and check the score before accepting a recoloring.

<figure class="my-4">
  <img src="{{ '/assets/projects/mosaicmpl/img/conflict-group-repair.png' | relative_url }}" width="1200" height="660" alt="Two close fragment pairs connect the same polygons A and B. Recoloring B1 clears the pair inside the editable region. A2 and B2 retain the same mask outside the region, so the polygon-pair conflict count remains one.">
  <figcaption class="text-muted text-center small mt-2">In this illustrative repair, one conflicting fragment pair disappears. The fixed pair still activates the same polygon-pair conflict, so C stays at 1.</figcaption>
</figure>

## Where could learning help?

- **Generate a better starting coloring.** We used masked graph diffusion to fill in missing colors, then changed the source of the training labels while holding initialization, training graphs, and training steps fixed. The label choice improved the learned solutions. The direct DSATUR start gave the lowest end-to-end cost in the two-layout comparison below.
- **Learn which region to repair.** We predicted the benefit of sending a candidate region to CP-SAT and compared it with drawing from the same candidate pool at random. The learned selector did better on external validation graphs. Across the two large development layouts, random selection gave a lower total cost.
- **Spend less time waiting for proposals.** We overlapped GPU generation with CPU repair and verified that both schedules received the same candidates. The asynchronous schedule ended with 0.53% and 0.64% lower aggregate cost than serial execution in the two ISPD19 distance groups. This was a single-seed result, with mixed outcomes across layouts.
- **Recolor a group jointly.** We compared bounded branch search, independent diffusion proposals, and joint recoloring. Independent proposals beat the deeper diffusion tree on 12 of 13 layouts and tied on one. In a follow-up, the 64-vertex joint repair led the six new configurations. The routed DSATUR baseline still had the lowest cost of those seven configurations.

## What held up in the experiments

**A baseline we could audit end to end.** A standalone, single-start DSATUR run completed all 28 exported graphs (13 ISPD19 and 15 ISCAS). An independent scorer verified every reported conflict count, stitch count, and objective value. This baseline runs until every vertex has a color. The stronger pipeline uses a separate timed protocol and adds decoding and repair.

**Training labels made a measurable difference.** On two reused ISPD19 layouts (`test2-L101` and `test4-L100`), the model trained on DSATUR colorings finished with **8.47% lower total J** than the otherwise matched model trained on OpenMPL's dancing-links colorings. The models shared a decoder and repair backend with the direct DSATUR reference. Each run had 90 seconds per exported graph, including candidate generation, decoding, and repair. Direct DSATUR with that common backend finished at **17,930.5**, compared with **24,157.0** for the best newly trained model. These runs used one seed on development layouts.

<figure class="my-4">
  <img src="{{ '/assets/projects/mosaicmpl/img/teacher-comparison.png' | relative_url }}" width="1200" height="725" alt="Summed objective after 90 seconds per graph on two ISPD19 development layouts. Direct DSATUR 17,930.5, frozen model 23,569.9, DSATUR-trained model 24,157.0, per-graph best-trained model 24,631.5, and dancing-links-trained model 26,392.3.">
  <figcaption class="text-muted text-center small mt-2">Lower is better. The three newly trained models vary only in the source of their training labels. The frozen model and direct DSATUR are system references. Values are from the matched training-label experiment.</figcaption>
</figure>

The experiments led us to keep the classical pipeline as the reference and treat learned colorings as optional proposals. Measuring the starting coloring, the result after decoding, and the score at the deadline exposed where each idea helped. In particular, a better learned coloring still has to earn back the time it takes to generate it. The comparisons above are selected experiments on development graphs, and a uniform rerun across all historical configurations remains incomplete.
