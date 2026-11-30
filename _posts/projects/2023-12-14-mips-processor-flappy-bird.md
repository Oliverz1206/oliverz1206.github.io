---
title: "From a MIPS Processor to Flappy Bird on FPGA"
date: 2023-12-14 04:05:20 +0800
slug: mips-flappy-bird
categories: [Projects]
tags: [FPGA, MIPS, Verilog]
description: From a gate-level carry-lookahead ALU to a 32-bit MIPS-style processor and a Flappy Bird-style game with memory-mapped I/O and VGA graphics on the DE2-115 FPGA.
image:
  path: /assets/projects/mips-processor-flappy-bird/img/fpga-gameplay-cover.webp
  alt: A perspective-corrected view of our FPGA demo showing the bird flying between green pipes with the score above.
mermaid: true
pin: true
---

## Abstract

For Duke University's ECE 550D, we built a **32-bit MIPS-style processor** in Verilog and used it to run a Flappy Bird-style game on the Altera DE2-115 FPGA board. The project started with a gate-level ALU and grew into a system that reads a PS/2 keyboard, runs the game rules in assembly, and drives a **640 × 480 VGA display**. A fixed address map connects the program to the hardware. The CPU can update the score with one store instruction, and the VGA circuit turns that number into transparent digit sprites drawn over the moving pipes.

## Hardware demo

<figure class="my-4 mx-auto" style="max-width: 360px;">
  <video controls playsinline preload="none" width="720" height="1280" style="display: block; width: 100%; height: auto;" aria-label="Flappy Bird gameplay on the Cyclone IV FPGA" poster="{{ '/assets/projects/mips-processor-flappy-bird/img/fpga-gameplay-poster.webp' | relative_url }}">
    <source src="{{ '/assets/projects/mips-processor-flappy-bird/video/flappy-bird-fpga-demo.mp4' | relative_url }}" type="video/mp4">
    <a href="{{ '/assets/projects/mips-processor-flappy-bird/video/flappy-bird-fpga-demo.mp4' | relative_url }}">Download the gameplay video</a>
  </video>
  <figcaption class="text-muted text-center small mt-2">A run on the FPGA, from restart to game over. The board is visible below the VGA monitor.</figcaption>
</figure>

## Building the processor

We started with a **32-bit carry-lookahead adder** built from four eight-bit blocks. Each block reports whether it generates a carry and whether it propagates an incoming carry. The second level combines those signals to calculate the carries between blocks. In `cla_32.v`, `c16` is the carry into the third byte.

```verilog
or c1(c08, g[0], p1c);
or c2(c16, g[1], p1g[0], p2c);
or c3(c24, g[2], p1g[1], p2g[0], p3c);
```

Subtraction uses the same adder structure with the second operand inverted and the carry-in set to one. The subtractor also supplies the inequality and signed less-than flags used by branches. We added bitwise AND and OR and a barrel shifter with 1-, 2-, 4-, 8-, and 16-bit levels. A one-hot opcode decoder selects the result of the requested operation.

The ALU then needed a way to read operands and save results. We built a **32 × 32-bit register file** with two independent read ports and one clocked write port. Each five-bit address is decoded to a one-hot register select. Register `$0` always receives zero, which later lets the game use `lw` and `sw` with fixed peripheral addresses directly in the instruction's immediate field.

We connected these blocks to a program counter, instruction decoder, and separate instruction and data memories. This brought up register arithmetic, `addi`, `lw`, and `sw`. A load such as `lw $7, 4($2)` shows how the five functional stages fit together.

| Stage | What happens in the load |
| --- | --- |
| **IF — Instruction fetch** | The program counter addresses instruction memory, which returns the 32-bit instruction word. |
| **ID — Decode and register read** | The decoder recognizes `lw`, selects `$2` as the base register and `$7` as the destination, and sign-extends the immediate. |
| **EX — Execute** | The ALU adds the contents of `$2` and `4` to form a word address. |
| **MEM — Memory access** | Data memory reads the word at the computed address. |
| **WB — Write-back** | The write-back multiplexer selects the memory word and the register file captures it in `$7`. |

The RTL executes **one instruction at a time**, with the PC and register file on a divide-by-four clock. Instruction memory uses the inverted board clock, and data memory uses the board clock. Our timing sketch shows how these edges give the instruction fetch, ALU, and data memory time to settle before register write-back.

