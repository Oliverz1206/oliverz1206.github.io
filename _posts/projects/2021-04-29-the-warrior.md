---
title: "The Warrior: A Vision-Guided Four-Wheel Robot"
date: 2021-04-29 00:00:00 +0800
categories: [Projects]
tags: [robotics, embedded systems, computer vision]
description: A Raspberry Pi robot that uses the same camera to follow a track, read task signs, and coordinate its four-wheel drive, ultrasonic sensor, and onboard displays.
image:
  path: /assets/projects/the-warrior/img/warrior-on-track.webp
  alt: Our four-wheel robot on the black-tape track, next to a pink shape-counting sign.
mermaid: true
---

The Warrior was our Group 19 project for Applied Electrical and Electronic Engineering at the University of Nottingham Ningbo China. We built a four-wheel robot that followed a taped course, stopped at pink floor markers, read upright signs, and carried out the requested tasks before returning to the track. The same camera had to measure a steering error close to the floor and read signs farther ahead. We used a tilting mount and gave those two jobs separate camera modes. I documented the electronics, control loop, and vision experiments in my individual report and presented our line-following work at the team viva.

## Developing the platform over seven lab sessions

### Motor drive and operator feedback

We began with the chassis and motor drive. Switching the conducting diagonal of an H-bridge reverses the voltage across the motor. PWM gives the controller a way to vary the drive in either direction. With four motors, we could drive both sides together for straight motion or drive them in opposite directions to turn in place. We exercised those primitives with a 360° spin, a one-meter-square route, and a ten-meter straight run. The early control panel gave us ways to observe and interact with the vehicle while testing. We wired a microphone, switches, a rotary input, an LCD, LEDs, and a buzzer. Timed sound and light patterns signaled which motion sequence was running.

### Radio control and heading feedback

In the next stage, we added a battery-powered handheld controller with two joysticks, an Arduino Nano, an LCD, and an nRF24L01+ module on SPI. We also explored the HC-06 as a UART Bluetooth interface. The handheld board let us command the chassis directly while working on autonomous movement. On the vehicle, we used the MPU-6050's orientation output and wheel-encoder counts to work through waypoint-style motion. Our demonstration logic used yaw for turns and encoder counts for straight segments. This gave us a way to specify a route in distances and headings. The later track-following modes measured the line itself, so they could correct the path as the vehicle moved.

<div class="row g-3 my-3 align-items-start">
  <figure class="col-sm-6 mb-0 text-center">
    <img src="{{ '/assets/projects/the-warrior/img/radio-controller-front.webp' | relative_url }}" width="780" height="585" alt="The front of our handheld controller with two joysticks, a backlit LCD, and the wired perfboard.">
    <figcaption class="text-muted small mt-2">The handheld interface put two joysticks and an LCD on one board.</figcaption>
  </figure>
  <figure class="col-sm-6 mb-0 text-center">
    <img src="{{ '/assets/projects/the-warrior/img/radio-controller-back.webp' | relative_url }}" width="780" height="585" alt="The rear of the handheld controller with its two-cell battery holder, power converter, and Arduino Nano.">
    <figcaption class="text-muted small mt-2">The rear carried the battery holder, regulator, and Arduino Nano.</figcaption>
  </figure>
</div>

### Calibrating the first line sensors

Before using a camera, we measured how the output of a TCRT5000 reflectance sensor changed with mounting height over black tape and the white surface. The gap between the two readings reached roughly **4 V around 11–12 mm** in our setup, then fell below **0.5 V near 40 mm**. The viva identified **10–14 mm** as a useful region, and my lab notes describe mounting the sensors at about **13 mm** for the demo. Measuring both surfaces gave us a reason to choose that height.

<div class="row g-3 my-3 align-items-start">
  <figure class="col-sm-6 mb-0 text-center">
    <img src="{{ '/assets/projects/the-warrior/img/reflectance-sensor-readings.webp' | relative_url }}" width="356" height="337" alt="Bench plot of TCRT5000 output voltage over black and white surfaces as sensor distance increases from 0 to 40 millimeters.">
    <figcaption class="text-muted small mt-2">Black and white surface measurements from the team viva.</figcaption>
  </figure>
  <figure class="col-sm-6 mb-0 text-center">
    <img src="{{ '/assets/projects/the-warrior/img/reflectance-sensor-contrast.webp' | relative_url }}" width="375" height="337" alt="The measured voltage difference is nearly four volts around 11 to 12 millimeters and falls to less than half a volt at 40 millimeters.">
    <figcaption class="text-muted small mt-2">The voltage difference guided the sensor mounting height.</figcaption>
  </figure>
