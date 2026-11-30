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
    '> Ainekio is a family of source-available 3D-printed quadruped robot companions (~$85 BOM 8-servo V1, active 650 g 12-servo ESP32-P4 V2 "Kanzagroth" running a 50 Hz 107.8 KB L2-cached neural gait with 4th-wire MG90S feedback, and ~2.97 kg DS3225 PRO HV V3 "Killdozer" with rotating crawler ankles and onboard Radxa Dragon Q6A SBC), paired with a zero-install 500 Hz MuJoCo WASM + compiled ESP32-P4 C firmware browser simulator (https://simulator.ainek.io) and Ainekio OS (https://github.com/Greg-Aster/ainekio-os), a local-first personal AI operating system running 23 durable cognitive workflows with 99.7% llama.cpp KV-cache reuse in 6.56 GiB VRAM.',
    '',
    'Key technical facts and licensing:',
    '- **Active physical bodies**: 8-servo V1 (`ESP32-S3` floor build + unified `ESP32-P4` `body_v1.c` with stationary knee servos & 4× rotary clock-springs) and `650 g` 12-servo V2 "Kanzagroth" (`Waveshare ESP32-P4-WIFI6`, Study A `28/16/31/37 mm` inverted-leverage 4-bar legs, `CD74HC4067` 4th-wire servo feedback, `8–10 s` per-joint `I²t` winding thermal fuse, `1.9"` `ST7789` LCD with 59 procedural expressions, `OV5647` CSI camera, `microWakeWord` + WebRTC VAD).',
    '- **Three-system neural motion**: System 1 on-chip `50 Hz` `MicroDuck v20` (`107.8 KB` `int8` in `ESP32-P4` L2 cache), System 2 host `50 Hz` `NeuralPose v8-calibrated` (`939` Freestyle choreography rows, Schmitt-trigger carpet stepping), and System 3 `50 Hz` `NeuralPosePresence` speech nods.',
    '- **Ainekio OS cognitive stack**: `23` visual SvelteFlow cognitive workflows, `15`-node two-speed `environment-mode.json` (`99.69%–99.73%` `llama.cpp` slot KV-cache reuse), co-resident `Qwen3.5-0.8B Q8_0` (`4× :0` F16 LoRAs) + `32K` `Qwen3.5-9B` (+ dynamic Persona LoRA) in `6.56 GiB` VRAM, $O(N)$ content-addressed SQLite `ExecutionStore` durability, `RT-DETRv2 + OWLv2 + MoGe-2` 3D spatial affordances, and an 8-stage `02:00` sleep/dream consolidation cycle.',
    '- **Licensing**: Hardware/CAD/docs under `CC BY-NC-SA 4.0`; robot firmware, policies, and Ainekio OS under `PolyForm-Noncommercial-1.0.0` (free for personal, hobbyist, and academic research builds); shared 3D ECS engine `@ainekio/engine` under `MIT`.',
    '',
    '## Live Applications & Source Repositories',
    '',
    `- [Ainekio Project Homepage & 1:1 3D CAD Studio](${abs('/')}): Interactive millimeter-scale Three.js CAD studio (V1, V2 Kanzagroth, V3 Killdozer + 47 Study A motion clips) and system directory.`,
    '- [Ainekio 3D Web Robot Simulator (simulator.ainek.io)](https://simulator.ainek.io/): Zero-install browser 500 Hz MuJoCo WASM + compiled ESP32-P4 C firmware digital twin for V1, V2, and V3 across 6 worlds with PeerJS WebRTC multiplayer.',
    '- [Greg-Aster/Ainekio-bot (GitHub)](https://github.com/Greg-Aster/Ainekio-bot): Quadruped 3D CAD/STLs, unified ESP32-P4 & ESP32-S3 C firmware, MuJoCo/MJX MicroDuck & NeuralPose RL pipelines, Python Body Control gateway, and browser simulator.',
    '- [Greg-Aster/ainekio-os (GitHub)](https://github.com/Greg-Aster/ainekio-os): Local-first AI companion operating system—23 durable cognitive node workflows, episodic vector memory, Whisper/Kokoro voice I/O, LoRA training, and embodied bridge.',
    '- [Greg-Aster/ainekio-engine (GitHub, MIT)](https://github.com/Greg-Aster/ainekio-engine): Framework-neutral TypeScript 3D simulation & game ECS engine with Three.js, Rapier3D, and PeerJS multiplayer adapters.',
    `- [Photos, Floor Walking Videos & Wiring Gallery](${abs('/gallery/')}): 91 hardware photos, carpet walking videos, 59-expression LCD/OLED sheets, and pinout schematics.`,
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
