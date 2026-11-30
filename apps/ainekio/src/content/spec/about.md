---
title: "About Ainekio"
description: "Why Ainekio exists, how the hardware and Ainekio OS repositories fit together, licensing, and contact details."
---

## Why build Ainekio

Small hobby quadrupeds usually fall into two extremes: cheap open-loop kits that wave without knowing where their legs are, or multi-thousand-dollar lab platforms. Meanwhile, most AI desk companions reset their context as soon as a chat ends.

Ainekio aims for the middle ground using affordable off-the-shelf parts and desktop 3D printing:

1. **A physical body that senses its own joints** — inexpensive micro servos modified with position feedback so the robot can verify joint angles, catch leg stalls, and walk with a trained neural gait.
2. **A local-first mind that remembers** — [Ainekio OS](/posts/ainekio-os/) runs on your own machine, keeps episodic memories across days, and treats the robot body as one way of being in the room.

## How the project is organized

- **The Body (`Ainekio-bot`)** — 3D-printable CAD, microcontroller firmware, reinforcement-learning gaits, and the local Body Control gateway.
- **The Mind (`ainekio-os`)** — standalone local AI runtime for voice, long-term memory, and editable cognitive workflows.
- **The Simulator (`@ainekio/engine`)** — browser-based 3D physics simulator at [simulator.ainek.io](https://simulator.ainek.io/) for testing all three robots without hardware.

## Three robot generations

- **[Ainekio V1](/posts/ainekio-v1/)** — Compact 8-servo quadruped with concealed leg wiring and an OLED face, built as an approachable starting point.
- **[Ainekio V2 "Kanzagroth"](/posts/ainekio-v2/)** — Active 650 g 12-servo floor robot walking on carpet with four-bar legs, a chin camera, and an expressive visor display.
- **[Ainekio V3 "Killdozer"](/posts/ainekio-v3-preview/)** — Larger heavy-duty quadruped designed to carry its own Linux computer onboard, currently live in the browser simulator while physical printing is pending.

## Licensing & contact

All mechanical parts are modeled in Blender for standard FDM 3D printers. Code, firmware, and software are released under **PolyForm Noncommercial 1.0.0**; CAD/STL files and model weights are released under **CC BY-NC-SA 4.0**.

Built by **Greg the Mechanic** ([`@Greg-Aster`](https://github.com/Greg-Aster)). For questions or collaboration, email [greg@ainek.io](mailto:greg@ainek.io).