</div>

The two-sensor version used fixed left and right corrections. With the eight-element **SF-8CHIDTS** array, we normalized each reading and calculated a weighted position across the sensor bar. That gave the controller a continuous error in millimeters and let it vary the differential motor command with the size of the error. The viva records **Kp = 2.1, Ki = 0.01, and Kd = 1.6** for this setup. Those gains apply to the optical array and its measurement scale. The camera loop later used pixel error and was tuned separately.

## How the system fit together

The Raspberry Pi version kept the four-wheel chassis and moved perception and task decisions onto the Pi. The chassis controller accepted motor commands over a **57,600-baud UART** link. The C++ program sent two copies of the left-side drive setting and two of the right-side setting in each four-motor command. When steering called for a negative command on one side, the serial format encoded reversed direction for those two motors. The Pi could use the same interface to drive, pivot, or halt during a task.

```mermaid
flowchart TD
    accTitle: The Warrior system architecture
    accDescr: The Raspberry Pi processes Pi Camera frames for navigation and task selection, and reads ultrasonic range through a level shifter. It drives the chassis over UART, tilts the camera by PWM, and reports task status on the LCD, LEDs, and speaker.
    Camera["Pi Camera + SG90"] <-->|"Frames and PWM"| Pi["Raspberry Pi"]
    Range["HC-SR04"] <-->|"Level shifter"| Pi
    Pi -->|"UART"| Drive["Motor controller"]
    Pi --> UI["LCD, LEDs, speaker"]
```

<figure class="my-4 text-center" style="max-width: 680px; margin-inline: auto;">
  <img src="{{ '/assets/projects/the-warrior/img/camera-and-ultrasonic-mount.webp' | relative_url }}" width="1200" height="900" alt="Front view of our robot with the Pi Camera on a blue tilt servo above the two ultrasonic transducers.">
  <figcaption class="text-muted small mt-2">The front assembly puts the tilting camera above the ultrasonic sensor. The LCD and control electronics sit behind the mount.</figcaption>
</figure>

The nominal **7.4 V battery** fed a DC–DC converter for the Pi's 5 V supply. A MOSFET level shifter with pull-ups bridged the Pi's 3.3 V GPIO and the HC-SR04's 5 V signaling. We checked the 3.3 V to 5 V direction on an oscilloscope before relying on the ranging interface. An SG90 servo pitched the camera down for tape tracking and up for signs. The **16 × 2 LCD** showed the current task and readings such as range or shape counts. GPIO drove the red and blue alarm LEDs, and an LM386 amplifier drove the speaker for the audio task.

## From recorded footage to live steering

### Testing the visual measurement offline

I first worked on a saved **1280 × 720** clip with straight sections, curves, and right angles. The offline pipeline converted each frame to grayscale, thresholded dark tape into a foreground mask, and used a **5 × 5** morphological opening to remove small foreground regions. I compared the midpoint between the first and last tape pixels on a single scan row with the centroid of the largest contour in a narrow strip. The centroid used the spatial moment ratio `m10 / m00` for the horizontal coordinate.

<figure class="my-4 mx-auto text-center" style="max-width: 760px;">
  <video controls playsinline preload="none" width="1280" height="720" style="display: block; width: 100%; height: auto;" aria-label="Offline tape detection on an archived course clip, with the detected center marked in red" poster="{{ '/assets/projects/the-warrior/img/offline-tape-detection-poster.webp' | relative_url }}">
    <source src="{{ '/assets/projects/the-warrior/video/the-warrior-offline-tape-detection.mp4' | relative_url }}" type="video/mp4">
    <a href="{{ '/assets/projects/the-warrior/video/the-warrior-offline-tape-detection.mp4' | relative_url }}">Download the offline tape-detection video</a>
  </video>
  <figcaption class="text-muted small mt-2">A 15-second clip from the OpenCV coursework. The red overlay marks the detected tape center in prerecorded footage.</figcaption>
</figure>

