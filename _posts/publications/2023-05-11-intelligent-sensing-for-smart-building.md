---
title: "Intelligent Sensing for Smart Buildings: Label-Free Room Activity Recognition from CO₂ and Motion"
date: 2023-05-11 00:00:00 +0800
slug: smart-building
categories: [Publications]
tags: [smart buildings, privacy-preserving sensing, IoT, unsupervised learning, LSTM, embedded systems]
math: true
authors: [yunfan_zhang]
description: >-
  A camera-free system that learns room activity states from CO₂ and motion without hand labels, built end to end from a custom low-power sensor node to a self-labelled LSTM, and tested on an unseen week in three campus rooms.
image:
  path: /assets/publications/intelligent-sensing-for-smart-building/img/sensor-processing-lstm-cover.webp
  alt: Exploded sensor assembly at upper left, sensor readings scaled and grouped into 12-by-2 windows in the centre, and a three-layer LSTM with a five-score classifier at lower right.
  card_fit: contain
---

**Undergraduate thesis**, University of Nottingham Ningbo China, 2023. Supervised by Dr David Chieng. Sole author of the hardware, firmware, data pipeline, learning models and field deployments. The work led to a peer-reviewed paper at the **International Conference on Internet of Things 2024** ([below](#follow-up-publication)).

## Abstract

Buildings need to know how their rooms are used in order to manage comfort and energy, but cameras record faces, voices and schedules. We ask whether two privacy-preserving signals, **CO₂ concentration** and **passive-infrared (PIR) motion**, are enough to recognise room activity when no labelled data exist and every room behaves differently. Our starting observation is that the two signals respond to people on different timescales: motion marks change as it happens, while CO₂ accumulates occupancy over tens of minutes. A single reading of either is ambiguous, but a short history of both is not. We therefore formulate activity recognition as **per-room self-labelling followed by sequence learning**. Spectral clustering discovers five activity states from one week of unlabelled data, and an LSTM learns to assign the state from the preceding 12 readings, so each new reading is classified online and the model is refreshed weekly. To test the idea in the field, we built the complete system: a battery-powered ESP32-S2 sensor node with its own PCB, firmware and enclosure that runs about **200 hours** per charge, and a validated MQTT pipeline to an edge logger. Deployed for two weeks in a small classroom, a lecture hall and a single-occupant dormitory with identical settings, models trained on the first week agreed with the clustering reference on **97.8%**, **89.5%** and **86.4%** of the unseen second week.

| At a glance | |
| --- | --- |
| Task | Recognise room activity states without cameras or hand labels |
| Inputs | CO₂ (NDIR, ±30 ppm) and PIR trigger count, one node per room |
| Model | Spectral clustering (self-labelling, 5 states) + 3-layer LSTM on 12-step windows |
| Hardware | Custom ESP32-S2 board, 3D-printed enclosure, 5,000 mAh cell |
| Measured power | ≈ 82 mW average, ≈ 200 h per charge (target: one week) |
| Field data | 3 rooms × 2 weeks, 14,722 readings at 3–5 min intervals |
| Unseen-week agreement | 97.8% / 89.5% / 86.4% (classroom / lecture hall / dormitory) |

## 1. Introduction

Demand-driven ventilation, lighting and space planning need more than a yes/no occupancy flag. They benefit from knowing *what* is happening in a room: people arriving, an active session, a quiet exam, an empty evening. Cameras can provide this, but they capture identifiable people, and their accuracy depends on lighting and viewing angle. Ambient sensors avoid both problems. Three obstacles stand between them and activity recognition:

1. **A single reading is ambiguous.** A CO₂ level of 1,000 ppm can mean a room that is filling or one that is emptying. A PIR count of zero can mean an empty room or a seated audience. In our deployments, about **80% of intervals in every room recorded no motion at all**.
2. **Ground truth is unavailable.** Annotating weeks of activity would require someone to watch the room, which defeats the purpose of camera-free sensing.
3. **Rooms differ.** Volume, occupancy, timetable and ventilation shift both the CO₂ baseline and its dynamics. Thresholds or models fitted in one room do not carry over to another.

Prior work shows that environmental data reveal occupancy. Statistical models on light, temperature, humidity and CO₂ detect occupancy accurately in a single instrumented office ([Candanedo and Feldheim](https://doi.org/10.1016/j.enbuild.2015.11.071)). CO₂ mass-balance models need room-specific physical parameters ([Wolf et al.](https://doi.org/10.1051/e3sconf/201911104036)). [Chameleon](https://doi.org/10.1109/JIOT.2022.3165349) pairs CO₂ and PIR with clustering-generated labels and a recurrent classifier. We build on this last direction and ask a practical question: does label-free activity recognition hold up on low-cost hardware built for unattended deployment, in rooms as different as a lecture hall and a dormitory?

### Key insight: one population, two clocks

CO₂ and motion observe the same people on different clocks. PIR responds within seconds, and only to movement. CO₂ integrates the number of people present over tens of minutes and decays at a rate set by ventilation. The two signals are therefore complementary in a specific way: situations that look identical to one sensor are separated by the other, or by the direction in which CO₂ is moving.

| Situation | Motion | CO₂ level | CO₂ trend |
| --- | --- | --- | --- |
| Idle room | none | baseline | flat |
| People arriving | high | low | starting to rise |
| Active session | high | high | rising |
| Quiet session or exam | low | high | rising or flat |
| People leaving | moderate | high | falling |

This leads to two design principles. States should be defined **jointly on both signals and separately for each room**, not by fixed thresholds. And recognising the current state requires the **recent trajectory**, not just the latest reading.

## 2. Problem Formulation

A room produces a stream of observations $$\mathbf{x}_t = (c_t, p_t)$$, where $$c_t$$ is the CO₂ concentration in ppm and $$p_t$$ is the number of PIR triggers in the sampling interval of 3 or 5 minutes. No labels are available. We decompose the task into three parts:

1. **State discovery.** From one week of the room's own data, find $$K$$ activity states and a reference label $$z_t \in \{1, \dots, K\}$$ for every reading.
2. **Online recognition.** Learn a causal classifier that assigns the state from the recent history alone:

   $$
   \hat{z}_t = f_\theta(\mathbf{x}_{t-12}, \dots, \mathbf{x}_{t-1}).
   $$

3. **Adaptation.** Repeat both steps every week, so the model follows changes in use and ventilation without human input.

The split is deliberate. Spectral clustering finds well-separated states, but it labels a fixed batch through a similarity graph over all its points: it has no direct way to label a reading that arrives later without rebuilding the graph. A trained sequence model labels each new reading immediately and can use the trajectory that the clustering ignores. The LSTM therefore acts as a fast, causal stand-in for the clustering at deployment time.

<figure id="figure-1" class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/weekly-learning-cycle.png' | relative_url }}" width="1047" height="212" alt="Weekly workflow shows data collection, spectral clustering and LSTM training, followed by classification during the next week.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 1.</strong> The weekly cycle. One week of readings supplies the labels and training data used to classify the next week.</figcaption>
</figure>

**Evaluation protocol.** The test mirrors deployment. Each model is trained on the first week only and then labels every reading of the unseen second week, and we report agreement between $$\hat{z}_t$$ and the clustering reference $$z_t$$. Hyperparameters, $$K$$ and the window length are identical in all rooms; nothing is tuned per room.

**System requirements.** The formulation is only as good as the data behind it, which gives the hardware concrete targets: run unattended for at least a week on battery; measure CO₂ with ppm-level stability; never miss a motion event between CO₂ readings; never store a corrupted or misattributed record; and install with tape on a wall, with no wiring or screen.

## 3. Method

### Self-labelling with spectral clustering

CO₂ and PIR counts are min–max scaled within each room. This keeps the large numerical range of CO₂ from dominating, and it removes both the room's baseline and any fixed offset of the sensor. Spectral clustering with an RBF affinity then divides the scaled readings into five states. We chose spectral clustering because the states are not compact blobs: bursts of motion at low CO₂ stretch along the PIR axis, and slow build-ups stretch along the CO₂ axis. Centroid-based methods such as k-means cut these elongated regions by distance and split them poorly.

<figure id="figure-2" class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/room-clusters.png' | relative_url }}" width="1687" height="410" alt="Three scatterplots show five spectral clusters in CO₂ and PIR measurements from the small classroom, lecture hall, and dormitory.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 2.</strong> Five states found with identical settings in the small classroom, lecture hall and dormitory (left to right). Cluster colours are local to each room.</figcaption>
</figure>

### Sequence model

The LSTM reads the previous **12** readings of CO₂ and PIR, which cover 36 to 60 minutes of history at the two sampling intervals. This is long enough to tell a rising CO₂ level from a falling one. Three LSTM layers of 256 units feed linear layers of 500, 500 and 5 units, and the highest score gives the state. Training uses cross-entropy loss, Adam (learning rate 10⁻³, weight decay 10⁻⁶), dropout of 0.2, batches of 64 and 50 epochs. Five-fold cross-validation within the training week selects the checkpoint with the lowest validation loss. Every dimension is a parameter, so more sensor channels or states require no code change.

<figure id="figure-3" class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/lstm-layer-tensors.svg' | relative_url }}" width="720" height="736" alt="A B by 12 by 2 input passes through three LSTM layers with output shape B by 12 by 256. Taking the last timestep gives B by 256. The three linear layers produce B by 500, B by 500, and B by 5, with ReLU after the final layer.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 3.</strong> Tensor shapes through the classifier. B is the batch size; the last timestep of the LSTM output is classified.</figcaption>
</figure>

## 4. Engineering a System for Unattended Deployment

Each design decision below answers one of the requirements in Section 2. The system has three tiers: battery-powered sensor nodes publish over MQTT, a Raspberry Pi logs and validates every message, and a computer acting as the cloud runs the learning pipeline.

<figure id="figure-4" class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/iot-network.png' | relative_url }}" width="1103" height="416" alt="System diagram connects wireless sensor boards to a Raspberry Pi edge logger and a laptop that runs the learning pipeline.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 4.</strong> System architecture. The dashed actuator path is a planned extension.</figcaption>
</figure>

### A sensor node designed from a power budget

We chose the components from the requirements: a Sensirion **SCD30** NDIR CO₂ sensor (±30 ppm, with temperature and humidity on the same I²C bus), an **AM312** PIR module drawing about 20 µA, and an **ESP32-S2** whose integrated Wi-Fi removes a separate radio chip. A **CH340K** gives the board one USB-C port for charging, flashing and the serial console.

We sized the power system before drawing the board. With the ESP32 mostly in modem sleep between readings, the worst-case average draw on the 3.3 V rail is

$$
I_{\text{avg}} = (12 + 19 + 0.15 + 0.02)\,\mathrm{mA} \times 1.1 \approx 56\ \mathrm{mA},
$$

so a week needs about 17.3 Wh, or 4,700 mAh at 3.7 V. We used a **5,000 mAh** cell. The regulator is sized for the opposite case, a full Wi-Fi transmit burst of about 593 mA, which it must supply with under 0.4 V of dropout as the cell discharges; the **AP7361** delivers 1 A with about 360 mV. A P-channel MOSFET and two Schottky diodes switch between USB and battery without interrupting the supply, TVS diodes protect the USB lines, and the CH340K's DTR and RTS lines put the ESP32 into boot mode automatically for flashing.

<figure id="figure-5" class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/pcb-layout.png' | relative_url }}" width="1520" height="580" alt="Annotated front and rear PCB views show the sensing components, USB and charging circuits, antenna keepout, and battery lead slot.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 5.</strong> PCB layout. The antenna region is kept free of copper and lines up with a slot in the enclosure.</figcaption>
</figure>

The three-part 3D-printed enclosure (about 80 × 80 × 40 mm) gives the CO₂ sensor its own ventilated chamber, separate from the circuit board and battery, and holds the PIR lens in a fixed seat. It mounts flat on a wall with tape.

<figure id="figure-6" class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/printed-enclosure.webp' | relative_url }}" width="1277" height="650" alt="The 3D-printed sensor running over USB beside an open view of the enclosure with the populated PCB mounted inside.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 6.</strong> The finished node running on the bench (left) and opened to show the board (right).</figcaption>
</figure>

**Verified on the bench.** We brought each board up in a fixed order: power first, then USB programming, and the SCD30, the most expensive part, last. On the first revision this order isolated a start-up failure to a missing pull-up on the ESP32 enable pin; revision 2.0 corrected it, and every circuit worked as designed. Current logged at the USB input averaged about **82 mW**, or **24.8 mA** on the 3.3 V rail, less than half the 56 mA budget. That gives about **200 hours** on one charge.

<figure id="figure-7" class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/current-trace.png' | relative_url }}" width="976" height="433" alt="Bench current trace spanning approximately 30 minutes, with a low baseline and intermittent short peaks.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 7.</strong> Current at the USB input: a low sleep baseline with brief measurement and transmit bursts.</figcaption>
</figure>

### Data integrity from sensor to database

The firmware is written in C on ESP-IDF and FreeRTOS, with our own drivers for both sensors.

- **No corrupted CO₂ readings.** No ESP-IDF driver existed for the SCD30, so we implemented its I²C protocol directly. The sensor follows every 16-bit word with a CRC-8, and the driver discards any frame whose checksum fails rather than passing bad data on.
- **No lost motion.** Motion can occur at any moment, not only when CO₂ is read. The PIR driver interrupts on both edges and counts only a complete rising-then-falling pulse, which rejects glitches. The interrupt handler only queues the event; a separate FreeRTOS task updates the count, so no trigger is missed while other work runs.
- **Atomic, attributable records.** Each observation travels as one MQTT message carrying the sensor ID with CO₂, temperature, humidity and the PIR count, so fields from different moments or nodes cannot be mixed.
- **Validation at the edge.** A new node announces itself on a command topic, and the Raspberry Pi creates a table for it automatically, so adding a sensor needs no change on the edge. Every telemetry message must pass three checks before storage: exactly one sensor ID, a registered sensor, and four numeric fields.
- **No setup interface needed.** A node reconnects with Wi-Fi credentials stored in flash. If they fail after five retries, it falls back to SmartConfig so a phone can provision it without a screen or keyboard.

### Calibrating across sensors

Since each room had its own node, differences between rooms could come from the sensors themselves. We placed four SCD30 modules side by side. All four tracked the same trend, but with near-constant offsets of about **50, 250 and 400 ppm** relative to the reference. The largest offset is more than ten times the datasheet accuracy and a substantial fraction of a classroom's occupancy-driven rise, whose readings span a median of 466 ppm to a 95th percentile of 1,681 ppm. A per-node correction makes absolute levels comparable across rooms. Within a room, the min–max scaling in Section 3 removes the offset, so the learned states do not depend on which module was installed.

<figure id="figure-8" class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/co2-offsets.png' | relative_url }}" width="1052" height="520" alt="Four colocated SCD30 modules track a similar CO₂ trend with visibly separated baselines.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 8.</strong> Four co-located SCD30 modules follow the same trend, separated by near-constant offsets.</figcaption>
</figure>

## 5. Experiments

### Setup

We deployed one node per room from 12 to 25 March 2023 in three rooms chosen to differ as much as possible. Before deployment, we checked the implementation on the public CO₂/PIR classroom traces released with Chameleon, where it reached 99.2% agreement on held-out readings from the training week. Training converged in every room within 50 epochs, ending at a validation loss of 0.04–0.08 in the two teaching rooms and 0.19 in the dormitory.

### Results on the unseen week

| Room | Use and occupancy | Sampling | Readings | Week-2 agreement |
| --- | --- | ---: | ---: | ---: |
| Small classroom | 20 seats, regular timetable | 3 min | 6,720 | **97.8%** |
| Lecture hall | Tiered, heavily used | 5 min | 3,990 | **89.5%** |
| Dormitory | One occupant; windows opened midway | 5 min | 4,012 | **86.4%** |

A single configuration, trained on one week of each room's own data, labelled the following week with 86–98% agreement in all three rooms. In the classroom, the predicted states follow the clustering reference closely through every phase of the teaching day (Figure 9).

<figure id="figure-9" class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/classroom-week-two.png' | relative_url }}" width="805" height="940" alt="Two pairs of small-classroom time traces compare the LSTM predictions above with the spectral-clustering reference below, using color to mark the estimated states.">
  <figcaption class="text-muted text-center small mt-2"><strong>Figure 9.</strong> The small classroom's unseen second week. Top: CO₂ and PIR coloured by the LSTM's predictions. Bottom: the same readings coloured by the clustering reference.</figcaption>
</figure>

### What the learned states mean

Read against the timetable, the five classroom states correspond to recognisable phases:

- **Idle:** evenings and empty periods, with baseline CO₂ and almost no motion.
- **Arrival:** many PIR triggers while CO₂ is still low.
- **Active class:** high motion with rising CO₂, such as group work.
- **Quiet class:** high CO₂ with little motion, such as a lecture or a written test.
- **Departure:** motion as people leave while CO₂ starts to fall.

### Where it works and where it struggles

- **The classroom is the easiest case.** A regular timetable produces distinct, repeated cycles of arrival, build-up and departure. It also had the densest sampling, so its 12-step window spans 36 minutes rather than an hour. With one room per configuration, we cannot separate these two effects.
- **Coarser sampling likely costs the lecture hall.** At 5-minute intervals, short transitions such as arrival and departure fall between few readings, which gives the model less evidence for the states that change fastest.
- **In the dormitory, the environment competes with the occupant.** One person produces weak, sparse signals, with 82% of intervals showing no motion. Opening the windows midway changed the CO₂ baseline and decay rate, so ventilation altered the signal about as much as occupancy did. Low-occupancy spaces need ventilation context, not only more data.

## 6. Conclusion

Two observations drive this work: CO₂ and motion measure the same occupants on different timescales, and in real rooms no labels exist. Together they lead to a formulation in which each room labels its own data through spectral clustering and a sequence model turns those labels into online, history-aware recognition that is refreshed every week. We built every layer needed to test it in the field: a sensor node that measured at less than half its power budget, firmware and an edge service that reject corrupted, incomplete or unregistered data, and a calibration that makes nodes comparable. With one configuration across three very different rooms, the system learned five activity states per room and labelled an unseen week with 86–98% agreement.

## Follow-up Publication

Yeqin Li, David Chieng, Chiew Foong Kwong, Boon Giin Lee, **Yunfan Zhang**, Yin Wang and Ting-Jung Lin. *Virtual sensing of room activity using passive environmental sensors*. **International Conference on Internet of Things 2024**, Ningbo, China, pp. 34–40. Published by the IET and indexed in IEEE Xplore, January 2025.

The paper extends this work to an integrated system of sensor nodes, an edge node and a classification server. It replaces the LSTM with a bidirectional LSTM, reports 88–96% accuracy for five states across three environments using CO₂ and PIR, and evaluates temperature and humidity as additional inputs, which this sensor node already records.

[Paper (DOI)](https://doi.org/10.1049/icp.2024.3952) · [IEEE Xplore](https://ieeexplore.ieee.org/abstract/document/10854296) · [BibTeX]({{ '/assets/files/Virtual-Sensing-Room-Activity.bib' | relative_url }}){: download="Virtual-Sensing-Room-Activity.bib" }

## Limitations and Future Work

**Limitations.** The reported figures measure agreement with the clustering reference, not accuracy against annotated activities, and that reference was computed over both weeks. The evidence comes from one node per room and a single two-week deployment, in which sampling interval and room type vary together.

**Future work.**

- **From agreement to accuracy.** Annotate a subset of sessions from timetables and head counts, and assign each new week's reference from the previous week's clusters only. This turns agreement into true accuracy and tests whether the learned states stay stable from week to week.
- **Ventilation-aware sensing.** The dormitory shows that opening a window can change CO₂ as much as people do. Adding window state, outdoor CO₂ or an airflow estimate, together with the temperature and humidity the node already records, should make low-occupancy spaces as recognisable as classrooms.
- **Longer and denser deployments.** Several nodes per room, matched sampling intervals and multiple weekly cycles would separate the effect of the room from that of the sampling rate, and test the weekly retraining loop over a full term.
- **Choosing the model per room.** Selecting the number of states and the window length automatically, and comparing against simpler baselines such as k-means or CO₂ alone, would show which part of the pipeline each room actually needs.
- **Closing the control loop.** Moving from a laptop and SSH to a server-side database with encrypted MQTT, and driving ventilation from the recognised states, would turn the system from a sensor into a building controller. A smaller board with 0402 parts would make it cheaper to deploy at scale.
