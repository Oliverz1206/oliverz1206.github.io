---
title: What Does Matrix Reordering Actually Speed Up?
date: 2022-11-16 00:00:00 +0800
categories: [Projects]
tags: [numerical linear algebra, sparse matrices, performance analysis]
description: I timed LU, QR, and SVD on sparse linear systems, then tested where matrix reordering saves time in a GMRES solve.
teaser:
  path: /assets/projects/sparse-matrix-reordering/img/sparse-matrix-teaser.png
  alt: A highlighted row of a sparse matrix uses three entries of an input vector to compute one output entry. Below are the factor patterns for LU, QR, and SVD.
  card_fit: contain
---

*Advanced Engineering Mathematics coursework, University of Nottingham Ningbo China, 2022*

I started with a sparse linear system, *Ax = b*. One way to solve it is to factor *A* using LU, QR, or SVD. An iterative method like GMRES repeatedly applies *A* to a vector. After timing the decompositions, I turned to the iterative solve and asked which step would get faster if I reordered the matrix.

## How decomposition time scales

I used the course software to generate symmetric matrices with randomly placed nonzeros. I fixed the nonzero fraction at 5%, varied the matrix order from 200 to 4,000, and recorded decomposition time and additional working memory.

| Matrix order | Dense LU (s) | QR (s) | SVD (s) |
| ---: | ---: | ---: | ---: |
| 1,000 | 0.234 | 0.653 | 3.873 |
| 2,000 | 1.650 | 5.134 | 28.381 |
| 4,000 | 12.902 | 38.328 | 229.150 |

*Selected timings from the decomposition sweep in the experiment workbook (Question2-2).*

Doubling matrix order from 2,000 to 4,000 increased SVD time about **8.1×** and its reported additional memory from **153 MB to 611 MB**. At order 4,000, the same experiment reported **1.01 MB** for QR and **0.0153 MB** for dense LU as additional memory. The fitted curves describe the timings over the measured range.

<figure class="my-4">
  <img src="{{ '/assets/projects/sparse-matrix-reordering/img/original-direct-solver-fits.png' | relative_url }}" width="1526" height="772" alt="Measured decomposition time and fitted curves for dense LU, QR, and SVD from matrices of order 200 to 4,000. At 5 percent nonzeros, SVD time rises most quickly.">
  <figcaption class="text-muted text-center small mt-2">Measured decomposition times and fitted curves at 5% nonzeros. Original Figure 4 from the course report.</figcaption>
</figure>

## Where reordering saves time

I first ran GMRES without preconditioning and compared a randomized ordering with Reverse Cuthill–McKee (RCM) and METIS.

| Matrix order | Randomized (s) | RCM (s) | METIS (s) | Iterations |
| ---: | ---: | ---: | ---: | ---: |
| 1,000 | 0.048 | 0.051 | 0.052 | 33 |
| 2,000 | 0.082 | 0.081 | 0.082 | 33 |
| 6,000 | 0.297 | 0.305 | 0.291 | 33 |
| 10,000 | 0.719 | 0.716 | 0.708 | 35 |

*Unpreconditioned GMRES at 5% nonzeros. Iteration counts apply to all three orderings in each row. Course report, Table 6.*

At order 10,000, METIS reduced the measured time by about **1.5%** relative to the randomized ordering. In a separate sweep at the same size, increasing the nonzero fraction from 1% to 20% raised the count from **25 to 57 iterations** for all three orderings (Table 7).

I then timed the construction of the incomplete LU preconditioner (ILUT) before running GMRES. For a 5,000 × 5,000 matrix with 5% nonzeros and a drop threshold of 0.1, METIS brought setup time from **48.159 s down to 0.160 s**. Across the four cases in the report, the ratio of setup times before and after METIS ranged from **33× to 301×**. The total solve would also include the cost of reordering and the GMRES iterations.

<figure class="my-4">
  <img src="{{ '/assets/projects/sparse-matrix-reordering/img/ilut-setup-time.png' | relative_url }}" width="1080" height="570" alt="Log-scale comparison of ILUT setup times with and without METIS. In the highlighted 5,000 by 5,000 case with 5 percent nonzeros and a drop threshold of 0.1, setup takes 48.159 seconds before reordering and 0.160 seconds after reordering.">
  <figcaption class="text-muted text-center small mt-2">ILUT setup time for four cases from Table 8 of the course report. Each row compares the same matrix size, nonzero fraction and drop threshold.</figcaption>
</figure>

## Choosing the ILUT drop threshold

I swept the drop threshold on a 10,000 × 10,000 matrix with 5% nonzeros to see how convergence, memory, and measured time changed together.

| Drop threshold | Iterations | Reported memory (MB) | Reported time (s) |
| ---: | ---: | ---: | ---: |
| 1 | 101 | 16.3 | 2.360 |
| 0.1 | 42 | 43.2 | 2.069 |
| 0.01 | 17 | 52.0 | 1.732 |
| 0.001 | 8 | 54.8 | 1.437 |
| 0.0001 | 5 | 55.8 | 1.329 |
| 10⁻⁵ | 4 | 56.1 | 1.251 |
| 10⁻¹⁰ | 1 | 56.3 | 1.273 |

*Threshold sweep from the experiment workbook (Question6-1). The timing column reproduces the single reported time per setting.*

The shortest recorded time in this sweep was **1.251 s at 10⁻⁵**. At 10⁻¹⁰, GMRES finished in one iteration while the reported time rose to 1.273 s. In the residual traces below, the run without ILUT reached a residual of **4.09 × 10⁻⁷ after 35 iterations**. With a threshold of 0.001, GMRES reached **7.34 × 10⁻⁷ after eight iterations**.

<figure class="my-4">
  <img src="{{ '/assets/projects/sparse-matrix-reordering/img/original-gmres-residuals.png' | relative_url }}" width="1527" height="840" alt="Log residual versus GMRES iterations on a 10,000 by 10,000 matrix. The curves compare a run without ILUT and five drop thresholds. With a threshold of 0.001 the residual reaches the stopping tolerance after eight iterations.">
  <figcaption class="text-muted text-center small mt-2">GMRES residual histories with and without ILUT at 5% nonzeros. Original Figure 12 from the course report.</figcaption>
</figure>

<figure class="my-4">
  <img src="{{ '/assets/projects/sparse-matrix-reordering/img/original-ilut-memory.png' | relative_url }}" width="1527" height="723" alt="Reported memory use versus ILUT drop threshold for four matrix sizes. Memory rises as the threshold falls, with the largest matrices using the most memory.">
  <figcaption class="text-muted text-center small mt-2">Reported memory use across ILUT thresholds and matrix sizes. Original Figure 10 from the course report.</figcaption>
</figure>

The timing comparison is specific to the course software and these generated matrices. I would test how well it carries over by repeating the same stage-by-stage measurements on matrices from an engineering application and recording the total time as well.
