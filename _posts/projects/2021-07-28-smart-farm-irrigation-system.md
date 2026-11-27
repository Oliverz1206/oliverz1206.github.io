---
title: Smart Farm Irrigation System
date: 2021-07-28 00:00:00 +0800
categories: [Projects]
tags: [IoT, embedded systems, MQTT]
description: A networked irrigation prototype with micro:bit sensing and relay control, a Raspberry Pi MQTT gateway, and a dashboard for manual and automatic pump operation.
image:
  path: /assets/projects/smart-farm-irrigation-system/img/field-station-illustration.webp
  alt: The wireless field station and crop beds illustrated in our NUS Summer Workshop poster.
mermaid: true
---

An operator could click **Open** in our browser dashboard while the rain sensor at the pump was wet. The request still had to travel from the web service through a Raspberry Pi and a radio link. By the time it reached the pump, the field controller had to decide whether to act on it. We gave the field controller that decision because it could read the rain sensor and switch the relay directly.

Zhihui Liu and I built the prototype for the 2021 National University of Singapore School of Computing Summer Workshop. I designed and wired the sensing and pump hardware and implemented the micro:bit firmware, Raspberry Pi gateway, and Python web service. Zhihui built the browser interface and developed the classifier for automatic irrigation. We integrated both manual and automatic operation so the same prototype could collect measurements, keep a history, and act on a pump request.

## Dividing the work between the field and the service

We used two micro:bits to keep the sensor and relay wiring at the pump while giving the Raspberry Pi a USB connection to the radio network. The **field micro:bit** read the sensors and switched the relay. The **controller micro:bit** sat beside the Pi and translated between radio messages and USB serial. This gave us a serial interface to exercise independently while bringing up the field firmware. The Pi handled polling, timestamping, and MQTT. A laptop hosted Flask, MySQL, and the automatic decision logic, and the browser worked with the Flask API.

```mermaid
flowchart TD
    accTitle: Irrigation telemetry and pump command paths
    accDescr: A field micro:bit reads three sensors and switches a relay. A second micro:bit bridges radio to USB serial. The Raspberry Pi and laptop service exchange telemetry and commands through an MQTT broker. The dashboard communicates with Flask over HTTP.
    Sensors["Temperature, soil moisture, rain"] --> Field["Field micro:bit"]
    Field -->|"GPIO"| Pump["Relay and pump"]
    Field <-->|"Radio"| Bridge["Controller micro:bit"]
    Bridge <-->|"USB serial"| Pi["Raspberry Pi gateway"]
    Pi <-->|"MQTT"| Broker["MQTT broker"]
    Broker <-->|"MQTT"| Service["Flask service and MySQL"]
    Service <-->|"HTTP"| Web["Web dashboard"]
```

## Calibrating the sensors and wiring the relay

The thermistor module went to **P0**. We used the approximately linear part of its response shown in our presentation to convert ADC counts to degrees Celsius on the field node. The firmware used `round(-0.1065 × x + 80.13)`, where `x` is the ADC count. For example, a count of 508 gives 26 °C. The archived calibration plot shows an intercept of 81.13, one degree above the value in the submitted firmware.

<figure class="my-4 mx-auto text-center" style="max-width: 660px;">
  <img src="{{ '/assets/projects/smart-farm-irrigation-system/img/thermistor-calibration.webp' | relative_url }}" width="830" height="549" alt="The workshop calibration plot shows temperature falling as the analog reading rises, with a linear fit of minus 0.1065 degrees Celsius per count.">
  <figcaption class="text-muted small mt-2">The workshop calibration plot shows the thermistor module’s response over the range we fitted.</figcaption>
</figure>

For the resistive soil probe on **P1**, we checked the two ends of the response by leaving the probe in air and immersing it in water. The firmware inverted the 10-bit ADC scale and rounded `100 × (1 − x / 1023)` to give a **relative moisture index** that rose as the probe got wetter. The dashboard called it “Humidity” and displayed it as a percentage on that scale. For the rain module on **P2**, the firmware treated readings below **512 ADC counts** as wet. That single threshold gave the relay logic a wet or dry input alongside the two numeric measurements.

The pump was switched by a relay module wired to **P16**. The firmware’s open and close routines set that output high and low respectively and drove two other digital outputs in opposite states. The field node also used its LED matrix to show when it was sampling, processing pump commands, or detecting rain. Those local cues gave us a way to see what the node had received during integration.

## Bringing up the radio and MQTT links

The Pi opened its **115,200-baud USB serial** connection and sent `connect`. The controller micro:bit then broadcast a radio handshake. On enrollment, the field node closed the pump and replied with its device name after a random delay of **100–4,900 ms**. The controller gathered replies for five seconds and reported the names over serial. The final Pi script waited for the configured node to appear before requesting sensor readings.

The early integration scripts let us exercise the links before involving the dashboard. One Pi script sent ten `read_value` requests, reported each reply to the broker, and paused five seconds between rounds. Its laptop counterpart printed incoming telemetry and alternated the command payload between `1` and `0` every ten seconds. That pairing made each direction observable at a terminal. We could follow the outbound reading to the laptop and use a predictable stream of commands to exercise the return path.

