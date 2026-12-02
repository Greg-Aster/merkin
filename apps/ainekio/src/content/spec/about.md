---
title: "About Ainekio"
description: "Why Ainekio exists, how the three robot generations evolved, fabrication approach, licensing, and contact details."
---

## Why build Ainekio

Small hobby quadrupeds usually fall into two extremes: open-loop desk kits that wave without knowing where their legs are, or multi-thousand-dollar research platforms. Meanwhile, most AI companions reset their context as soon as a chat session ends.

Ainekio bridges that gap with desktop 3D printing and commodity electronics:

1. **A physical body that senses its own joints** — affordable servos modified with fourth-wire position feedback so the microcontroller can verify joint angles, catch stalled legs locally, and run trained neural gaits on carpet.
2. **A local-first mind that remembers** — [Ainekio OS](/posts/ainekio-os/) runs on your own machine, keeps attributed episodic memories across days, and treats the physical robot as one way of being present in a room.

## Three robot generations

- **[Ainekio V1](/posts/ainekio-v1/)** — Compact 8-servo quadruped with vertical-knee clock-spring arms, concealed leg wiring, and an OLED face, built as an approachable entry point.
- **[Ainekio V2 "Kanzagroth"](/posts/ainekio-v2/)** — Primary 650 g 12-servo floor robot walking on carpet with closed-loop four-bar legs, a chin camera, and an expressive color visor display.
- **[Ainekio V3 "Killdozer"](/posts/ainekio-v3-preview/)** — Heavy-duty 12-servo chassis designed to carry an onboard Radxa Q6A Linux computer and self-leveling crawler feet, currently live in the browser simulator while physical printing is queued.

## Desktop fabrication

Every structural shell, linkage, and service bay is modeled in Blender for standard single-extruder FDM printers without exotic hardware. Firmware, simulation environments, and CAD iterate together so any mechanical change on the bench is reflected in the digital twin at [simulator.ainek.io](https://simulator.ainek.io/).