On this clip, the two methods differed by a reported **0.59 px on average**, with a **4 px maximum** and a **0.64 px standard deviation**. These figures measure agreement between methods on a single clip. There was no manually labeled tape center for a pixel-error measurement. We carried a narrow-strip measurement into the onboard version so that a single noisy row would have less influence. The offline width and area thresholds could flag a right-angle segment once it entered the detection region. The car still needed a way to tell which direction to turn when the tape disappeared.

### Keeping the tape in view on the Pi

At **320 × 240**, OpenCV thresholded the frame in HSV and closed small gaps in the mask. A shadow from the chassis contaminated the bottom of the image, so we moved the measurement higher and averaged the horizontal coordinates of the tape pixels across six rows. The scan below is from the revised `main.cpp`. This centroid step checks **1,920 pixels**, 2.5% of the frame. The HSV and morphology stages still process the full image.

```cpp
for (int y = 0; y <= 5; y++)
    for (int x = 0; x < WIDTH; x++) {
        if (frameGrey.at<uchar>(Detect + y, x) == 255) {
            sump += x;
            nump++;
        }
    }

if (nump != 0)
    Motion_control(sump / nump);
```

`Motion_control` treats the horizontal offset from the image center as an error in pixels, with a ±5-pixel deadband. We tried integral feedback and observed oscillation. The camera loop ended up using **PD**, with **Kp = 0.50, Ki = 0, and Kd = 0.85**. The derivative term is the change in error between frames. The correction is added to one side's motor command and subtracted from the other's.

```cpp
pidP = inputError;
pidI += inputError;
pidD = inputError - Last_Error;
output = kp * pidP + ki * pidI + kd * pidD;
Last_Error = inputError;
speedL = speed + output;
speedR = speed - output;
```

At a sharp bend, the tape could disappear from the six-row band. We also watched the frame's side edges, remembered the last edge that saw tape, and used it to choose which way to turn while looking for the line again. Reflections created a second problem. The revised code raises the black mask's maximum HSV Value from **70 to 90** at known reflective sections, using the task-marker count to identify the section. Both fixes depended on the test course. Stray pixels could still set the wrong recovery direction.

## Coordinating a run on the task course

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/the-warrior/img/multi-task-course.webp' | relative_url }}" width="1400" height="684" alt="The Warrior on the taped course with a pink floor marker and the five-centimeter approach sign ahead of it.">
  <figcaption class="text-muted small mt-2">The integrated setup combined black tape, colored floor markers, and signs that selected the next task.</figcaption>
</figure>

The task course paired two visual cues. Tape gave a continuous steering reference. A pink floor marker told the car when to stop and read a nearby sign. The sign then selected a handler with its own feedback path. Range came from the ultrasonic sensor, for example, and traffic-light state came from the raised camera. The program ran one handler at a time and restored the low-resolution camera mode on return. This kept the main steering loop separate from the task-specific sensor checks.

### Stopping, aligning, and reading the sign

A separate pink mask detected the floor markers. When more than **40** pixels on a scan row matched, the car halted and centered itself over the tape with fixed-speed turns. It moved past the floor marker, lifted the camera, and requested **1280 × 720** for sign recognition. This sequence addressed a problem we kept seeing during tests. The car could detect a floor marker while sitting at an angle that clipped the upright sign.

The sign recognizer kept the largest pink contour, looked for four corners, and used a perspective transform to straighten the sign into a **320 × 240** mask. It compared that mask with **12 templates** using a pixelwise XOR. The best score had to reach **65**. The revised code checks for four corners, retries low-scoring frames, and returns to navigation if the retry budget runs out. One remaining failure mode is an entirely empty contour list, which the archived code can index before the four-corner check.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/the-warrior/img/task-sign-recognition.webp' | relative_url }}" width="972" height="732" alt="Four actual camera processing stages for the alarm sign, with the original sign and pink mask above the detected outline and straightened sign.">
  <figcaption class="text-muted small mt-2">Our alarm-sign frames, read left to right, top to bottom. The camera image becomes an HSV mask, a four-corner outline, and a straightened symbol ready for matching.</figcaption>
</figure>

The scoring expression below is from `compareImages`, formatted across three lines. Doubling the penalty means that a score of 65 corresponds to at most **17.5% differing pixels**. It measures agreement between two masks.

