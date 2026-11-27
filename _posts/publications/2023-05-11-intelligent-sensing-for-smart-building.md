---
title: Intelligent Sensing for Smart Building
date: 2023-05-11 00:00:00 +0800
categories: [Publications]
tags: [smart buildings, environmental sensing, IoT, PCB design, LSTM]
authors: [yunfan_zhang]
description: >-
  Undergraduate thesis on room activity estimation using a custom ESP32-S2 sensor, a Raspberry Pi data pipeline, spectral clustering, and an LSTM.
image:
  path: /assets/publications/intelligent-sensing-for-smart-building/img/sensor-processing-lstm-cover.webp
  alt: Exploded sensor assembly at upper left, sensor readings scaled and grouped into 12-by-2 windows in the centre, and a three-layer LSTM with a five-score classifier at lower right.
  card_fit: contain
---

**Undergraduate thesis**, University of Nottingham Ningbo China, 2023. Supervised by Dr David Chieng.

## Abstract

This thesis investigates whether carbon dioxide (CO₂) concentration and passive infrared (PIR) motion can support room-level activity estimation without cameras or manually annotated training data. A custom ESP32-S2 sensor node acquires the measurements and sends them to a Raspberry Pi over MQTT. Spectral clustering assigns readings to five states, and a long short-term memory (LSTM) network predicts the next state from a history of paired measurements. The system was evaluated in a small classroom, a lecture hall, and a single-occupant dormitory. Agreement with the clustering reference varied across the three rooms, with the strongest result in the small classroom. Validating the activity estimates in practice requires accounting for ventilation and obtaining independent observations of how each room is used.

## 1. Introduction

Motion and CO₂ respond to activity on different timescales. A PIR sensor can register a group's arrival before breathing has raised the CO₂ concentration substantially. During a quiet class, motion can fall while CO₂ continues to build. After people leave, movement stops quickly, while CO₂ declines at a rate influenced by ventilation. The two signals therefore provide complementary information about transitions in room use. A sequence of readings also helps distinguish a rising CO₂ level from an equally high concentration that is already declining.

Rico, Smuts, and Larson's *Chameleon* combines CO₂ and PIR sensing with unsupervised labeling and recurrent classification. Candanedo and Feldheim use light, temperature, humidity, and CO₂ to detect office occupancy. Wolf et al. use a CO₂ mass balance to estimate airflow and occupancy. These studies establish the basis for environmental sensing and motivate an evaluation in rooms with different patterns of use and ventilation. [Chameleon](https://doi.org/10.1109/JIOT.2022.3165349) · [Candanedo and Feldheim](https://doi.org/10.1016/j.enbuild.2015.11.071) · [Wolf et al.](https://doi.org/10.1051/e3sconf/201911104036)

The objective of this thesis was to develop and evaluate the complete measurement and classification system. This required a battery-powered sensor that could be installed in different rooms, an edge service that could retain the data for analysis, and a sequence model that could learn from labels derived from the measurements themselves.

## 2. Sensor Node Design

### Sensor and microcontroller selection

The **Sensirion SCD30** measures CO₂ concentration by nondispersive infrared sensing and supplies temperature and relative humidity through the same I²C interface. The **AM312** produces a digital pulse in response to motion. An **ESP32-S2-SOLO** connects to both sensors, using GPIO interrupts for the PIR output and integrated 2.4 GHz Wi-Fi for telemetry. The node records all four channels. The classification model uses CO₂ and PIR.

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/early-sensor-design.webp' | relative_url }}" width="819" height="428" alt="The initial enclosure design labels the SCD30, AM312, ESP32, and battery.">
  <figcaption class="text-muted small mt-2">Initial placement of the two sensors, microcontroller module, and battery.</figcaption>
</figure>

### PCB, power supply, and enclosure

The schematic and PCB layout were developed in Altium Designer. The board outline leaves space beside the main PCB for the SCD30. A slot routes the battery leads to their connector from the rear, and mounting holes secure the board to the enclosure. The layout keeps copper clear of the ESP32 antenna region, which aligns with a slot in the enclosure.

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/pcb-layout.png' | relative_url }}" width="1520" height="580" alt="Annotated front and rear PCB views show the sensing components, USB and charging circuits, antenna keepout, and battery lead slot.">
  <figcaption class="text-muted small mt-2">Annotated PCB layout from the final thesis. The rear view highlights the antenna keepout and battery lead slot.</figcaption>
</figure>

