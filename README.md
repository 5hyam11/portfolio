# Shyam Narayan Sundararajan — Portfolio

Personal portfolio for Shyam Narayan Sundararajan, Robotics Engineering student at UC Santa Cruz and former Software Integration Intern at NVIDIA.

🔗 **Live site:** [5hyam11.github.io/portfolio](https://5hyam11.github.io/portfolio)

---

## Design

An editorial, paper-and-ink layout with a signal-orange accent and a "night shift" dark mode.

- **Liquid-ink hero.** Drifting colour with the name in it, rippling under your cursor.
- **Record wall.** Each project is a record in a filterable wall. Click one for a summary, then open its full page (`project.html?p=slug`) with a complete illustration and a hardware diagram where the project has one.
- **Spec sheet** for skills, a timeline for experience, and an inverted contact block.
- Respects `prefers-reduced-motion` and `prefers-color-scheme`, and remembers the theme you pick.

## Projects Featured

| Project | Repo |
|---|---|
| ShopShadow: autonomous shopping cart (CruzHacks winner) | — |
| ACT-Tac-Toe: VLA robotic manipulation | — |
| Gyro: autonomous competition robot (winner) | [Gyro_Robot](https://github.com/5hyam11/Gyro_Robot) |
| QUBO Path Planner: quantum-inspired planning research | [Qubo_path_planner](https://github.com/5hyam11/Qubo_path_planner) |
| DreamLoop: generative-weather AV perception stress test | [NemoClaw](https://github.com/5hyam11/NemoClaw) |
| Backseat Driver: real-time perception on a Raspberry Pi | [Pi_Cv_implementation](https://github.com/5hyam11/Pi_Cv_implementation) |
| Car Perception Net: multi-task car perception | [Car_perception](https://github.com/5hyam11/Car_perception) |
| Multi-Task Perception: segmentation, depth, and normals | [Multi_Taskl_Perception](https://github.com/5hyam11/Multi_Taskl_Perception) |
| SignBridge: iOS sign language ↔ speech | [Sign_Bridge](https://github.com/5hyam11/Sign_Bridge) |
| Jarvis: document-grounded RAG | [jarvis-rag](https://github.com/5hyam11/jarvis-rag) |
| LLM-Symbolic Reasoning: AIEA Lab | [aiea-lab.github.io](https://github.com/5hyam11/aiea-lab.github.io) |

To add a project, append an object to `PROJECTS` in `assets/data.js`. The record wall, project pages and filter counts update on their own. Add a matching illustration in `assets/art.js`. Particle shapes live in `assets/particles.js`.

## Stack

Pure HTML/CSS/JS. No frameworks, no build step. The only external resource is Google Fonts (Space Grotesk, Instrument Serif, JetBrains Mono).

## Running Locally

Open `index.html` in a browser, or serve the folder:

```bash
git clone https://github.com/5hyam11/portfolio.git
cd portfolio
npx http-server .
```

## Deployment

Hosted via GitHub Pages from the `main` branch.
