---
title: Self-Supervised Learning on CIFAR-10 with SimCLR and RotNet
date: 2024-04-29 07:02:37 +0800
slug: project-4
categories: [Projects]
tags: [self-supervised learning, computer vision, CIFAR-10]
math: true
authors: [yunfan_zhang, dingqi_zhang, hanchen_huang]
author_names:
  dingqi_zhang: Dingqi Zhang
  hanchen_huang: Hanchen Huang
description: We extended SimCLR to compare three augmented views of each unlabeled image and evaluated it alongside RotNet under different CIFAR-10 label budgets.
image:
  path: /assets/projects/simclr-rotnet-cifar10/img/pretraining-workflow.png
  alt: From the same unlabeled bird image, our SimCLR extension compares all three pairs of augmented views, while RotNet predicts the rotation angle. We then train classifiers with subsets of CIFAR-10 labels and evaluate them on the test set.
  card_fit: contain
pin: true
---

## 1. Learning image features before using class labels

CIFAR-10 has 50,000 training images, but a classifier with access to 1% of the labels can use only about 500 examples with known classes. For our Spring 2024 ECE 661 project at Duke University, we asked how much the other images could still contribute. We pretrained image encoders using targets derived from the images themselves, then measured their usefulness for ten-class classification as we varied the amount of labeled training data.

The two pretraining tasks use the images in different ways. **SimCLR** learns to match augmented views generated from one source image. **RotNet** learns to identify a rotation that we deliberately applied. Our method contribution was to extend the SimCLR training objective to **three independently augmented views per source image**, so that each view has two positive partners. We used the same bird in the teaser to show how each task constructs its training signal.

## 2. SimCLR with two views per image

### From image crops to projected features

For a minibatch of $$N$$ source images, we sample two augmentations independently for each source. Our PyTorch pipeline uses random resized crops to 32 × 32, horizontal flips, color jitter, and occasional grayscale conversion. A crop of the bird's head and a flipped view of the whole bird form a positive pair because their source image is the same. Augmented views of other images in the batch supply the negatives.

Both views pass through the same encoder $$f_\theta$$ and projection head $$g_\phi$$. We adapt ResNet-50 to the small inputs with a 3 × 3, stride-one first convolution and remove its initial max-pooling layer and final classifier. Let $$\tilde{x}_i$$ denote an augmented view with index $$i$$ in the batch. The encoder produces a 2,048-dimensional feature vector $$h_i$$. A two-layer projection head maps it to $$q_i$$, which we normalize before computing similarities.

$$
\begin{aligned}
h_i &= f_\theta(\tilde{x}_i), \qquad q_i = g_\phi(h_i), \\
z_i &= \frac{q_i}{\lVert q_i\rVert_2}.
\end{aligned}
\tag{1}
$$