A single USB-C port supports charging, firmware uploads, and serial debugging. The power path uses USB when connected and switches to a single-cell lithium-ion battery through a P-channel MOSFET when USB is removed. A TP4056 manages charging, and an AP7361 regulator supplies the 3.3 V rail. The USB input includes transient protection and reverse-current blocking. A CH340K USB-to-UART bridge provides access to the serial console. Its DTR and RTS lines drive the ESP32 reset and boot controls for automatic flashing. Physical buttons provide manual access to both controls during bench testing.

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/usb-and-power-schematics.png' | relative_url }}" width="1112" height="390" alt="Two circuit excerpts show USB-C transient protection and the MOSFET and Schottky diodes used to select USB or battery power.">
  <figcaption class="text-muted small mt-2">USB input protection on the left and the USB-to-battery power selection circuit on the right.</figcaption>
</figure>

The enclosure was modelled in SolidWorks and assembled from three 3D-printed pieces. The front panel provides openings for air exchange at the CO₂ module and for the PIR lens. The middle frame supports the PCB and separates it from the battery compartment. The rear plate closes the compartment and provides a flat mounting surface. The assembled enclosure measures approximately 80 × 80 × 40 mm, with access to the board and battery for servicing between deployments.

### Prototype assembly and electrical verification

The first PCB revision failed to start because the ESP32 enable pin lacked its intended pull-up connection. Revision 2.0 corrected the connection. Startup and USB programming were verified before the SCD30 was fitted, so that power and serial communication could be checked before adding the most expensive component. On the assembled board, the small gap between the PIR lens and the power switch limited finger clearance.

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/pcb-assembly.webp' | relative_url }}" width="1223" height="585" alt="Bench photographs of the populated revision 2.0 sensor board from the front and rear.">
  <figcaption class="text-muted small mt-2">Front and rear photographs of the assembled second-revision board.</figcaption>
</figure>

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/printed-enclosure.webp' | relative_url }}" width="1277" height="650" alt="The 3D-printed sensor running over USB beside an open view of the enclosure with the populated PCB mounted inside.">
  <figcaption class="text-muted small mt-2">The printed enclosure during bench testing, assembled on the left and open on the right.</figcaption>
</figure>

The prototype used a nominal **5,000 mAh** cell to support untethered installation. In a 30-minute measurement at the USB input, the current between bursts was around **20 mA**, with intermittent rises during operation. The meter's sampling rate of approximately 2 Hz could miss short radio peaks. Verifying the one-week runtime target would require a battery discharge test over the full interval.

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/current-trace.png' | relative_url }}" width="976" height="433" alt="Bench current trace spanning approximately 30 minutes, with a low baseline and intermittent short peaks.">
  <figcaption class="text-muted small mt-2">Current measured at the USB input during a bench run. The low baseline is interrupted by brief peaks.</figcaption>
</figure>

## 3. Data Acquisition and IoT Architecture

### ESP32 acquisition and MQTT

The node firmware is written in C using ESP-IDF and FreeRTOS. The SCD30 driver starts periodic measurement, checks the sensor's data-ready flag, and retrieves CO₂, temperature, and humidity over I²C. The AM312 driver monitors both edges of its output. A rising edge followed by a falling edge marks one complete trigger. The interrupt handler places the event in a FreeRTOS queue, and a separate task updates the count. This allows motion triggers to be recorded between environmental reads.

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/firmware-flow.png' | relative_url }}" width="739" height="674" alt="Firmware flowchart from boot and Wi-Fi provisioning through MQTT connection, sensor initialization, and periodic telemetry.">
  <figcaption class="text-muted small mt-2">Firmware flow from startup to publishing the first environmental reading.</figcaption>
</figure>

At startup the ESP32 attempts to reconnect using its saved Wi-Fi configuration. If provisioning is needed, SmartConfig lets a phone supply the network settings. After connecting to MQTT, the node identifies itself in a handshake and publishes readings on a separate telemetry topic. The messages contain the sensor identifier followed by four values in a fixed order. This example shows the wire format.

```text
CLASSROOM:735.200; 23.600; 48.100; 4
```

The four values give CO₂ in ppm, temperature in °C, relative humidity in percent, and the PIR trigger count. A single message keeps these fields together as one observation, and the identifier lets the edge service route records from multiple nodes to their respective tables.

### Raspberry Pi logging and CSV export