<figure class="my-4 text-center">
  <img src="{{ '/assets/projects/mips-processor-flappy-bird/img/checkpoint-5-clock-timing.png' | relative_url }}" width="500" height="349" style="max-width: 100%; height: auto;" alt="Our original timing sketch aligns the board clock, divided processor and register-file clocks, and instruction and data memory clocks from PC update through write-back.">
  <figcaption class="text-muted text-center small mt-2">Our processor timing sketch traces one instruction across four board-clock periods.</figcaption>
</figure>

To run loops, subroutines, and event handlers, we extended the same datapath with conditional branches and jumps. In `processor.v`, the next-PC multiplexer selects a register target for `jr`, an encoded target for direct jumps, or `pc_p1n` (`PC + 1 + offset`) for taken relative branches. `jal` saves the return address to `$31`. The course ISA's `bex` branches when status register `$30` is nonzero, a property the game uses to dispatch keyboard and frame events.

```verilog
assign next_pc = Jr ? data_readRegB
               : ((Bex & isNE) | J | Jal) ? ExN27
               : ((Blt & isNE & (~isLT)) | (Bne & isNE)) ? pc_p1n
               : pc_p1;
```

Before integrating the game, we used assembly loops to exercise loads, stores, and subroutine calls. `Test.s` also generated signed overflow, branched on the resulting status, and cleared it with `setx`. We compared the PC and register traces from RTL and timing simulation to check the sequence of instruction results.

## Bringing the game onto the FPGA

We wrote the game rules in `game.s` and assembled them into `imem.mif`, which initializes the CPU's instruction ROM. The background, sprites, digits, and palette have their own ROM initialization files. Quartus built the integrated `skeleton.v` top level with the DE2-115 pin assignments. The archived JTAG configuration loads `skeleton.sof` onto the Cyclone IV E. The board starts executing at PC zero on reset, with a PS/2 keyboard for input and a VGA monitor for output.

The CPU controls game state, bird motion, collision detection, and scoring. Verilog blocks decode keyboard scan codes, advance the pipes, and draw pixels on a 25 MHz clock derived from the board's 50 MHz oscillator. A peripheral port connects their state to the CPU's existing load and store path.

```mermaid
flowchart LR
    accTitle: Hardware and software paths on the DE2-115
    accDescr: The MIPS core fetches game instructions from ROM and exchanges game state with peripherals through fixed addresses. The VGA renderer reads sprite ROMs, drives the monitor, and sends frame events back through the address decoder.
    imem["Game instruction ROM"] --> cpu["MIPS-style core"]
    cpu <-->|"Loads and stores"| mmio["Memory-mapped I/O"]
    ps2["PS/2 keyboard"] --> mmio
    mmio -->|"Position, score, state"| vga["VGA renderer"]
    vga -->|"Frame and pipe events"| mmio
    rom["Image ROMs and palette"] --> vga
    vga --> display["640 × 480 display"]
```

### Connecting assembly to the keyboard and display

The module we called `virtual_mem.v` implements **memory-mapped I/O**. The game uses ordinary `lw` and `sw` instructions to access fixed locations in the processor's address space. In `processor.v`, the load-data multiplexer selects the peripheral return path for ALU results at or above `5000`. The peripheral module decodes individual addresses and connects each one to a register, an event flag, or data from another hardware block. This is how the memory stage of the original core became the interface to the rest of the game.

| Address (decimal) | What the program accesses |
| --- | --- |
| `5000` | Game state, including title, active play, and game over |
| `5001` | Bird height on write and the converted screen Y coordinate on read |
| `5002` | Score shared with the display hardware |
| `5003`, `5004` | X and Y coordinates of the nearest pipe |
| `6000`, `6001`, `6002` | Pending pipe, keyboard, and VGA frame events, respectively |
| `6003` | Buffered keyboard input byte |

The following write cases are from `virtual_mem.v`. A write to `5001` converts a height that increases upward into a screen coordinate that increases downward. The score and state updates use the same bus.

```verilog
17'd5000:
    game_status <= data[1:0];
17'd5001:
    bird_y <= 11'd480 - data[10:0];
17'd5002:
    score <= data[7:0];
```

Event flags bridge the timing difference between input hardware and the assembly loop. The PS/2 interface translates the keyboard's scan codes to byte values the assembly understands, such as `0x57` for W and `0x20` for Space. A key event sets `6001` and captures the byte returned at `6003`. The VGA controller detects an edge on vertical sync and emits a short pulse that sets `6002`. Each flag stays set until software acknowledges it, so the CPU can see the event on a later poll. If a new event coincides with the acknowledgement, the Verilog gives the new event priority.

