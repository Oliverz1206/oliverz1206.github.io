---
title: ESP32-S3 Nixie Tube Clock
date: 2025-06-24 14:00:00 +0800
slug: nixie-clock
categories: [Projects]
tags: [embedded systems, PCB design, power electronics]
description: A six-digit IN-17 clock with two custom Altium boards, a 64-bit SPI display driver, RTC and Wi-Fi synchronization, and sound-triggered display control.
mermaid: true
image:
  path: /assets/projects/nixie-tube-clock/img/Nixie_Tube_Clock.jpg
  alt: SolidWorks exploded view showing the front panel, six IN-17 tubes, display PCB, main controller PCB, and battery compartment.
---

I designed this desktop clock in 2023 around six **IN-17 Nixie tubes** and an **ESP32-S3**. Each tube has ten numeral-shaped cathodes, so a six-digit reading needs 60 independently wired cathodes and a high-voltage anode supply. I put the tubes, their driver, and the high-voltage converter on a front board and placed the processor, timekeeping, sensing, and power management on a smaller board behind it. The two boards were laid out in Altium Designer, the enclosure was modeled in SolidWorks, and the V1.0 firmware was written in C++ with Arduino and PlatformIO.

## Mechanical assembly and board placement

From front to back, the enclosure holds a faceplate, the tubes and controls on the display PCB, the main PCB, and a rear cover with space for a rechargeable lithium cell. The faceplate openings align the three tube pairs, the two separator pairs, the brightness potentiometer, and the push rotary encoder. Two 2.54 mm board-to-board headers mate the back of the display PCB with the component side of the main PCB. The SolidWorks assembly shows how standoffs and the cover locate the boards while keeping the USB-C connector and switches accessible.

The front PCB measures **150 × 62 mm**. The main PCB fits in a **62 × 62 mm** envelope and has a stepped edge profile. Both designs use top and bottom copper. The views below were plotted from the original Altium `.PcbDoc` files. The two layers share the same top-side orientation so the location of a pad or via can be compared directly.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/nixie-tube-clock/img/front-board-pcb.webp' | relative_url }}" width="1760" height="1710" alt="Two-dimensional top and bottom routing of the 150 by 62 mm display PCB, with six tube footprints, a central 80-pin driver, and the converter and connector footprints on the right.">
  <figcaption class="text-muted small mt-2">Front PCB. The cathode traces fan out from the HV57908 to the six IN-17 footprints. The bottom view shows the anode rail routed along the row of tubes and the signals entering from the board-to-board headers.</figcaption>
</figure>

On the front PCB, the six IN-17 footprints and four **INS-1 neon separators** line up across the top. The **HV57908** sits below the middle tube pair so its cathode wiring can fan out in both directions. The **NCH8200HV** module is on the right by the power header. The two front-panel controls occupy the left. The board outline includes six circular cutouts at the centers of the digit footprints.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/nixie-tube-clock/img/main-board-pcb.webp' | relative_url }}" width="1760" height="1060" alt="Two-dimensional top and bottom routing of the controller PCB, with the ESP32 module footprint at upper right, battery management at lower left, and the board-to-board headers along the lower edge.">
  <figcaption class="text-muted small mt-2">Main PCB. The ESP32-S3 module sits along the stepped upper edge. The USB-C footprint, power header, and control header are along the lower edge. The bottom copper carries several of the longer routes between these circuit blocks.</figcaption>
</figure>

The main PCB groups the **ESP32-S3-WROOM-1-N8**, **DS3231** real-time clock, **SHT30** temperature and humidity sensor, microphone circuit, and power supply. The underside carries the USB-C connector, microphone, and switches. USB data goes to a **CH340K** bridge on the ESP32-S3's UART0. The DTR and RTS lines feed the automatic boot/reset circuit for programming. The PlatformIO configuration targets the ESP32-S3 with firmware upload and serial logging set to **115,200 baud**.

## Power and board-to-board wiring

USB-C VBUS feeds the **IP5305T** charging circuit and can supply the common 5 V rail through a Schottky diode. With a cell connected to `P1`, the IP5305T's boost output can feed the same rail through a second diode. An **AMS1117-3.3** generates the 3.3 V rail. The **TPS2069** power switch feeds the front board's 5 V rail through the net named `HVIN` on the main PCB.

