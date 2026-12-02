---
title: "Ainekio Build Journal"
journalTitle: "Workbench milestones and field notes"
labels:
  status: "Status"
  location: "System"
  section: "Focus"
  mileage: "Highlights"
  nextStop: "Next on the bench"
  updated: "Updated"
maxEntries: 8
current:
  status: "Building a 1 Hz recurrent Salience Governor in Ainekio OS alongside MuJoCo neural motions in the 3D CAD studio and 9 simulator proving grounds."
  location: "Ainekio OS Salience Governor, 3D CAD Studio & simulator.ainek.io"
  updated: 2026-12-02
  mileage: "1 Hz Salience Governor · 44-signal replay harness · V1–V3 neural studio clips · 9 sim worlds"
  section: "Replacing stateless LLM trigger loops with a deterministic admission shell and a 1 Hz recurrent salience model that weighs positive-space events against quiet, novelty, and room tension."
  nextStop: "Train Phase 3 GRU salience weights on replayed and counterfactual sessions, then qualify unattended Full Auto on V2 Kanzagroth."
  note: "After watching Full Auto stack six overlapping inner monologues on a single unchanged remark ('I want to hope'), we audited four generations of autonomy in Ainekio OS and began building a two-layer Salience Governor: hard in-flight deduplication and external-evidence watermarks underneath a 1 Hz 44-signal recurrent salience network."
  areas:
    - label: "Autonomy & Salience Governor"
      status: "Phase 1–2 live · 44-signal 1 Hz replay"
      detail: "Implemented in-flight agent deduplication, external-evidence rumination watermarks, CPU embedding novelty scoring, and an offline SQLite 1 Hz replay harness ahead of GRU ONNX training."
    - label: "Browser Simulator & Controls"
      status: "9 proving grounds · PS4/Xbox gamepad · v0.4 rooms"
      detail: "Expanded simulator.ainek.io to nine worlds with physics challenges and achievements, passive gamepad driving, simultaneous Ainekio OS co-driving, and passcode/kick room moderation."
    - label: "Hardware Legs & 3D Studio"
      status: "V1/V2/V3 MuJoCo neural clips + live faces"
      detail: "Updated all three robots in the homepage 3D CAD studio—including newly rigged V3 Killdozer crawler ankles—to genuine 500 Hz MuJoCo neural gait and posture rollouts."