The submitted CPU uses the same store-enable signal for the peripheral port and data RAM. A peripheral store therefore also writes the RAM entry selected by the low eight address bits. The game keeps its working variables in registers. A system that also used RAM for working data would need separate write enables to keep those stores isolated.

### Updating the game on frame events

The assembly uses the familiar `lw` and `bex` pair as a software event dispatcher. For example, `lw $30, 6002($0)` loads the frame flag into the status register, and `bex 47` jumps to the frame handler when the flag is set. The handler acknowledges the event with `sw $0, 6002($0)`. The program writes its state to `5000`, which also tells VGA when to show the title screen, live gameplay, or game-over screen. **W** or **Space** starts a round from the title screen and flaps during play. **Enter** resets the round after game over.

A flap sets the upward velocity to 18. The assembly increments a frame counter and updates the physics every third frame event while playing, tying movement to the VGA refresh. In this excerpt from `game.s`, `$2` is velocity, `$3` is height, and `$28` is the frame counter.

```asm
addi $28, $0, 0
addi $2, $2, -3
add $3, $3, $2
sw $3, 5001($0)
blt $3, $0, 12

lw $6, 5003($0)
lw $7, 5004($0)
```

Each physics step subtracts 3 from the velocity, applies it to the height, and publishes the new height through `5001`. This gives the bird an upward arc followed by a fall using integer arithmetic. The branch detects a fall below the play area. The loads that follow fetch the closest pipe's coordinates. Once the pipe overlaps the bird horizontally, the assembly compares the bird's top and bottom with the gap boundaries.

The pipe generator tracks up to three pipe pairs and supplies their coordinates to the VGA circuit. It also exposes the leading pair to the CPU so collision detection uses the position of the obstacle on screen.

## Drawing the game on the VGA canvas

### Fitting the images into on-chip memory

The FPGA has 3,981,312 bits of on-chip memory for the whole design. The 640 × 480 background alone would take **7,372,800 bits** as 24-bit RGB. The source graphics reuse a small set of colors, so we encoded the background, bird, pipes, title, game-over graphic, and digits as **8-bit palette indices**. All six images share one RGB lookup table.

<div class="d-flex flex-wrap justify-content-center gap-3 my-4">
  <figure class="mb-0 text-center">
    <div class="d-flex align-items-center justify-content-center rounded border bg-white" style="width: 104px; height: 76px;">
      <img src="{{ '/assets/projects/mips-processor-flappy-bird/img/bird-sprite.png' | relative_url }}" width="80" height="60" style="image-rendering: pixelated;" alt="Original pixel-art sprite of the yellow bird with a red beak.">
    </div>
    <figcaption class="mt-2 small">Bird sprite <span class="d-block text-muted">40 × 30 px</span></figcaption>
  </figure>
  <figure class="mb-0 text-center">
    <div class="d-flex align-items-center justify-content-center rounded border bg-white" style="width: 208px; height: 76px;">
      <span class="d-inline-flex" style="transform: rotate(-90deg);">
        <img src="{{ '/assets/projects/mips-processor-flappy-bird/img/pipe-pair.png' | relative_url }}" width="16" height="192" alt="Pipe-pair image shown sideways, with the upper pipe on the left and the opening between the two halves.">
      </span>
    </div>
    <figcaption class="mt-2 small">Pipe pair <span class="d-block text-muted">70 × 840 px source</span></figcaption>
  </figure>
  <figure class="mb-0 text-center">
    <div class="d-flex align-items-center justify-content-center rounded border bg-white" style="width: 224px; height: 76px;">
      <img src="{{ '/assets/projects/mips-processor-flappy-bird/img/score-digits.png' | relative_url }}" width="200" height="25" alt="Original pixel-art score digits from 0 to 9 in a horizontal strip.">
    </div>
    <figcaption class="mt-2 small">Score digits <span class="d-block text-muted">400 × 50 px</span></figcaption>
  </figure>
</div>

The `Transfer_img/main.py` converter opens each PNG with Pillow, converts it to RGB, and scans the pixels in row-major order. It adds each RGB triplet to the shared palette on its first occurrence and reuses the assigned index whenever that color appears again, including in a different image. The pixel's linear address is `y × width + x`.

```python
r, g, b = img.getpixel((x, y))
unique_color = (r, g, b)
if unique_color not in unique_colors:
    unique_colors.append(unique_color)

pixel_index = y * width + x
color_index = unique_colors.index(unique_color)
pixel_color_map[pixel_index] = color_index
```

