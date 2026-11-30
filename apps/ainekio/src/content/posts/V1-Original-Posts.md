---
title: "July 2026 Early Planning Notes: Pre-Hardware Google Docs"
published: 2026-10-12
updated: 2026-11-23
description: "Preserved July 2026 pre-hardware Google Docs planning drafts for Ainekio V1, what changed on the real bench, and links to the active V1, V2 Kanzagroth, and V3 Killdozer references."
image: "/posts/ainekio-v1/v1-cad-three-quarter.webp"
avatarImage: "/assets/avatar/avatar.webp"
authorName: "Ainekio"
showImageOnPost: true
showToc: true
tags: [Ainekio, V1, Build History]
category: "Build History"
draft: false
archive: true
lang: "en"
contentFormat: "report"
reading:
  topic: v1
  generation: v1
  kind: reference
  next: ainekio-v1
  related: ["ainekio-v1", "body-design-and-hardware", "controller-firmware", "v1-v2-comparison"]
---

> **Note — Ainekio V1 is active, not archived:** Only the July 2026 pre-hardware Google Docs drafts below are historical notes. For the active eight-servo V1 robot, start with the **[Ainekio V1 Systems Guide](/posts/ainekio-v1/)**, **[V1 Body & Hardware](/posts/body-design-and-hardware/)**, and **[V1 Controller Firmware](/posts/controller-firmware/)**.

## Preserved July 2026 pre-hardware notes

The pages indexed below are the **unedited July 2026 Google Docs working notes** written before parts arrived while Ainekio V1 was first being conceived, simulated, ordered, and wired around a Freenove `ESP32-S3-WROOM CAM` and an eight-servo quadruped frame. For the active physical robots, see **[Ainekio V1](/posts/ainekio-v1/)**, **[Ainekio V2 "Kanzagroth"](/posts/ainekio-v2/)**, **[V1 vs. V2 Comparison](/posts/v1-v2-comparison/)**, and **[Ainekio V3 "Killdozer"](/posts/ainekio-v3-preview/)**.

Copied verbatim from Google Docs on October 12, 2026 with original source links preserved. Publication dates reflect the original July 2026 posts.

## July 2026 archive index

| Original publication | Article | Contents |
| --- | --- | --- |
| July 4, 2026 | [Robot Familiar Introduction](/posts/archive/project-overview/) | The original idea, the MetaHuman (now Ainekio OS) mind, the body, and initial project ambitions. |
| July 6, 2026 | [First Steps: Virtual Environment](/posts/archive/first-steps-work-in-progress/#original-document-text) | The early Megameal conversation bridge, what was attempted, and its reported results. |
| July 6, 2026 | [Motion Systems](/posts/archive/motion-systems/#original-document-text) | The semantic command path, retired browser simulator experiment, motion module, and eight-servo direction. |
| July 7, 2026 | [Broad Strokes](/posts/archive/broad-strokes/) | The July 10 status snapshot and original project reading map. |
| July 7, 2026 | [Design Discussion](/posts/discussion/) | Hardware alternatives, controller choices, communications, power, fitment, and provisional Generation 2 ideas. |
| July 10, 2026 | [Parts Overview](/posts/robot-familiar-parts-overview/) | Early parts list, dual-buck power diagram, signal map, wiring targets, and assembly considerations. |
| July 15, 2026 | [Firmware](/posts/firmware/) | Initial `ESP32-S3` control, motion, safety, startup, media, and cross-build record. |
| July 15, 2026 | [Software and MetaHuman OS](/posts/software/) | Cognition, memory, model routing, the robot bridge, validation results, and development plans. |

## What changed between these July drafts and the finished V1 robot

Because these July documents were written before physical bring-up completed in August–September 2026, several provisional assumptions changed on the real bench:

- **Custom CAD, firmware & assets:** Although early July notes referenced an external browser simulator and BOM while scoping ideas, that experiment was retired. The completed Ainekio V1 used 100% custom Blender CAD meshes, custom C11 ESP-IDF firmware, and custom motion/OLED assets.
- **Battery pack (`2600 mAh` → `1000 mAh` `2S`):** The `2600 mAh` `18650` pack in the early shopping list proved too bulky for the V1 cavity. The built robot used a **Sea Jump `2S` `7.4 V` `1000 mAh` (`2× 14500`) Li-ion pack** with dual `MINI560 PRO` `5 V / 5 A` bucks and telemetry-only ADC alerts (`7.2 V / 7.0 V / 6.8 V`, retiring the deep-sleep cutoff draft).
- **Octal PSRAM GPIO remap (`GPIO33/34` → `GPIO47/48`):** `GPIO33–37` are occupied internally by `8 MiB` octal PSRAM on the `N16R8` module, so knee servos `R4/R3` moved to `GPIO47/48`.
- **Delivered camera & expanded asset set:** Delivered boards carried an **`OV3660`** sensor (`1024 × 768`, manual `1/60 s` exposure) rather than `OV2640`. LittleFS expanded to **38 `.amot` motions** and **59 `SSD1306` OLED expressions (`303` frames)**, and browser simulation later returned as live `500 Hz` MuJoCo WASM at **[`simulator.ainek.io`](https://simulator.ainek.io/)**.

<div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
  <figure>
    <img src="/gallery/20260827_092217-960.webp" alt="Close-up workbench photograph of the physical August 2026 Ainekio V1 printed frame, MG90S leg bracket, and red front camera/OLED housing." width="960" height="720" loading="lazy" />
    <figcaption>August 27, 2026 physical V1 build close-up: custom printed chassis, <code>R2V10</code> servo bracket, and front <code>SSD1306</code> / <code>OV3660</code> housing realized from the July planning notes.</figcaption>
  </figure>
  <figure>
    <img src="/gallery/20260827_093156-960.webp" alt="Rear-quarter floor photograph of the physical August 2026 eight-servo Ainekio V1 prototype showing its dual-buck wiring and 2S battery cavity." width="911" height="1214" loading="lazy" />
    <figcaption>Rear-quarter view of the completed August 2026 eight-servo floor prototype.</figcaption>
  </figure>
</div>

### Authoritative V1 engineering references

- **[Ainekio V1 Systems Guide](/posts/ainekio-v1/)** — Complete mechanical, CAD, power, firmware, perception, and `protocol-v1` walkthrough.
- **[V1 Eight-Servo Body & Hardware Reference](/posts/body-design-and-hardware/)** — Final V1 bill of materials, `Frame8` CAD packaging, and dual-buck power isolation.
- **[V1 ESP32-S3 Controller Firmware Reference](/posts/controller-firmware/)** — Final `ESP32-S3` GPIO map, `MCPWM` servo drive, I2S audio, and dual-OTA rollback.
- **[ESP32-S3 Build & Firmware Reference — local copy](/posts/v1-originals/esp32-s3-build-reference.md)** ([Original Google Doc](https://docs.google.com/document/d/1JZMMG3J96v6cnw2YupPp9OF9fiw0H4j0tS8t8fsplJk/edit)) · **[System Specification v1.0 — local plain-text copy](/posts/v1-originals/system-specification-v1.txt)** ([Original Google Doc](https://docs.google.com/document/d/1TqrlbjaKIxkAuf-49KdEVl6QT0yXZnAPgf1siMnWOcg/edit)).

[Project overview & status](/posts/project-overview/) · [Restoration sources and checksums](/posts/v1-originals/sources.json)
