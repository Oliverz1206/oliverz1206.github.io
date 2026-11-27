---
title: Training a Flappy Bird Agent from Pixels with DQN
date: 2022-03-05 00:00:00 +0800
slug: flappy-bird-dqn
categories: [Projects]
tags: [deep reinforcement learning, convolutional neural networks, PyTorch]
description: I trained a PyTorch Deep Q-Network to choose when to flap from four consecutive game frames, then compared gameplay from three stages of training.
math: true
teaser:
  path: /assets/projects/flappy-bird-dqn/img/frame-stack.webp
  alt: A color gameplay frame beside four binary frames illustrating the state observed by the network.
  card_fit: contain
---

How can an agent tell whether to flap when it sees only the game screen? For my March 2022 course project, I trained a **Deep Q-Network (DQN)** in PyTorch to control a bird through gaps in moving pipes. I adapted an existing Pygame environment and worked through the full loop, from representing motion in the input to turning gameplay rewards into targets for backpropagation. [Pygame environment source](https://github.com/yenchenlin/DeepLearningFlappyBird/blob/master/game/wrapped_flappy_bird.py)

## Giving the network a view of motion

The bird can pass through the same spot while rising or falling. A single frame shows its position, and a short sequence also gives the agent evidence of its direction and speed. I used OpenCV to resize each frame to **80 × 80**, convert it to grayscale, and apply a binary threshold. I set the background to black so the threshold preserves high-contrast silhouettes of the bird and pipes.

The input is a rolling stack of four frames, ordered oldest to newest. I start by copying the initial frame into all four channels. After each action, I drop the oldest frame and append the new one. The resulting **4 × 80 × 80** tensor has a fixed shape at every step. Each filter in the first convolution spans all four channels, so a spatial filter can respond to displacement across frames as well as shapes within them.

<figure class="my-4 mx-auto text-center" style="max-width: 768px;">
  <img src="{{ '/assets/projects/flappy-bird-dqn/img/frame-stack.webp' | relative_url }}" width="768" height="464" style="max-width: 100%; height: auto;" alt="A gameplay frame shows the bird approaching green pipes. Four sampled frames beside it show the bird and pipes as white silhouettes on black.">
  <figcaption class="text-muted small mt-2">Gameplay frames from the course recording illustrate the binary inputs. The agent stacks the four frames along the channel dimension.</figcaption>
</figure>

## Mapping visual features to actions

I used three convolutional layers with ReLU activations. The first convolution downsamples with stride 4, and max pooling keeps the strongest activation in each 2 × 2 region. The last convolution keeps the spatial grid at 5 × 5 while combining information from adjacent cells. Flattening preserves the order of those cells, so the fully connected layer can weigh features according to where they occur in the game window.

| Layer | Output per observation |
| --- | --- |
| Input frame stack | 4 × 80 × 80 |
| 8 × 8 convolution, stride 4, padding 2 | 32 × 20 × 20 |
| 2 × 2 max pooling | 32 × 10 × 10 |
| 4 × 4 convolution, stride 2, padding 1 | 64 × 5 × 5 |
| 3 × 3 convolution, stride 1, padding 1 | 64 × 5 × 5 |
| Flatten → fully connected with ReLU → linear | 1,600 → 256 → 2 |

The network has **488,354 trainable parameters**, including biases. The 1,600-to-256 dense layer holds about **84%** of them. This is one reason the spatial downsampling matters. A larger feature grid would increase the size of the dense layer even if the convolutional filters stayed the same.

### Choosing when to flap

The linear output gives two real-valued estimates of expected discounted return. Index 0 means **do nothing** and index 1 means **flap**, matching the action encoding expected by the Pygame wrapper. The larger estimate determines the greedy action. For example, a flap can have a high Q-value even when its immediate reward is only +0.1, because it positions the bird to clear the next gap.

The action selector supports ε-greedy exploration. It chooses a random action with probability ε and otherwise takes the action with the larger Q-value. My course presentation describes reducing ε after an initial observation period. The archived PyTorch configuration has ε set to zero, which gives greedy action selection in that configuration.

## Learning from rewards

After each action, the environment returns the next frame, a reward, and a terminal flag. It awards **+0.1** for an ordinary survival step, **+1** for clearing a pipe, and **−1** for a collision. The survival reward gives the agent feedback between pipes, and the larger pipe reward marks successful navigation.

I stored the current frame stack, action, reward, next stack, and terminal flag as a transition. In the archived agent, the replay buffer holds up to **50,000 transitions**, with old entries dropped as new ones arrive. After a roughly **1,000-step** warm-up, the agent samples batches of **32**. A minibatch can mix passes, collisions, and ordinary flight from different episodes, reducing the dependence between examples drawn from consecutive frames.

### How one minibatch updates the CNN

For a sampled transition from state $$s$$ to $$s'$$, I computed a one-step Bellman target. The target uses the immediate reward $$r$$ and, while the episode continues, the best discounted value estimated for the next state.

$$
y =
\begin{cases}
r & \text{if the episode ended}, \\
r + \gamma \max_{a'} Q_{\theta^-}(s', a') & \text{otherwise}.
\end{cases}
$$

The terminal flag matters because the wrapper resets the game on a collision. Using the reward alone for that transition keeps the value of the reset screen out of the previous episode.

For example, suppose the agent flaps, gets the ordinary reward of +0.1, and the target network predicts a best next-action value of 0.5. With a discount factor of 0.99, the target for that flap is **0.595**. A collision would instead give a target of **−1**. The target network supplies the estimate of future return. The online network learns to predict the resulting target for the action that was taken.

For a batch of 32 states, the online network returns a 32 × 2 tensor. I used `gather` to select one Q-value per row using the action recorded in replay. The excerpt below expresses the archived update as batched PyTorch operations.

```python
with torch.no_grad():
    next_values = target_network(next_states).amax(dim=1)
    targets = rewards + 0.99 * (~terminated) * next_values

chosen_values = online_network(states).gather(1, actions[:, None]).squeeze(1)
loss = torch.nn.functional.mse_loss(chosen_values, targets)
optimizer.zero_grad()
loss.backward()
optimizer.step()
```

Mean squared error drives the selected prediction toward its target, and gradients flow through the online network's dense and convolutional layers. The archived agent uses Adam at a learning rate of **10⁻⁶** and copies the online weights to the target network every **100 environment steps** during training. Between copies, the same next state receives a consistent target estimate while the online weights change. [Mnih et al., *Human-level control through deep reinforcement learning*](https://storage.googleapis.com/deepmind-media/dqn/DQNNaturePaper.pdf)

## Gameplay during training

The early recording shows erratic flapping and frequent restarts. At the midpoint, the bird controls its height more consistently and still hits pipes. In the late clip, watch **0:09–0:14**. The bird drops toward one opening, climbs into a higher gap, then descends toward the next one. It repeats these corrections as the pipe heights change. The labels give approximate training times from my course presentation. These three clips offer a qualitative record of the runs.

<div class="row row-cols-1 row-cols-sm-3 g-3 my-3 mx-auto" style="max-width: 690px;">
  <figure class="col mb-0 text-center">
    {% assign early_webm = '/assets/projects/flappy-bird-dqn/video/flappy-bird-dqn-early.webm' | relative_url | append: '?v=20s' %}
    {% assign early_mp4 = '/assets/projects/flappy-bird-dqn/video/flappy-bird-dqn-early.mp4' | relative_url | append: '?v=20s' %}
    <video controls playsinline preload="none" width="288" height="512" style="width: 100%; max-width: 200px; height: auto;" aria-label="Early Flappy Bird training" poster="{{ '/assets/projects/flappy-bird-dqn/img/early.webp' | relative_url }}">
      <source src="{{ early_webm }}" type="video/webm">
      <source src="{{ early_mp4 }}" type="video/mp4">
    </video>
    <figcaption class="text-muted small mt-1">Early training
      <a class="d-block" href="{{ early_mp4 }}" aria-label="Open the early training MP4">Open MP4</a>
    </figcaption>
  </figure>
  <figure class="col mb-0 text-center">
    {% assign midpoint_webm = '/assets/projects/flappy-bird-dqn/video/flappy-bird-dqn-midpoint.webm' | relative_url %}
    {% assign midpoint_mp4 = '/assets/projects/flappy-bird-dqn/video/flappy-bird-dqn-midpoint.mp4' | relative_url %}
    <video controls playsinline preload="none" width="288" height="512" style="width: 100%; max-width: 200px; height: auto;" aria-label="Flappy Bird training midpoint" poster="{{ '/assets/projects/flappy-bird-dqn/img/midpoint.webp' | relative_url }}">
      <source src="{{ midpoint_webm }}" type="video/webm">
      <source src="{{ midpoint_mp4 }}" type="video/mp4">
    </video>
    <figcaption class="text-muted small mt-1">Midpoint · about 2 hours
      <a class="d-block" href="{{ midpoint_mp4 }}" aria-label="Open the midpoint training MP4">Open MP4</a>
    </figcaption>
  </figure>
  <figure class="col mb-0 text-center">
    {% assign late_webm = '/assets/projects/flappy-bird-dqn/video/flappy-bird-dqn-late.webm' | relative_url %}
    {% assign late_mp4 = '/assets/projects/flappy-bird-dqn/video/flappy-bird-dqn-late.mp4' | relative_url %}
    <video controls playsinline preload="metadata" width="288" height="512" style="width: 100%; max-width: 200px; height: auto;" aria-label="Late Flappy Bird training" poster="{{ '/assets/projects/flappy-bird-dqn/img/late.webp' | relative_url }}">
      <source src="{{ late_webm }}" type="video/webm">
      <source src="{{ late_mp4 }}" type="video/mp4">
    </video>
    <figcaption class="text-muted small mt-1">Late training · about 9 hours
      <a class="d-block" href="{{ late_mp4 }}" aria-label="Open the late training MP4">Open MP4</a>
    </figcaption>
  </figure>
</div>