The converter exports an address-to-index table for each image and an index-to-RGB table in `unique_colors.txt`. The six images use **39 palette entries**, including white at index `0`. Quartus loads the image tables from `.mif` files into 8-bit ROMs and the palette into a **256 × 24-bit ROM**. For example, address `0x00005` in `pipe.mif` stores index `0x14`, and entry `0x14` in `color_index.mif` gives the original RGB value `0x9CE45A`.

The indexed background uses **2,457,600 bits**. Across all six graphics, the declared image ROMs and full palette total **3,448,632 bits**, including padding in the digit ROM. The same source pixels as direct RGB would require **10,317,864 bits**. Using the palette preserves the original color values while putting the graphics within the board's memory budget.

### Turning a screen coordinate into an image address

The canvas is the VGA controller's **640 × 480 active raster**. The timing circuit generates horizontal sync, vertical sync, and blanking. During the visible part of the scan, the address generator advances a linear background address. It derives the current screen coordinate with `x = address % 640` and `y = address / 640`. Each output pixel is composed as the raster reaches it, using the game state and object positions available at that moment.

The background ROM uses the linear address directly. A moving sprite uses coordinates relative to its origin. For the bird, `vga_address_generator.v` checks whether the current pixel lies inside its 40 × 30 rectangle. If so, it selects the bird mask and computes the local offset.

```verilog
if (x >= bird_x && y >= bird_y && x < bird_x + w_bird && y < bird_y + h_bird)
begin
    mask_num <= 3'd1;
    address <= (y - bird_y) * w_bird + (x - bird_x);
end
```

For example, a pixel seven columns over and four rows down in the bird sprite comes from ROM address `4 × 40 + 7 = 167`. A write to `5001` gives the bird a new Y origin. On the VGA scan, the renderer reads the same sprite ROM when it reaches the new location.

### Reusing one image for the upper and lower pipes

We stored the two halves of a pipe pair together in one **70 × 840** image. Rows `0–349` contain the upper pipe, rows `350–489` form a 140-pixel transparent opening, and rows `490–839` contain the lower pipe. The artwork extends beyond the height of the display so the renderer can slide its 480-row window up or down while keeping both halves visible.

`vga_address_generator.v` selects the pair whose 70-pixel horizontal span contains the current scan position. It converts the screen column to `x - ox[i]` and uses `y + oy[i]` as the source row, where `oy[i]` is the offset held for that pair. All three pairs address the same ROM.

```verilog
case (pipe)
    3'b001:
        pipe_address <= (y + oy[0]) * w_pipe + (x - ox[0]);
    3'b010:
        pipe_address <= (y + oy[1]) * w_pipe + (x - ox[1]);
    3'b100:
        pipe_address <= (y + oy[2]) * w_pipe + (x - ox[2]);
endcase
```

| Vertical offset `oy` | ROM rows read during the 480-line scan | Transparent opening on screen |
| ---: | ---: | ---: |
| `100` | `100–579` | `250–389` |
| `260` | `260–739` | `90–229` |

The offset moves both ends of the opening together and keeps the gap 140 pixels high. The CPU reads that same offset for collision detection. Measured upward from the bottom of the screen, the two boundaries are `oy + 130` and `oy - 10`, the values tested in `game.s`. The single pipe ROM takes **470,400 bits**. Reusing it across three visible pairs saves **940,800 bits** compared with reserving a separate copy for each pair.

### Varying gap height and recycling pipe pairs

In `pipe_generator.v`, an eight-bit shift register generates a pseudorandom sequence from `8'b10110101`. On each pipe update, it shifts right and inserts the XOR of bits 3 and 5 at the top. The remainder `random % 9` indexes nine offsets from `100` through `260` in 20-pixel steps. We latch the selected offset when a new pair starts at `x = 640`, so its gap stays at the same height while the pair scrolls left.

```verilog
random <= {random[3] ^ random[5], random[7:1]};
```

The register advances on the pipe update clock even on the title screen, so the frame at which play starts affects the first sampled offset. While playing, the generator moves the pipes four pixels every other VGA frame, introduces pairs about 250 pixels apart, and recycles a slot when its pipe leaves the left edge. The variation comes from choosing a new address offset for each pair.

### Resolving transparent pixels

The converter reserves index `0` for white (`0xFFFFFF`), the color key used around the foreground artwork and in the pipe opening. The renderer treats that index as transparent on an overlay. The same index in the background displays white because the background is the final layer.

The address generator supplies a **mask** identifying the relevant layer or combination of layers at the current coordinate. In `vga_image_mask.v`, a transparent bird pixel falls back to the background. When a score digit overlaps a pipe, the address generator selects mask `6`. The color logic then checks the digit index first, the pipe index second, and the background index last.

