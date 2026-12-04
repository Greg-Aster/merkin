import { getCollection } from 'astro:content'
import type { APIRoute } from 'astro'
import { getReading } from '../lib/reading'

export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://ainek.io')
  const abs = (path: string) => new URL(path, origin).href

  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.published.getTime() - a.data.published.getTime(),
  )

  const references = posts.filter((p) => getReading(p).kind === 'reference')
  const journals = posts.filter((p) => getReading(p).kind === 'journal')
  const others = posts.filter(
    (p) => !['reference', 'journal'].includes(getReading(p).kind),
  )

  const formatEntry = (p: (typeof posts)[number]) => {
    const cleanDesc = (p.data.description || '').replace(/\s+/g, ' ').trim()
    return `- [${p.data.title}](${abs(`/posts/${p.slug}/`)})${cleanDesc ? `: ${cleanDesc}` : ''}`
  }

  const refByTopic = (topics: string[]) =>
    references.filter((p) => topics.includes(getReading(p).topic))

  const lines: string[] = [
    '# Ainekio',
    '',
    '> Ainekio is a family of source-available 3D-printed quadruped robot companions—8-servo V1, active 650 g 12-servo V2 "Kanzagroth" (~$85 BOM), and heavy-duty ~3 kg V3 "Killdozer" with an onboard Radxa Dragon Q6A SBC—paired with a browser MuJoCo WASM simulator (https://simulator.ainek.io) and Ainekio OS (https://github.com/Greg-Aster/ainekio-os), a local-first personal AI operating system.',
    '',
    'Key technical facts and licensing:',
    '- **Active physical bodies**: 8-servo V1 (`ESP32-S3` floor build + `Frame8` `ESP32-P4` clock-spring upgrade), `650 g` 12-servo V2 "Kanzagroth" (`ESP32-P4`, Study A four-bar legs, 4th-wire servo feedback, `8–10 s` per-joint `I²t` thermal fuse, `1.9"` 59-expression LCD, `OV5647` CSI camera, `microWakeWord` + WebRTC VAD), and V3 "Killdozer" (`DS3225 PRO` HV, self-leveling crawler ankles, `2.8"` Cyclops TFT, onboard Linux SBC).',
    '- **Three-system neural motion**: System 1 on-chip `50 Hz` `MicroDuck` neural walking (`ESP32-P4` L2 cache), System 2 host `50 Hz` `NeuralPose` closed-loop Freestyle postures, and System 3 `50 Hz` `NeuralPosePresence` speech nods and motor-silent listening.',
    '- **Ainekio OS cognitive stack**: 23 live-editable cognitive workflows, two-speed local `llama.cpp` routing (`Qwen3.5-0.8B` specialists + `Qwen3.5-9B` with dynamic Persona LoRA in `6.56 GiB` VRAM), SQLite durable execution, `RT-DETRv2 + OWLv2 + MoGe-2` 3D vision, and an 8-stage `02:00` sleep and dream consolidation cycle.',
    '- **Licensing**: Hardware, CAD, and docs under `CC BY-NC-SA 4.0`; firmware, policies, and Ainekio OS under `PolyForm-Noncommercial-1.0.0` (free for personal, hobbyist, and academic builds); shared 3D ECS engine `@ainekio/engine` under `MIT`.',
    '',
    '## Live Applications & Source Repositories',
    '',
    `- [Ainekio Project Homepage & 1:1 3D CAD Studio](${abs('/')}): Interactive millimeter-scale Three.js CAD studio (V1, V2 "Kanzagroth", and V3 "Killdozer" with 54 MuJoCo Neural Gait & Neural Pose clips) and system directory.`,
    '- [Ainekio 3D Web Robot Simulator (simulator.ainek.io)](https://simulator.ainek.io/): Zero-install browser 500 Hz MuJoCo WASM + compiled ESP32-P4 firmware digital twin for V1, V2 "Kanzagroth", and V3 "Killdozer" across 9 interactive 3D worlds with PS4/Xbox gamepad support and moderated PeerJS multiplayer.',
    '- [Ainekio YouTube Channel (@Ainekio)](https://www.youtube.com/@Ainekio): Floor walking trials, neural gait demos, simulator runs, and hardware build videos.',
    '- [Greg-Aster/Ainekio-bot (GitHub)](https://github.com/Greg-Aster/Ainekio-bot): Quadruped CAD/STLs, unified ESP32-P4 & ESP32-S3 firmware, MuJoCo/MJX RL pipelines, Body Control gateway, and browser simulator.',
    '- [Greg-Aster/ainekio-os (GitHub)](https://github.com/Greg-Aster/ainekio-os): Local-first AI companion operating system—durable cognitive workflows, episodic vector memory, Whisper/Kokoro voice I/O, LoRA training, and embodied bridge.',
    '- [Greg-Aster/ainekio-engine (GitHub, MIT)](https://github.com/Greg-Aster/ainekio-engine): Framework-neutral TypeScript 3D simulation & game ECS engine with Three.js, Rapier3D, and PeerJS multiplayer adapters.',
    `- [Photos, Floor Walking Videos & Wiring Gallery](${abs('/gallery/')}): Hardware photos, carpet walking videos, 59-expression LCD/OLED sheets, and pinout schematics.`,
    `- [Build Journal & Workbench Status](${abs('/updates/')}): Chronological engineering milestones and current workbench status.`,
    `- [Full Article Archive](${abs('/archive/')}): Searchable library of all ${posts.length} technical guides and build reports.`,
    `- [About & Licensing](${abs('/about/')}): Project provenance, hardware/software licensing, and contact details.`,
    '',
    '## Overview & Architecture Reference Guides',
    '',
    ...refByTopic(['overview', 'metahuman']).map(formatEntry),
    '',
    '## Hardware, Mechanics, Firmware & Safety Reference Guides',
    '',
    ...refByTopic(['body', 'v1', 'legs', 'control', 'perception']).map(formatEntry),
    '',
    '## Chronological Build Journal Milestones',
    '',
    ...journals.map(formatEntry),
  ]

  if (others.length > 0) {
    lines.push('', '## Historical & Early Design Records', '', ...others.map(formatEntry))
  }

  lines.push('')

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