```cpp
float matchPercent = 100 -
    (100 / ((float)librarySymbol.cols * (float)librarySymbol.rows) *
     (2 * (float)countNonZero(librarySymbol ^ cameraImage)));
```

### Following colored shortcuts

A shortcut changes the active HSV mask while keeping the same centroid calculation and motor controller. The green and red handlers enter with different drive settings. This made it possible to tune the approach speed without rewriting the steering logic. When the line goes missing, the normal colored branches can fall back to the black tape after enough missed frames. Red was the case that exposed the weakness in this approach. The robot could start tracking before the red tape entered its view. The revised handler adds a timed move to enter the branch and uses a separate reacquisition condition before switching back to black.

The revised dispatch code also forces the red handler at marker counts **4 and 15** after a sign passes the match threshold. This was a course-specific decision. Changing the order of signs would change which task ran at those points. The small score margin for the archived red sign, shown below, makes the distinction between a layout-specific workaround and a better visual measurement important.

### Counting shapes inside a sign

Once the program identified a shape card, the counting stage worked on the inside of the straightened sign. Cropping out the frame kept the surrounding rectangle out of the count. `approxPolyDP` reduced each contour to a set of vertices. Three vertices indicated a triangle, four indicated a rectangular shape, and more than four indicated a circle on these cards. One small triangle repeatedly produced a four-vertex contour. We added a size check for that case. Its area was small relative to the rectangular shapes on the test cards, which let us recover the intended label without changing the contour tolerance for every shape. The LCD reported the three counts during the task.

<figure class="my-4 text-center" style="max-width: 652px; margin-inline: auto;">
  <img src="{{ '/assets/projects/the-warrior/img/shape-contours.webp' | relative_url }}" width="652" height="240" alt="An archived sign mask with two triangles, one rectangle, and two circles, alongside the contour approximation with vertices marked.">
  <figcaption class="text-muted small mt-2">An archived mask and its contour approximation. The example card contains two triangles, one rectangle, and two circles.</figcaption>
</figure>

### Waiting for a green light

With the car stopped, the traffic-light handler requested **960 × 480** and searched the right half of the image for the green signal. It used the green mask to locate the lamp and sampled the corresponding position in a grayscale image. We needed both measurements because the bright core became almost white while the rim stayed green. Checking the center's brightness let us distinguish a lit lamp from some green objects that also entered the mask. Once the reading reached the threshold, the vehicle lowered the camera and returned to track following.

### Using ultrasound for the final approach

The range hardware let the car estimate clearance without relying on how large the sign appeared in the camera. We first tested ranging and a **30 cm** stop on their own. In the integrated task, the Pi sent a **10 µs** trigger, timed the high pulse on `ECHO`, and continued to drive forward until the range reached a threshold. The conversion and stop decision use the same distance variable. The LCD then shows a distance adjusted for the sensor's position on the chassis, and the robot backs away to rejoin the course.

```cpp
dis = pulse * 17100;
if (dis <= 10) {
    serialPrintf(robot, "#ha");
    dis = dis - 3.5;
    lcdPosition(lcd, 0, 1);
    lcdPrintf(lcd, "Distance: %.2f", dis);
    // The handler then backs away and halts again.
}
```

In the archived implementation, both GPIO polling loops wait for an echo edge without a timeout. A missing echo could hold up the handler while the Pi was still in the approach phase. The stop-distance result from the bench and the robustness of the integrated handler are therefore separate questions.

### Football, alarm, and audio

For football, the chassis had to move out toward the ball, then return to the track. We tried to get rotating wheel-encoder counts over UART so that the routine could stop after a distance. We could not establish a reliable changing count on the Pi. The implementation commands one side of the chassis for a fixed interval, pauses, and reverses the maneuver. That brought the football demo into the same task dispatcher, with repeatability still dependent on drive conditions such as battery state and traction.

The alarm and music handlers exercised a different side of integration. The alarm alternated the red and blue LEDs for five cycles. The music handler launched playback from the Pi, with the LM386 board driving a speaker. It produced audible output, but the report records both noise and a lower sound level when the amplifier gain was reduced. We could observe the trade-off at the bench. We did not measure clipping, noise level, or supply ripple well enough to explain it.

## Checking the experimental results

### Hardware and control