The contrastive loss operates on the normalized projections $$z_i$$. The downstream classifier uses the features from the encoder. That separation lets the projection head specialize to the pretraining task while the experiment evaluates what the encoder has learned. [SimCLR, Chen et al., ICML 2020](https://proceedings.mlr.press/v119/chen20j.html)

### The standard NT-Xent objective

With $$m$$ views per source image, the batch contains $$mN$$ projected vectors. For an anchor $$i$$, define the temperature-scaled similarity weight $$w_{ij}$$ and the sum $$D_i^{(m)}$$ over all other views.

$$
\begin{aligned}
w_{ij} &= \exp\!\left(z_i^\top z_j/\tau\right), \\
D_i^{(m)} &= \sum_{\substack{1\le j\le mN \\ j\ne i}} w_{ij}.
\end{aligned}
\tag{2}
$$

Because the projections have unit norm, their dot product is cosine similarity. The temperature $$\tau$$ controls how heavily the loss weights high-similarity candidates. We used the notebook's default of 0.5. The diagonal exclusion $$j\ne i$$ removes the anchor's match to itself. The denominator includes both the positive partner and the negatives.

In the two-view baseline, $$p(i)$$ is the only other view of the anchor's source image. The normalized temperature-scaled cross-entropy loss, or NT-Xent, assigns one term to each anchor and averages over the $$2N$$ views.

$$
\mathcal{L}_2 = -\frac{1}{2N}\sum_{i=1}^{2N}
\log \frac{w_{i,p(i)}}{D_i^{(2)}}.
\tag{3}
$$

Both views take a turn as the anchor. For example, the loss for the cropped bird asks how much of its total similarity weight goes to the flipped bird. Reversing their roles changes the set of scores in the denominator, even though the similarity between those two views is symmetric.

## 3. Our method compares three views of the same image

We sample three augmentations independently. In the teaser, these are a crop (**A**), a flipped crop (**B**), and a color-altered crop (**C**). All three share the encoder and projection head in Equation (1). The three links represent positive pairs in the projected space.

For anchor A, we add the weights of A–B and A–C in the numerator. The denominator still includes every other view in the batch. Rotating the anchor through A, B, and C gives the following terms for one source image.

$$
\begin{aligned}
\ell_A &= -\log \frac{w_{AB}+w_{AC}}{D_A^{(3)}}, \\
\ell_B &= -\log \frac{w_{BA}+w_{BC}}{D_B^{(3)}}, \\
\ell_C &= -\log \frac{w_{CA}+w_{CB}}{D_C^{(3)}}.
\end{aligned}
\tag{4}
$$

With $$A_n,B_n,C_n$$ denoting the three view indices for source image $$n$$, the full batch objective is

$$
\mathcal{L}_3 =
\frac{1}{3N}\sum_{n=1}^{N}
\left(\ell_{A_n}+\ell_{B_n}+\ell_{C_n}\right).
\tag{5}
$$

Equations (4) and (5) are the expanded three-view objective from Equation (2) of our course report. The sum of the two positive weights sits **inside the logarithm**. The fraction is the total probability the anchor assigns to its two positive partners under the softmax over the batch. The notebook computes all pairwise scores with a matrix multiplication, masks the diagonal for the denominator, and indexes the matching views from each of the three augmentation batches for the numerator.

More generally, let $$P_i$$ contain the indices of the other views of the anchor's source image. The same pooling rule gives an objective for $$m$$ views.

$$
\mathcal{L}_m = -\frac{1}{mN}\sum_{i=1}^{mN}
\log \frac{\sum_{j\in P_i} w_{ij}}{D_i^{(m)}}.
\tag{6}
$$

Setting $$m=2$$ recovers Equation (3). For fixed $$N$$, each anchor has $$m-1$$ positive partners and $$m(N-1)$$ negatives. At a batch size of 256 source images, switching from two to three views adds one positive and 255 negatives per anchor. It also takes the batch from 512 to 768 projected views, so the dense pairwise similarity matrix has 2.25 times as many entries. The number of views affects both the positive supervision and the cost of the comparison.

## 4. RotNet learns by predicting rotations

RotNet uses the angle we applied to an image as the training target. We use the four rotations 0°, 90°, 180°, and 270°, indexed by $$r\in\{0,1,2,3\}$$. For the bird example, predicting the angle can require recognizing which way the head and body would normally be oriented. If $$R_r(x)$$ is the rotated image and $$p_\psi(r \mid R_r(x))$$ is the model's predicted probability of the applied angle, the per-view cross-entropy loss is

$$
\ell_{\mathrm{rot}}(x,r) = -\log p_\psi\!\left(r \mid R_r(x)\right).
\tag{7}
$$

The rotation head has four outputs during pretraining. For transfer, the recorded project workflow starts from the rotation-trained checkpoint and switches to a classifier for the ten CIFAR-10 categories. The course report lists a ResNet-18 configuration for the reported RotNet results. [RotNet, Gidaris et al., ICLR 2018](https://arxiv.org/abs/1803.07728)

## 5. Experimental protocol

We use the CIFAR-10 training split for self-supervised pretraining. The label fraction applies only to the classification stage. For SimCLR, we train a ten-output linear layer on the pretrained features and freeze the encoder weights. The archived notebook optimizes only that layer and leaves the model in training mode during classifier fitting, so batch-normalization running statistics can still update. For evaluation, it switches to evaluation mode and measures top-1 and top-5 accuracy on the 10,000-image test set.

SimCLR pretraining uses Adam with a learning rate of 0.001 and weight decay of $$10^{-6}$$. We varied three quantities to see how pretraining and access to labels affected the downstream classifier.

| Experiment | Pretraining settings | Labels used to train the classifier |
| --- | --- | --- |
| Batch size and training length | 64, 128, or 256 source images per batch, with 100 to 500 pretraining epochs in steps of 100 | 100% |
| Label fraction | 500 pretraining epochs at each batch size | 1%, 10%, 50%, or 100%, corresponding to about 500, 5,000, 25,000, or 50,000 images |
| Views per image | Two, three, or four views. The archived run names specify 256 source images per batch and 500 pretraining epochs | 100% |

The sweep plots use the peak test accuracy recorded over classifier training, as selected by the plotting notebook. The comparison tables below use the values from the corresponding tables in our course report.

## 6. What the experiments showed

### Batch size and pretraining length

At each tested batch size, the measured peak top-1 accuracy improved from the 100-epoch checkpoint through the 500-epoch checkpoint. With batch size 256 and all labels available for classification, it went from **85.41% to 91.69%**. At 500 epochs, increasing the batch size from 64 to 256 raised accuracy from **87.97% to 91.69%**. A larger batch supplies more negatives per anchor, and the number of optimizer updates per epoch also changes with batch size. The sweep measures the combined effect of those settings.

<figure class="my-4 d-flex flex-column text-center" style="max-width: 690px; margin-inline: auto;">
  <img src="{{ '/assets/projects/simclr-rotnet-cifar10/img/batch-size-and-epochs.png' | relative_url }}" width="690" height="490" alt="SimCLR top-1 accuracy increases with pretraining epochs at batch sizes 64, 128, and 256. The supervised baseline is 93.65%.">
  <figcaption class="text-muted small mt-2">Figure 4 from the course report. Each bar is the peak top-1 test accuracy of a classifier trained on all labels after pretraining at the indicated batch size and epoch count.</figcaption>
</figure>

### What changes when labels are scarce?

Across all three pretraining batch sizes, the largest gain came from increasing the label fraction from 1% to 10%. For the batch-size-256 curve, that change raised peak accuracy by **4.39 percentage points**, from 85.81% to 90.20%. The combined gain from 10% to 100% was 1.49 points in that sweep.

<figure class="my-4 d-flex flex-column text-center" style="max-width: 742px; margin-inline: auto;">
  <img src="{{ '/assets/projects/simclr-rotnet-cifar10/img/label-efficiency.png' | relative_url }}" width="742" height="390" alt="SimCLR top-1 test accuracy rises fastest from 1% to 10% of labels for all three pretraining batch sizes. The batch size of 256 gives the highest curve.">
  <figcaption class="text-muted small mt-2">Figure 5 from the course report. Each point is the peak classifier test accuracy in the label-fraction sweep after 500 epochs of SimCLR pretraining.</figcaption>
</figure>

The report's method comparison gives the following top-1 accuracies. An em dash marks an unreported configuration.

| Method | Backbone as reported | 1% labels | 10% labels | 100% labels |
| --- | --- | ---: | ---: | ---: |
| SimCLR | ResNet-50 | **84.59%** | **90.03%** | 91.69% |
| RotNet | ResNet-18 | — | 67.64% | 81.87% |
| Supervised baseline | ResNet-50 | — | — | **93.65%** |

The 1% SimCLR result shows that the pretrained encoder supported classification with about 500 labeled examples. With all labels, the SimCLR result was 1.96 percentage points below the fully supervised baseline. The RotNet comparison is between complete pipelines with different backbones and transfer procedures. In particular, the archived RotNet classifier script passes the full checkpoint-initialized model to the downstream optimizer, while the SimCLR script optimizes only the linear layer.

### Does a third view help?

The course report records the following results for the multi-view runs. At full label availability, adding a third view improved reported top-1 accuracy by **0.87 percentage points**. Adding a fourth view gave another 0.18 points.

| Views per source image | Positive partners per anchor | Top-1 accuracy | Top-5 accuracy |
| ---: | ---: | ---: | ---: |
| 2 | 1 | 91.69% | 99.87% |
| 3 | 2 | 92.56% | 99.90% |
| 4 | 3 | 92.74% | 99.86% |

The gains come from runs with more augmented inputs, more pairwise comparisons, and a larger pool of in-batch negatives. The archived examples also use different downstream classifier schedules, and the report presents point measurements without variation across seeds. The multi-view table therefore describes the tested configurations. In the separate label-fraction sweep at batch size 256, moving from 1% to 10% of labels delivered about three quarters of the peak accuracy gain measured between 1% and 100%.