```verilog
assign index = (mask == 3'd0) ? background_index :
    (mask == 3'd1) ? (bird_index == 8'd0) ? background_index : bird_index :
    (mask == 3'd2) ? (pipe_index == 8'd0) ? background_index : pipe_index :
    (mask == 3'd3) ? (number_index == 8'd0) ? background_index : number_index :
    (mask == 3'd4) ? (gg_index == 8'd0) ? background_index : gg_index :
    (mask == 3'd5) ? (title_index == 8'd0) ? background_index : title_index :
    (mask == 3'd6) ? (number_index == 8'd0)
        ? ((pipe_index == 8'd0) ? background_index : pipe_index) : number_index :
    background_index;
```

For example, row `10`, column `39` in the `0` glyph is part of its transparent margin and stores index `0`. If a pipe covers that coordinate and its pixel is opaque, the margin takes the pipe color. If the pipe pixel is transparent too, the background shows through. Each pixel takes its color from one layer, so the FPGA can resolve transparency with a comparison and a multiplexer.

### Sending the selected color to the monitor

Once the mask circuit selects an index, `vga_controller.v` uses it to address the **256-entry RGB palette ROM**. The controller splits the 24-bit entry into three eight-bit channels and drives the board's VGA color outputs for that pixel.

```verilog
assign vga_clkn = ~vga_clk;
vga_image_mask mask_ins(.clock(vga_clkn), .oaddress(oaddress),
                        .paddress(paddress), .address(address),
                        .mask(mask), .index(index));
color_index index_inst (.address (index), .clock (vga_clk), .q (rgb_data_raw));
```

The image ROMs and palette ROM use opposite clock phases. The controller latches the RGB result and delays sync and blanking alongside the color path.

## From clearing a pipe to displaying the score

### Updating the score in assembly

The pipe generator raises the event at `6000` when the leading pipe's X position crosses below `90`. In the collision routine, the CPU reaches the scoring path when the pipe's right edge is left of the bird. The assembly checks the pending flag, increments the score in `$4`, publishes it at `5002`, and clears the flag so the same crossing counts only once.

```asm
lw $8, 6000($0)
bne $0, $8, 1
j 15
addi $4, $4, 1
sw $4, 5002($0)
sw $0, 6000($0)
j 15
```

### Turning a number into two VGA sprites

The `5002` store updates an eight-bit register in `virtual_mem.v`. Its output wire goes directly to `vga_address_generator.v`, which splits the value into tens and ones. The two-digit VGA display shows a leading zero for single-digit scores and caps the displayed value at `99`.

```verilog
assign num1 = (score > 8'd99) ? 4'd9 : score / 4'd10;
assign num2 = (score > 8'd99) ? 4'd9 : score % 4'd10;
```

The digit ROM contains ten glyphs side by side in a strip 400 pixels wide. Each digit takes a 40 × 50 rectangle on the canvas. During play, the rectangles start at `(280, 50)` and `(320, 50)`. At game over, both move to `y = 240` below the game-over graphic. The selected digit determines the starting column in the ROM, and the current scan position determines the offset within that digit.

```verilog
address <= (y - num2_pos_y) * w_number + num2 * w_number_single + (x - num2_pos_x);
```

For a score of `12`, the right-hand rectangle selects glyph `2`, starting at column `80` in the strip. Screen pixel `(325, 56)` has a local offset of `(5, 6)`, so its digit ROM address is `6 × 400 + 2 × 40 + 5 = 2485`. Our `number.mif` stores index `0x20` there. That index is opaque, so it wins even if a pipe is behind it. Palette entry `0x20` is `0xF2F2F2`, which gives this pixel the light gray of the digit's stroke.

### Showing the same score on the board

The top level also wires the score register to two seven-segment decoders. These take the high and low four bits directly, so the board displays the count in hexadecimal. A score of 12 appears as `12` on VGA and `0C` on the board. The other board displays expose the keyboard byte and elapsed play time, and the LEDs count keyboard events. These outputs helped make the input and game state observable alongside the VGA image.

## FPGA build and hardware result

The saved Quartus Prime 17.0 Fitter report for the **Cyclone IV E EP4CE115F29C7** lists 6,455 of 114,480 logic elements (6%), 3,486,392 of 3,981,312 memory bits (88%), and one PLL. The full-screen background alone accounts for roughly 70% of the reported memory bits. The archived TimeQuest analysis records negative setup slack for the integrated build. The board demonstration shows a restart, live movement and scoring, and the transition to game over.