The Raspberry Pi runs a Python MQTT client and a SQLite logger. The message handler checks the sensor identifier and verifies that the payload contains four numeric fields before inserting a row. SQLite assigns the timestamp at insertion, so the stored time represents receipt at the edge and can differ from the acquisition time if a message is delayed. A daily export writes new rows to CSV. The modelling code runs on a laptop and accepts the same schema from either CSV or a copy of the SQLite database.

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/iot-network.png' | relative_url }}" width="1103" height="416" alt="System diagram connects wireless sensor boards to a Raspberry Pi edge logger and a laptop that runs the learning pipeline.">
  <figcaption class="text-muted small mt-2">The sensor boards publish over MQTT, the Raspberry Pi logs readings locally, and the laptop runs the machine learning pipeline. The dashed actuator path was part of the design concept.</figcaption>
</figure>

| Field | Role in the pipeline |
| --- | --- |
| `ID` | <span style="white-space: normal">Auto-incrementing row ID within a sensor's table.</span> |
| `TIMESTAMP` | <span style="white-space: normal">Time the reading reached the Raspberry Pi.</span> |
| `CO2` | <span style="white-space: normal">CO₂ concentration in ppm, used by the classifier.</span> |
| `TEMPERATURE` | <span style="white-space: normal">Air temperature in °C, retained in the log.</span> |
| `HUMIDITY` | <span style="white-space: normal">Relative humidity in percent, retained in the log.</span> |
| `PIR_TRIGGER` | <span style="white-space: normal">Motion trigger count, used by the classifier.</span> |

## 4. Room Activity Classification

### Spectral clustering

The Python pipeline extracts CO₂ and PIR into a two-column array and scales both features to a common range. Scaling prevents the larger numerical range of CO₂ in ppm from dominating the similarity measure. Spectral clustering with a radial basis function affinity divides the samples into five groups. The resulting assignments serve as training targets for the sequence model. Observed groups included low CO₂ with little motion, bursts of motion at relatively low CO₂, and elevated CO₂ during quieter periods.

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/room-clusters.png' | relative_url }}" width="1687" height="410" alt="Three scatterplots show five spectral clusters in CO₂ and PIR measurements from the small classroom, lecture hall, and dormitory.">
  <figcaption class="text-muted small mt-2">Cluster assignments for the small classroom, lecture hall, and dormitory, from left to right. Cluster IDs are local to each fit.</figcaption>
</figure>

### LSTM inputs and training

Chronological rows are grouped into overlapping windows of **12 timesteps × 2 features**. The target for each window is the cluster ID of the immediately following observation, and each batch has shape **batch size × 12 × 2**. At the two sampling intervals, the inputs cover approximately 36 or 60 minutes of readings leading up to the target. The sequence allows the model to distinguish rising from falling CO₂ after a period of motion.

The PyTorch model has three unidirectional LSTM layers with 256 hidden units each. All three layers retain the 12-step sequence. The classifier takes the last timestep of the third layer and maps its 256 features through linear layers of widths 500, 500, and 5, with ReLU applied after the final layer. Inference selects the highest-scoring class.

<figure id="lstm-architecture" class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/lstm-layer-tensors.svg' | relative_url }}" width="720" height="736" alt="A B by 12 by 2 input passes through three LSTM layers with output shape B by 12 by 256. Taking the last timestep gives B by 256. The three linear layers produce B by 500, B by 500, and B by 5, with ReLU after the final layer.">
  <figcaption class="text-muted small mt-2">LSTM architecture and tensor shapes at each stage. The transition from the full sequence to the last timestep removes the time dimension before classification. B denotes the batch size.</figcaption>
</figure>

Training uses Adam, cross-entropy loss, and batches of 64. The fitted LSTM can use a rolling history as new readings arrive, while spectral clustering supplies labels for batches of recorded data.

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/weekly-learning-cycle.png' | relative_url }}" width="1047" height="212" alt="Weekly workflow shows data collection, spectral clustering and LSTM training, followed by classification during the next week.">
  <figcaption class="text-muted small mt-2">The proposed weekly update cycle. A period of recorded measurements supplies labels and training data for the next period.</figcaption>
</figure>

## 5. Experimental Evaluation

### Deployment and sensor offsets

Measurements were collected every three minutes in a small classroom and every five minutes in a lecture hall and a single-occupant dormitory. The teaching rooms provided repeated periods of arrival, occupancy, and departure. The dormitory provided a setting with sparse motion and a change in window ventilation during the recording.

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/campus-rooms.webp' | relative_url }}" width="1668" height="370" alt="Photographs of the tiered lecture hall and the smaller classroom used during campus measurements.">
  <figcaption class="text-muted small mt-2">The lecture hall and small classroom used for the campus deployments.</figcaption>