The submitted gateway switched to a continuous request loop and waited one second after processing a reply before starting the next round. The polling loop ran alongside the MQTT client’s background command callback. This gave the gateway a way to handle an incoming pump request while it was waiting for a serial reading. We used two MQTT topics so the telemetry and command directions were explicit. The Pi published measurements and subscribed for commands. The laptop subscribed for measurements and published commands.

## Following a reading from the probe to the browser

On a dry poll, the controller micro:bit translated the Pi’s `read_value` serial command into the `readvalue` radio request. The field node returned the two converted readings as a short pair. With the values shown on our live dashboard, the payload would be `26;1`. The controller forwarded it over serial, and the Pi added its timestamp and a rain flag of `0`. The Pi published that record and also wrote it to a local **SQLite** table, giving us a record at the gateway as well as at the service.

On the laptop, the Python subscriber stored each reading in **MySQL**. The dashboard polled Flask every **2.5 seconds** for the latest record and the requested pump state. The timestamp came from the Pi, so it identified when the gateway assembled the reading even when the browser fetched it later. The history page retrieved stored readings through Flask and rendered them as a table. That made a short change in the moisture probe easier to see than it was in a display that kept replacing the latest value.

<figure class="my-4 mx-auto text-center" style="max-width: 568px;">
  <img src="{{ '/assets/projects/smart-farm-irrigation-system/img/irrigation-history.webp' | relative_url }}" width="568" height="415" alt="Archived history screen with timestamps, temperature readings near 26 degrees Celsius, and a brief rise in the relative moisture index from 1 to 5.">
  <figcaption class="text-muted small mt-2">In the July 25 workshop capture, the moisture index rose from 1 to 3, 4, and 5 before returning to 1. The table preserved the change across successive records.</figcaption>
</figure>

## Sending a pump command in the other direction

Clicking **Open** sent an HTTP POST with `{"cmd": "openpump"}` to Flask. The service published `messages: 1` on the command topic and stored the manual `Open` state. At the Pi, the MQTT callback translated `1` into the serial command `open_pump`. The controller micro:bit sent that command by radio, and the enrolled field node could drive the relay output high. **Close** used the same path with `0` and `close_pump`. We used explicit on and off requests so the browser and automatic controller could ask for a specific relay state.

<figure class="my-4 mx-auto text-center" style="max-width: 760px;">
  <img src="{{ '/assets/projects/smart-farm-irrigation-system/img/irrigation-dashboard.webp' | relative_url }}" width="666" height="316" alt="The prototype dashboard shows a timestamped temperature and moisture reading, a requested pump state of Close, and buttons for manual, automatic, and historical views.">
  <figcaption class="text-muted small mt-2">Our dashboard placed the latest field readings beside the requested pump state and the three operating controls.</figcaption>
</figure>

## Connecting the classifier to the same pump interface

Zhihui developed a **k-nearest-neighbor (KNN) classifier** to turn a temperature and moisture pair into a binary pump request. The notebook stored the two measurements as integers under `temperature` and `humidity` in the CSV. It compared **49 neighborhood sizes** using **eight-fold cross-validation** on 200 labeled examples. The sweep selected **seven neighbors** and recorded a **2.5% cross-validation error** at that setting. That error measures agreement with the notebook labels in the sweep used to choose the model.

<figure class="my-4 mx-auto text-center" style="max-width: 430px;">
  <img src="{{ '/assets/projects/smart-farm-irrigation-system/img/knn-cross-validation.webp' | relative_url }}" width="392" height="262" alt="The archived notebook plots cross-validation error for neighborhood sizes 1 through 49. The selected seven-neighbor model reaches an error of 0.025.">
  <figcaption class="text-muted small mt-2">The original notebook plot records the model selection sweep. The notebook reports the selected value of seven neighbors.</figcaption>
</figure>

The service fitted that configuration at startup. When the operator selected **AI control**, the telemetry callback fed the temperature and moisture fields to the model and published its binary output through the same command function used by **Open** and **Close**. In the notebook’s example, input `[25, 63]` produced label `0`, which the running service interpreted as a request to close the pump. A later manual command changed the mode back to manual, so subsequent readings continued to populate the dashboard without the model issuing new requests.

## Stopping the pump when the rain sensor is wet

We placed the rain check before either pump command in the field node’s radio handler. During operation, an incoming packet triggered a fresh rain sensor reading. When that reading was wet, the node signaled `rain` and de-energized the relay. It skipped the branch that could open the pump. The decision applied to a browser command, a classifier command, or a routine poll. The relevant part of the MakeCode firmware is shown below with the enrollment, polling, and close-command branches omitted.

```typescript
judge_rain()
if (rain == 1) {
    basic.showIcon(IconNames.Umbrella)
    radio.sendString("rain")
    closepump()
} else if (receivedString == "open_pump" && state == 1) {
    basic.showIcon(IconNames.Target)
    openpump()
}
```

On the way back, the controller micro:bit forwarded the rain event to the Pi. The Pi set the rain flag and used zero placeholders for temperature and moisture. The dashboard read the flag and showed the rain message in place of the numeric cards. The flag let the interface distinguish those placeholders from a zero returned by a dry poll.

The dashboard’s pump label came from Flask’s requested state. The radio return path carried sensor readings and rain events, so verifying pump operation depended on observing the hardware. The rain cutoff was also evaluated on incoming packets, which limited it to periods when the field node was receiving polls or commands.