- **Logic levels.** The cyan input and yellow output span about **3.3 V and 5 V** on the 1 V/div oscilloscope capture, consistent with the intended level shift. This capture is a low-frequency square-wave check in one direction.
- **Ultrasonic stopping.** The viva records **29.7 cm** for the Session 5 stop, **0.3 cm** from the 30 cm target and within its **±3 cm** tolerance. For the later **5 ± 2 cm** course task, the archived code halts at a sensor reading of **10 cm or less** and subtracts **3.5 cm** for display. At exactly the trigger threshold that gives **6.5 cm** on the display. The final physical clearance depends on the sample at which the threshold is crossed and how far the chassis travels while stopping. The archive has no independent clearance measurement for that course task. The conversion `pulse * 17100` is dimensionally consistent with a round trip at **342 m/s**, with time in seconds and distance in centimeters.
- **Steering and timing.** The reported camera-loop gains match the archived C++. The shortcut logic counts missed detections in frames and has a special case for red. The report's estimate of roughly **0.3 s** assumes a frame rate the archive does not establish. The coursework video's frame rate reflects the saved file and cannot be used to time the loop on the Pi. The report records course demonstrations, with no repeated timing or lateral-error measurements.
- **Shape and lamp thresholds.** The shape-count report describes an area cutoff of **400 px²**, and the revision uses **1,600 px²** after doubling the warped image dimensions. A fourfold area change is the expected geometric scaling for this resize. The saved green-light frame gives a center intensity of **226/255**, six levels above the code's threshold of **220**. It demonstrates the decision on one frame.

<div class="row g-3 my-3 align-items-start">
  <figure class="col-sm-7 mb-0 text-center">
    <img src="{{ '/assets/projects/the-warrior/img/level-shifter-scope.webp' | relative_url }}" width="800" height="480" alt="Oscilloscope capture with a 3.3-volt cyan input and a 5-volt yellow output from the level shifter.">
    <figcaption class="text-muted small mt-2">Level-shifter bench capture, report Figure 12.</figcaption>
  </figure>
  <figure class="col-sm-5 mb-0 text-center">
    <img src="{{ '/assets/projects/the-warrior/img/traffic-light-brightness.webp' | relative_url }}" width="404" height="300" alt="Grayscale crop of the model traffic lamp with the lit center marked in red at an intensity of 226.">
    <figcaption class="text-muted small mt-2">Grayscale reading at the lit lamp center.</figcaption>
  </figure>
</div>

### Replaying the archived sign matches

I recalculated the XOR score for all ten saved, straightened sign masks against the twelve archived templates, using the template threshold from the C++ code. Every saved example selected its intended sign. The lead is the first-place score minus the second-place score, calculated before rounding.

| Saved sign | Top score | Lead (points) |
| --- | ---: | ---: |
| Alarm flash | 87.35 | 39.08 |
| Approach and stop | 79.49 | 36.29 |
| Football | 71.71 | 16.34 |
| Play music | 84.35 | 27.40 |
| Shape card 1 | 88.46 | 4.29 |
| Shape card 2 | 90.00 | 3.27 |
| Green shortcut | 85.16 | 2.77 |
| Red shortcut | 75.36 | 0.96 |
| Yellow shortcut | 76.42 | 2.91 |
| Traffic light | 78.65 | 38.22 |

The red shortcut had the narrowest margin. Its runner-up was the blue shortcut, which shares much of the same printed layout. These saved masks only exercise the matching stage. Camera positioning, contour detection, failed captures, and the subsequent maneuver are outside this calculation. The archive has no count of all recognition attempts, so it cannot establish an end-to-end recognition rate.

## What the integrated prototype exposed

The final reflection records loose peripheral connections and an exposed audio cable that could interfere with a tire. Those are vehicle-level failure modes. A level shifter can change a voltage correctly on the bench while the assembly still loses a connection during a turn. Likewise, a sign can match after perspective correction while the moving chassis stops too far off center to capture it. The strongest evidence in our archive is the component measurements, the recorded vision experiments, and the specific task demonstrations. We did not collect the repeated run logs needed to quantify how often those pieces worked together under changing conditions.

*Based on the Group 19 viva and poster, the coursework vision report and video, Lab Report 3, the session reflections, and the archived C++ sources and camera frames.*