The high-voltage conversion happens on the display PCB. The **NCH8200HV** generates a nominal **170 V** anode rail. Each IN-17 anode is fed through **39 kΩ**, and each INS-1 has its own **240 kΩ** series resistor. A separate **75 V Zener clamp** supplies the HV57908's `VPP` output stage. Its digital inputs use 5 V logic, so the main board's **TXS0104E** translates data, clock, latch, and blanking from 3.3 V. Four **MMBTA44** transistor stages switch the INS-1 separators from their own GPIO signals. [HV57908 datasheet](https://www.microchip.com/content/dam/mchp/documents/OTH/ProductDocuments/DataSheets/20005877A.pdf)

The **2 × 3 power header** pairs main `H1` with front `H3`. Pins 1/2 carry 3.3 V, 3/4 carry the switched 5 V, and 5/6 are ground. The **2 × 6 control header** pairs main `H2` with front `H4`. Their pin numbers mirror across the mating faces. The table follows the physical pad positions in the PCB files.

| Signal | GPIO | Main H2 | Front H4 |
| --- | ---: | ---: | ---: |
| Encoder A | 9 | 1 | 2 |
| Encoder B | 46 | 2 | 1 |
| Brightness ADC | 1 | 3 | 4 |
| Encoder button | 10 | 4 | 3 |
| Driver blanking | 14 | 5 | 6 |
| Separator D1 | 16 | 6 | 5 |
| SPI clock | 13 | 7 | 8 |
| Separator D2 | 8 | 8 | 7 |
| Latch enable | 12 | 9 | 10 |
| Separator D3 | 18 | 10 | 9 |
| SPI data to driver | 11 | 11 | 12 |
| Separator D4 | 17 | 12 | 11 |

## From a clock reading to six lit cathodes

The display formatter produces six digit slots. In time mode it splits a 24-hour reading into `HHMMSS` and lights all four separator lamps. In date mode it produces `YYMMDD` and lights the lower separator in each pair. Temperature and humidity modes place four digits at the right of the display and use one separator as a decimal point. The firmware multiplies the sensor value by 100 and rounds it before selecting the digits.

Each of the HV57908's 64 shift positions controls a driver output. The front PCB dedicates **60 positions** to the ten cathodes on each of the six tubes. With the board's polarity pin tied low, a selected bit drives its cathode output low to light the corresponding numeral. This is static drive. The six tubes can display their selected digits together. The firmware table encodes the physical mapping, including the gaps around unused outputs. For a blank digit slot, it selects an unwired position.

As an example, `12:34:56` selects bit positions **9, 10, 21, 36, 47, and 58**, counting from bit zero. OR-ing those bits gives `0x0400801000200600`. The ESP32-S3 sends `0x04008010` first and `0x00200600` second. Its SPI peripheral shifts **MSB first in mode 0 at 4 MHz**, so 64 clocks take **16 µs** before software overhead.

### SPI clock, latch, and blanking

The display interface is write-only. The driver samples `DIN` on the rising edge of `CLK`. The firmware raises `LE`, waits 1 µs, transmits both words, waits 1 µs, then lowers `LE` to hold the frame. The final latch transition is the only completion point the firmware uses. Since the latch is transparent while `LE` is high, intermediate shift states can reach the outputs during the enabled portion of the independently running `BL` PWM. With the board's polarity setting, `BL = 0` blanks the numerals and `BL = 1` lets the selected pattern through. [Driver timing and logic table](https://www.microchip.com/content/dam/mchp/documents/OTH/ProductDocuments/DataSheets/20005877A.pdf)

```mermaid
sequenceDiagram
    accTitle: SPI transfer for the 12:34:56 test pattern
    accDescr: The ESP32-S3 enables the transparent latch, transmits two 32-bit words most significant bit first, and lowers latch enable to hold the complete display pattern.
    participant MCU as ESP32-S3
    participant HV as HV57908
    MCU->>HV: LE high
    Note over MCU,HV: 1 µs programmed delay
    MCU->>HV: 32 clocks · 0x04008010
    MCU->>HV: 32 clocks · 0x00200600
    Note over MCU,HV: 1 µs programmed delay
    MCU->>HV: LE low · hold frame
```

## I²C transactions and the one-second clock tick

The ESP32-S3 configures the main-board I²C bus at **100 kHz**, with `SCL` on GPIO 7 and `SDA` on GPIO 15. The DS3231 is at **`0x68`** and the SHT30 is at **`0x44`**. The peripheral acknowledges the address and each byte it receives on a write. On a read, the ESP32-S3 ACKs the bytes before the last one and ends the transfer with NACK and STOP. The DS3231 calendar read takes two transactions.

```text
START → 0x68/W → ACK → 0x00 → ACK → STOP
START → 0x68/R → ACK → six bytes with ACK
      → seventh byte with NACK → STOP
```

- **DS3231.** The RTC library writes register pointer `0x00`, ends that transaction, then reads seven calendar bytes in a separate transaction. It decodes the BCD fields into a software time structure. When the user sets the time or the network provides a correction, the library writes back the calendar registers. The RTC's open-drain `INT/SQW` pin is pulled up and routed to **GPIO 6**. The firmware configures it for **1 Hz**, uses each rising edge as a tick, and advances the software time by one second. This lets normal refreshes run from the local time structure between I²C calendar reads. [DS3231 datasheet](https://www.analog.com/media/en/technical-documentation/data-sheets/ds3231.pdf)
- **SHT30.** The installed SHT31-series library uses the default fast read path. It writes the two-byte `0x2416` single-shot command, waits **4 ms**, and requests six bytes containing two measurement words and their CRC bytes. Its fast path decodes the words and skips CRC validation. The main loop samples the sensor after drawing, so temperature or humidity mode displays the last available sample.

The RTC keeps the clock running when the network is unavailable and board power is present. In this revision, the DS3231's `VBAT` pin is tied to ground. The rechargeable cell sustains the RTC through the main 3.3 V supply when the clock is running on battery.

## Firmware states and event handling

At startup, the firmware configures the GPIOs, I²C bus, timers, and interrupts, initializes the display driver with an empty frame, and loads the time from the RTC. It then initializes the sensor and input handlers before attempting online synchronization. Arduino's main loop polls the two button handlers and processes updates requested by the timer and GPIO callbacks.

- **Display modes.** A short press of the display button cycles through time, date, temperature, and humidity. During ordinary operation the 1 Hz RTC interrupt advances time and marks the display for refresh. The main loop formats and sends the frame.
- **Manual settings.** A short press of the rotary encoder enters settings. Rotation changes the current field. Each press accepts the field and advances through hours, minutes, seconds, year, month, day, and UTC offset. A separate **20 Hz timer** lets the selected digits track the encoder during editing. On the final press, the firmware writes the new calendar to the RTC and returns to time mode.
- **Brightness.** A **10 Hz timer** samples the front potentiometer with the 12-bit ADC and records the state of the sound-mode switch. The main loop uses the ADC value as the duty setting for **500 Hz PWM** on `BL`. Enabled separator channels follow the tube duty on independent PWM outputs. A long encoder press redirects the potentiometer to the backlight PWM channel on GPIO 5.
- **Sound-activated display.** A **MAX4466** amplifies the microphone signal and a **TLV3201** compares it with a trimmer-set threshold. Its digital output goes to **GPIO 21**. In sound mode, a rising edge reloads a **10-second** countdown. At the next RTC tick, the firmware can restore the previous mode and the saved backlight level. Later ticks count down to a clear frame, dark separators, and a backlight duty of zero. The RTC keeps ticking during the blanked state.

```mermaid
flowchart TB
    accTitle: Display states and user input
    accDescr: The display button cycles four normal screens. The encoder enters manual settings, then commits to the RTC. Sound mode blanks the display after inactivity and restores the previous mode after a microphone event.
    subgraph Active["Display active"]
        View["Time · Date · Temp · RH"]
        Edit["Edit time · date · UTC offset"]
        View -->|"Encoder press"| Edit
        Edit -->|"Save to RTC"| View
    end
    Active -->|"Idle · save current mode"| Sleep["Display blanked"]
    Sleep -->|"Sound and RTC tick · restore mode"| Active
```

## Wi-Fi provisioning and network-time synchronization

The firmware reads saved Wi-Fi settings and the last sync timestamp from ESP32 nonvolatile storage. For a known network, it calls `WiFi.begin()` and polls `WL_CONNECTED`, which Arduino-ESP32 sets when the station obtains an IP address. The Wi-Fi stack handles association and network authentication before that point. The connection loop checks once per second and falls back to provisioning after roughly **15 seconds**. [Arduino-ESP32 Wi-Fi events](https://github.com/espressif/arduino-esp32/blob/2.0.6/libraries/WiFi/src/WiFiGeneric.cpp#L970)

When credentials are missing or the connection attempt times out, the clock starts **SmartConfig**. A phone sends the network settings using ESPTouch, and the ESP32 attempts to join that network. The stack marks provisioning complete when it finishes sending the acknowledgment back to the phone. The clock polls `smartConfigDone()`, writes the network settings to nonvolatile storage, and reboots. If the completion event does not arrive within roughly **60 seconds**, the clock enters offline mode. [SmartConfig acknowledgment handler](https://github.com/espressif/arduino-esp32/blob/2.0.6/libraries/WiFi/src/WiFiGeneric.cpp#L981)

Once connected, the firmware configures three NTP servers and obtains local calendar time with the selected fixed UTC offset, initially **UTC+8**. The NTP exchange uses a client request and server time response over UDP. The application then writes the corrected calendar to the DS3231 over I²C and saves the synchronization timestamp. The main loop checks the **one-day resync interval** in online mode. A long press of the display button toggles the flag that gates that check. [NTP protocol reference](https://www.rfc-editor.org/rfc/rfc5905)

V1.0's periodic sync assumes a working Wi-Fi connection and does not check the success return from `getLocalTime()` before using the calendar structure. The provisioning timeout covers initial setup. The DS3231 supplies the local clock between successful corrections.

## Assembled enclosure

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/nixie-tube-clock/img/assembled-clock.webp' | relative_url }}" width="1440" height="810" alt="SolidWorks rendering of the assembled Nixie clock with three pairs of tubes and two rotary controls in a rounded enclosure.">
  <figcaption class="text-muted small mt-2">SolidWorks assembly showing the finished enclosure design, with three pairs of numerals, the separators, and both settings controls visible through the front panel.</figcaption>
</figure>