entries:
  - title: "Salience and the Spark of Life: why four autonomy systems fell short, and moving to a 1 Hz Salience Governor"
    date: 2026-12-02
    location: "Ainekio OS Salience Governor & V2 Kanzagroth"
    mileage: "4-system audit · Positive/negative space · 1 Hz GRU replays"
    summary: "Auditing four autonomy generations in Ainekio OS after a live Full Auto rumination failure, explaining how a 1 Hz Salience Governor models positive space, negative space, overload, and tension, and reporting what the first head-to-head offline replays exposed."
    url: "/posts/2026-12-02-salience-and-the-spark-of-life/"
  - title: "Testing in the Wild: nine-world proving grounds, PS4 controllers, and real-user polish"
    date: 2026-12-01
    location: "simulator.ainek.io, Body Control & Ainekio OS"
    mileage: "9 interactive worlds · PS4/Xbox gamepad · Icon HUD · Feed camera images"
    summary: "Polished simulator.ainek.io from visitor feedback with Follow-first controls, passive PS4/Xbox gamepad support, moderated multiplayer, nine physics proving grounds, and inline camera images in the Ainekio OS feed."
    url: "/posts/2026-12-01-simulator-proving-grounds-gamepad-and-usability-push/"
  - title: "Cutting the Telephone Game: streamlining Ainekio OS autonomy"
    date: 2026-11-28
    location: "Ainekio OS & Body Control"
    mileage: "47 → 23 workflows · KV-cached tool loop · 3D vision affordances"
    summary: "Consolidated Ainekio OS workflows in half, moved autonomous tool calls onto a KV-cached loop, and tightened local model memory usage."
    url: "/posts/2026-11-28-autonomous-node-workflow-refactor-kv-caching-and-specialists/"
  - title: "Don't Skip Leg Day, Bro: stronger legs across V1, V2, and V3"
    date: 2026-11-27
    location: "V1, V2 Kanzagroth & V3 Killdozer hardware"
    mileage: "Stiffer V2 legs · V3 rotating crawler ankle · V1 clock-spring arms"
    summary: "Reinforced V2 Kanzagroth's linkages to prevent rear-leg stalls, tested self-leveling crawler ankles on V3 Killdozer, and finished V1's clock-spring leg routing."
    url: "/posts/2026-11-28-dont-skip-leg-day-bro/"
  - title: "From Berkowitz to Kanzagroth: redesigning Ainekio V2"
    date: 2026-11-25
    location: "V2 Kanzagroth hardware & 3D simulator"
    mileage: "New Study A legs · Crimson Scout shell · Faster neural walking"
    summary: "Rebuilt V2 with higher-leverage four-bar legs and a new multi-plate shell, shipped a faster walking policy, and updated the browser simulator."
    url: "/posts/2026-11-25-berkowitz-to-kanzagroth-v2-redesign-study-a-legs-and-full-autonomy/"
  - title: "Unified ESP32-P4 firmware and multiplayer 3D simulator"
    date: 2026-11-23
    location: "Firmware, simulator.ainek.io & Body Control"
    mileage: "V1/V2/V3 in browser sim · PeerJS multiplayer · Auto-calibration"
    summary: "Unified V1, V2, and V3 under one ESP32-P4 firmware tree, launched multiplayer rooms in the browser simulator, and added automatic servo calibration."
    url: "/posts/2026-11-23-unified-p4-firmware-v1-v3-simulator-multiplayer-and-auto-calibration/"
  - title: "V1 clock-spring arms, fixing phantom jams, V3 Option A-1 legs, and live browser simulator"
    date: 2026-11-20
    location: "V1 & V3 CAD, V2 firmware, and simulator.ainek.io"
    mileage: "Browser simulator alpha · V1 clock-springs · Phantom jam fix · V3 Option A-1"
    summary: "Redesigned V1 around vertical-knee clock-spring arms, traced and eliminated phantom leg stalls on V2, updated V3 Killdozer to compact Option A-1 legs, and launched the browser 3D simulator alpha."
    url: "/posts/2026-11-20-clockspring-arms-phantom-jams-opt-a1-and-megameal-sim/"
  - title: "Modernizing V1 for ESP32-P4, adaptive pose recovery, and interactive 3D studio"
    date: 2026-11-18
    location: "V1 CAD, physical V2 floor tests, V3 Killdozer CAD & 3D studio"
    mileage: "V1 P4 redesign · Adaptive recovery · V3 motion-transfer study · 3D web viewer"
    summary: "Updated V1's CAD for ESP32-P4 and 4th-wire feedback, trained adaptive pose recovery for V2, studied why gaits don't transfer directly to V3 Killdozer, and launched the 3D CAD viewer."
    url: "/posts/2026-11-18-v1-p4-revisit-neuralpose-v5-and-3d-cad/"
  - title: 'Cockpit live stream, three-system neural motion, thermal jam fuse, and V3 "Killdozer" CAD'
    date: 2026-11-16
    location: "Body Control Cockpit, V2 firmware, Ainekio OS & V3 Killdozer"
    mileage: "3-system neural control · Per-joint thermal fuse · V3 Killdozer CAD"
    summary: 'Added a live AI stream overlay and Tap-to-Talk to Cockpit, split motion into three neural controllers, built a per-joint thermal jam fuse, and redesigned V3 "Killdozer" in Blender.'
    url: "/posts/2026-11-16-cockpit-stream-jam-fuse-and-v3-armor/"
  - title: "On-chip ESP32-P4 neural walking, Cockpit HUD, and Ainekio OS"
    date: 2026-11-11
    location: "V2 ESP32-P4 quadruped, Body Control Cockpit, and Ainekio OS"
    mileage: "On-chip neural gait · Updated V2 shell · Cockpit HUD · Ainekio OS"
    summary: "Distilled the walking network to run natively inside the ESP32-P4 without Wi-Fi latency, added the live camera Cockpit HUD, and consolidated the software mind as Ainekio OS."
    url: "/posts/2026-11-11-on-chip-neural-gait-and-ainekio-os/"
  - title: "First real-life neural walking on carpet, RL debugging, and 59 LCD faces"
    date: 2026-11-06
    location: "Physical V2 prototype, simulation training, and companion mind"
    mileage: "Physical carpet walk · Fixed reverse-dragging gait · 59 LCD faces"
    summary: "First physical neural-network walking run on V2 after fixing reverse-dragging failure modes in simulation, paired with onboard camera carpet trials and 59 LCD expressions."
    url: "/posts/2026-11-06-carpet-trials-rl-and-big-brother/"
  - title: "Teaching Ainekio to walk: imitation, turns, and the 650 g shell"
    date: 2026-11-01
    location: "Imitation gait policy, completed V2 shell, and robot bridge"
    mileage: "5-command imitation gait · 12-part V2 shell STLs · Wi-Fi bridge"
    summary: "Comparing demonstration-trained five-command walking between MuJoCo simulation and the live ESP32-P4 controller, finishing the 650 g printed shell exports, and simplifying the host-to-robot bridge."
    url: "/posts/2026-11-01-neural-walking/"
  - title: "Freestyle motion library, rear 2S power carrier, and task continuity"
    date: 2026-10-26
    location: "Closed-loop Freestyle motions, rear power carrier, and autonomous goals"
    mileage: "349-motion library · 2S + 5V/5A carrier · 4th-wire arrival checks"
    summary: "Moving finite gestures and stances from open-loop timers to 4th-wire shaft-arrival checks with automatic stall recovery, printing the two-tier rear 2S power carrier and calibration stand, and keeping multi-step tasks alive across turns."
    url: "/posts/2026-10-26-freestyle-targets-and-training/"
  - title: "Rebuilt face surround, feedback ground repair, and fast body reactions"
    date: 2026-10-21
    location: "Physical V2 assembly, closed-loop Stand test, and reflex loop"
    mileage: "Repaired analog ground · closed-loop Stand · physical contact reflexes"
    summary: "Reassembling V2 with a cleaner red face surround for the 1.9\" LCD, fixing a noisy analog ground wire during floor Stand tests, comparing Walk and Run gaits with camera odometry, and wiring fast conversational reactions to physical bumps."
    url: "/posts/2026-10-21-body-face-and-standing/"
  - title: "Fourth-wire servo feedback, 16-channel multiplexer, and compact task models"
    date: 2026-10-18
    location: "Modified MG90S servos, CD74HC4067 mux, and local routing models"
    mileage: "12 calibrated pot channels · revised mounts · local 2B adapters"
    summary: "Modifying all twelve MG90S servos with fourth-wire potentiometer leads routed through a CD74HC4067 analog multiplexer, characterizing end-of-travel pot non-linearity, and testing small local intent-routing adapters."
    url: "/posts/2026-10-18-servo-feedback-and-chassis/"
  - title: "Single-voice companion persona, distance goals, and IMU leveling tools"
    date: 2026-10-15
    location: "Companion speech pipeline, goal-directed walking, and IMU calibration"
    mileage: "Unified outward voice · measured walk/turn goals · gyro bias tools"
    summary: "Ensuring all spoken replies come from one consistent persona voice, connecting 'walk forward' and 'turn' requests to measured progress, and adding bench calibration tools for IMU level reference and gyro bias."
    url: "/posts/2026-10-15-companion-systems/"
  - title: "Gentle crouch-to-stand startup, IMU self-leveling, and Wi-Fi firmware updates"
    date: 2026-10-14
    location: "ESP32-P4 boot sequence, LSM6DS3 attitude loop, and OTA updates"
    mileage: "Slew-limited startup · pitch/roll leveling · wireless OTA"
    summary: "Replacing abrupt power-on servo snaps with a staged crouch-to-stand rise, adding LSM6DS3 pitch/roll self-leveling, routing tilt and shake events, and setting up wireless firmware updates."
    url: "/posts/2026-10-14-startup-and-leveling/"
  - title: "Printing the exterior shell, live camera object tracking, and specialist routing"
    date: 2026-10-12
    location: "Printed red shell, YOLOE camera tracking, and local model routing"
    mileage: "27 shell STLs · live target tracking · staged Lay Down & Play Dead"
    summary: "Starting full exterior shell prints, smoothing out foot placement for Lay Down and Play Dead, and hooking up live camera object detection and tracking on the desktop gateway."
    url: "/posts/2026-10-12-shell-power-and-motion/"
  - title: "First untethered V2 standing and walking, wide LCD face, and voice split"
    date: 2026-10-08
    location: "Physical 12-servo V2 prototype and onboard LCD renderer"
    mileage: "First untethered V2 walk · procedural LCD faces · quick chat vs tasks"
    summary: "The lightened twelve-servo V2 prototype stands and walks untethered on its MG90S legs for the first time, debuting the procedural wide-screen LCD face and separating quick conversation from longer physical tasks."
    url: "/posts/2026-10-08-standing-walking/"
  - title: "Lighter 2S battery rebuild, compact four-bar linkage, and steering"
    date: 2026-10-06
    location: "V2 weight-loss rebuild, four-bar geometry, and steering controller"
    mileage: "Dropped heavy USB power bank · compact four-bar leg · live steering"
    summary: "After an overweight USB power-bank build failed to stand up, V2 pivoted to lighter 2S cells and a tighter four-bar leg linkage with continuous steering."
    url: "/posts/2026-10-06-compact-linkage/"
  - title: "Radxa Dragon Q6A onboard SBC study and newest-frame camera loop"
    date: 2026-09-30
    location: "Historical onboard-SBC packaging study and Wi-Fi camera pipeline"
    mileage: "Q6A bay study · low-latency frame queue · live stride updates"
    summary: "Exploring an onboard Radxa Dragon Q6A compute bay before the October weight-reduction pivot, alongside a non-blocking camera frame pipeline and mid-stride walk speed updates."
    url: "/posts/q6a-chassis-and-active-loop/"
  - title: "Narrowed 82.5 mm wireless chassis and improved knee leverage"
    date: 2026-09-28
    location: "Blender V2 frame layout and stance height tuning"
    mileage: "82.5 mm body width · relocated front shoulders · better knee angles"
    summary: "Narrowing the wireless chassis in Blender, moving the front shoulders clear of the LCD carrier, and lowering walking stance height to keep the four-bar linkages in their strongest leverage zone."
    url: "/posts/2026-09-28-compact-body/"
  - title: "Reinforced shell mounts, underside battery trials, and six-way Crab gaits"
    date: 2026-09-24
    location: "Shell CAD mounts, gait planner, and first ESP32-P4 flash"
    mileage: "Walk / Run / Crawl / Crab · 23 emotes · first ESP32-P4 deployment"
    summary: "Beefing up shell screw bosses, testing underside battery layouts, building continuous Walk, Run, Crawl, and six-direction Crab planners, and flashing the first V2 application onto the ESP32-P4."
    url: "/posts/2026-09-24-body-and-battery/"
  - title: "Compact direct-rod leg prints, servo horn clearances, and variable stride solver"
    date: 2026-09-21
    location: "3D-printed leg tolerances and four-leg inverse kinematics"
    mileage: "2.1 mm horn pocket fix · narrower bay · independent stride & rate"
    summary: "Fixing tight 3D-printed servo horn pockets on the compact direct-rod leg, narrowing the internal electronics bay, and decoupling stride length from step frequency in the gait solver."
    url: "/posts/2026-09-21-compact-leg-design/"
  - title: "First printed 3-DOF leg prototypes and V1-vs-V2 kinematics baseline"
    date: 2026-09-15
    location: "Bench-printed single leg and four-bar math"
    mileage: "First physical 3-DOF leg · 0.30 mm print clearances · FK/IK baseline"
    summary: "Printing and flexing the first physical three-servo leg module across folded and extended poses, dialing in print clearances, and writing down the forward/inverse kinematics for the coupled four-bar knee."
    url: "/posts/2026-09-15-leg-prototypes/"
  - title: "Laying out the four-leg V2 body and electronics bay in Blender"
    date: 2026-09-10
    location: "Blender full-body CAD packaging"
    mileage: "Four 3-DOF legs · ESP32-P4 & PCA9685 fitment · removable face bay"
    summary: "Fourteen Blender packaging iterations fitting four 3-DOF leg modules around the ESP32-P4, PCA9685 servo driver, rounded hip housings, and a removable front camera/LCD carrier."
    url: "/posts/2026-09-10-v2-body-design/"
  - title: "Three ways to drive a robot knee with short linkage rods"
    date: 2026-09-09
    location: "Blender four-bar mechanism study"
    mileage: "Direct rod · relay yoke · offset cascade"
    summary: "Comparing three fixed-servo short-rod knee linkages in Blender for mechanical advantage and shell collisions before committing to V2's direct four-bar geometry."
    url: "/posts/2026-09-09-leg-mechanism-study/"
  - title: "Early September V1 wrap-up: durable workflows and the case for a 12-servo V2"
    date: 2026-09-09
    location: "V1 wrap-up and V2 design brief"
    mileage: "SQLite workflow checkpoints · V1 lessons learned · 12-servo plan"
    summary: "Wrapping up early V1 command-recovery checkpoints and writing out why the eight-servo prototype needed to become a twelve-servo ESP32-P4 quadruped."
    url: "/posts/archive/2026-09-09-project-status/"
---

## About the build journal

These dated entries record workbench milestones across Ainekio V1, V2 "Kanzagroth", V3 "Killdozer", and Ainekio OS as they happened.

For current evergreen documentation, browse the [Reference Library](/archive/). Early July 2026 planning notes remain archived in [July 2026 Early Planning Notes](/posts/v1-original-posts/).