</figure>

Four SCD30 modules were colocated to assess the contribution of sensor offsets to room-to-room differences. Their readings followed a similar trend at different baselines. Relative to one module used as a reference, the estimated offsets were approximately 50, 250, and 400 ppm. The comparison characterizes differences among the modules under the same conditions.

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/co2-offsets.png' | relative_url }}" width="1052" height="520" alt="Four colocated SCD30 modules track a similar CO₂ trend with visibly separated baselines.">
  <figcaption class="text-muted small mt-2">CO₂ readings from four colocated modules. The separation between curves shows the offsets observed during the comparison.</figcaption>
</figure>

### Agreement with the clustering reference

The single-week experiments used a 70/30 split and five-fold validation during model development. Training agreement with the clustering labels rose early and continued to improve over 50 epochs. The subsequent two-week experiments examined how well the predicted states tracked the clustering reference over a later segment of readings.

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/training-curves.png' | relative_url }}" width="1528" height="452" alt="Training loss and agreement curves across 50 epochs for the dormitory, lecture hall, and small classroom.">
  <figcaption class="text-muted small mt-2">Single-week training curves for the three environments. Accuracy is agreement with the cluster labels in the training data.</figcaption>
</figure>

| Room | Thesis | Test split |
| --- | ---: | ---: |
| Small classroom | 97.76% | 97.76% |
| Lecture hall | 93.94% | 89.49% |
| Dormitory | 86.44% | 86.44% |

The table gives the thesis results from §5.4.4 alongside the test partition of the archived runs. For the lecture hall, the thesis figure matches the archived score across the full recording, and the test partition scores 4.45 percentage points lower. Both columns measure agreement with spectral-clustering labels. The archived V3 script fits feature scaling and clustering on the selected series before splitting its overlapping windows. A prospective evaluation would fit preprocessing on earlier data, prevent windows from crossing the split, and use independent observations to validate the meaning of each room state.

<figure class="my-4 text-center">
  <img src="{{ '/assets/publications/intelligent-sensing-for-smart-building/img/classroom-week-two.png' | relative_url }}" width="805" height="940" alt="Two pairs of small-classroom time traces compare the LSTM predictions above with the spectral-clustering reference below, using color to mark the estimated states.">
  <figcaption class="text-muted small mt-2">Small-classroom results in the thesis. The upper plots color the CO₂ and PIR readings by LSTM output. The lower plots color the same readings by the spectral-clustering reference.</figcaption>
</figure>

### Discussion

The small classroom produced distinct cycles of motion and CO₂ buildup during recurring classes. The shift in the dormitory trace after the window was opened is consistent with ventilation changing the CO₂ baseline in the same room. Labels such as arrival, quiet occupancy, and departure are interpretations of the sensor clusters. Independent observations would establish when those interpretations hold and quantify errors at transitions.

## 6. Conclusion

The prototype brings sensing, edge logging, and sequence modelling together in a single implementation. Its shared data format makes it possible to apply the same classification pipeline across rooms with different patterns of use. The evaluation quantifies agreement with the sensor-derived labels and identifies the additional measurements and test procedure needed to validate room activity estimates.

## Related Conference Paper

Yeqin Li, David Chieng, Chiew Foong Kwong, Boon Giin Lee, Yunfan Zhang, Yin Wang, and Ting-Jung Lin. *Virtual sensing of room activity using passive environmental sensors*. **International Conference on Internet of Things 2024**, Ningbo, China, pp. 34–40. Published by the IET and added to IEEE Xplore in January 2025.

The conference paper investigates the same sensing question with an integrated system of sensor nodes, an edge node, and a classification server. It combines labels from spectral clustering with a **bidirectional LSTM (BiLSTM)**, which processes the samples in each window in both time directions. The paper reports **88%–96%** classification accuracy for five states across three environments using CO₂ and PIR. It also evaluates temperature and humidity as additional inputs. Both channels were recorded in the undergraduate system, whose classifier used the CO₂ and PIR measurements.

[Read the conference paper (DOI)](https://doi.org/10.1049/icp.2024.3952) · [IEEE Xplore](https://ieeexplore.ieee.org/abstract/document/10854296) · [Download BibTeX]({{ '/assets/files/Virtual-Sensing-Room-Activity.bib' | relative_url }}){: download="Virtual-Sensing-Room-Activity.bib" }
