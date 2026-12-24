# The Curious Corner ♡ — Srijita's 3D Studio Portfolio

An interactive, cozy 3D room portfolio built with **Three.js** and **Vite**, inspired by hand-drawn pastel studio aesthetics. Explore the room horizontally and vertically, step through the library door to view projects, inspect achievements, browse the full-screen Polaroid Memory Wall, and send a message directly.

## ✨ What's Inside

- **Interactive 3D Cozy Studio Room**
  - **Horizontal & Vertical Camera Movement**: Navigate smoothly with `WASD` / Arrow keys, on-screen D-Pad (`↑` `↓` `←` `→`), mouse/touch drag to look around, and scroll wheel to zoom.
  - **Day & Cozy Night Mode**: Toggle between warm daylight and cozy night lighting (updates room lights, window sky, and twinkling fairy lights).
  - **Home Desk**: Center desk with laptop, steaming coffee mug, desk lamp, and an animated sleeping ginger cat (click the cat for a coffee-break Easter egg).
  - **Cozy Back-Wall Window**: Clickable hinged window shutters (open/close smoothly), curtains, windowsill plant, fairy lights, and gently swaying hanging decorative stars.
  - **Smooth Swipe & Responsive UI**: Momentum-based drag/swipe inertia on desktop and touch, with responsive layouts across desktop, tablet, and mobile.

- **Academics Roadmap 📚 (Library Bookshelf & Top Bar)**
  - Clicking **Academics** in the top bar or any bookcase in the library rotates to face the bookshelves and opens the parchment-style **My Academic Roadmap ♡** with clickable milestone pop-ups:
    - **High Schooling (`2022 – 2024`, Binodini Girls' High School)** — Separate **Class 10th (`88%`)** and **Class 12th (`93%`)** tabs
    - **Drop Year (`2024 – 2025`, Prepared Online)** — **JEE Mains (`91.379 percentile`)**
    - **B.Tech CSE (`2025 – Present`, Academy of Technology)** — Separate **1st Sem (`8.134` SGPA)** and **2nd Sem (`8.78` SGPA)** tabs
    - Ends with **`Many more in future... ♡`**

- **Periodic Table of Skills (Left of Window)**
  - Taped wall poster and interactive modal displaying brand-colored SVG logos for **Languages** (`C`, `C++`, `JavaScript`, `HTML`, `CSS`) and **Tools & Design** (`Figma`, `Canva`, `Git`, `GitHub`, `Supabase`).

- **Animated Projects Library Room**
  - **Hinged Wooden Door**: Starts closed; swings open smoothly when clicking the door or navigating to **Projects**.
  - **Library Laptop Desk & 4 Project Frames**:
    - **Nexus** — AI-Powered Smart Campus Ecosystem ([Live Demo](https://nexus-2026-vrll.vercel.app) • [GitHub](https://github.com/kundusrijita371-del/nexus-2026.git))
    - **Liferpg** — Gamified Habit & Quest Tracker ([Live Demo](https://vibefroge-e0224.web.app/#dashboard) • [GitHub](https://github.com/kundusrijita371-del/LifeRPG))
    - **Tic tac toe** — Interactive Two-Player Strategy Game ([Live Demo](https://grand-gecko-099d60.netlify.app/) • [GitHub](https://github.com/kundusrijita371-del/Tic-Tac-Toe-Game))
    - **To do list** — Sleek Daily Task Organizer ([Live Demo](https://list-your-work.netlify.app/) • [GitHub](https://github.com/kundusrijita371-del/To-Do-List))

- **About Me ♡ (Half-Screen Scrapbook)**
  - Tilted, washi-taped Polaroid photo frame, personal introduction, **My Interests ♡** (`Coding`, `Art & Doodles`, `Novels`, `Chai`, `Ice Cream`, `Rabbits ♡`), and sticky-note highlights.

- **My Memory Wall ♡ (Standing Canvas Easel & Full-Screen Polaroids)**
  - Standing wooden easel in the 3D room that opens a full-screen, vertically scrollable Polaroid gallery sized naturally to each photo without cropping:
    1. `SRIJAN'26(Hackforge)`
    2. `First hackathon with Benchmates`
    3. `Hackvengers (RMGEC)`
    4. `Synchronicity with team "Classmates"`
    5. `The long-awaited IIT wala hackathon, it was! 🥹🔥`
    6. `team WE3 at IIT Dhanbad Ideathon Idea2Impact`

- **Contact Me ♡ (Taped Wall Poster & Broad Modal)**
  - Polaroid-style taped poster beside the window with Email, GitHub, LinkedIn, Instagram, and Discord links, paired with a **"Send a Note 💌"** form connected to `kundusrijita371@gmail.com`.

## 🛠️ Tech Stack

- **Three.js** — 3D scene, procedural canvas textures, lighting, raycasting, and smooth camera controller
- **Vite** — Fast dev server and production bundler
- **Vanilla HTML5, CSS3 & ES Modules** — Native `<dialog>` modals, accessible controls, and responsive styling

## 🚀 Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
