# Our Little Universe — A Surprise Birthday Experience

A luxury, interactive 3D romantic birthday surprise website crafted with **React, Vite, Tailwind CSS, Three.js, and Framer Motion**.

All source files, components, styles, configuration, and user media live directly inside this single project folder (no manually created `src`, `public`, `components`, or `assets` subfolders).

---

## Experience Sequence

1. **The Heart Gate**: Interactive 3D glowing crystal heart. Press and hold (mouse, touch, or Spacebar) to fill the heart from `0%` to `100%` with synchronized heartbeat sound & floating tiny hearts, unlocking **"ENTER OUR WORLD"**.
2. **The Birthday Surprise**: Celebration screen featuring his glowing name, floating balloons, wing-flapping butterflies, twinkling stars, confetti bursts, romantic instrumental music (with persistent mute/unmute), and your full birthday letter, leading to **"UNLOCK OUR MEMORIES"**.
3. **Welcome to Our Memory World**: An interactive 3D emerald-and-violet memory museum where stylized 3D boy & girl characters walk in together surrounded by butterflies, balloons, and glowing hearts. Click any floating 3D frame (or use the gallery bar) to zoom in, read its caption, view a romantic animation, and browse through your memories.
4. **The Final Room — Our Biggest Memory**: A grand central sanctuary where the boy walks to the central couple photograph, the girl follows behind and gently kneels in a sweet proposal-style gesture as glowing hearts orbit them and the camera slowly zooms in, revealing the final quotes and **"OPEN YOUR FINAL SURPRISE"**.

---

## How to Add Your Own Photographs (2 Easy Ways)

### Option 1 — Built-in Photo Studio (No Code Needed)
1. Open the website and click **"Customize Photos"** in the top-right corner.
2. Edit **Boyfriend's Name** and **Your Name**.
3. Upload your **Centerpiece Photo** (*Our Biggest Memory*).
4. Click **"Upload Multiple Photos"** (supports **JPG, JPEG, PNG, and WebP**) or upload/replace/add/delete individual memory frames and edit their titles & captions.
5. Click **"Save Changes"** — all photos are stored locally in your browser (IndexedDB) and update the 3D museum frames immediately.

### Option 2 — Direct Files in This Folder + Config File
1. Copy your photos directly into this main folder (e.g. `memory-1.jpg`, `memory-2.jpg`, ..., `our-favorite.jpg`).
2. Open `universeConfig.js` and update:
   - `boyfriendName` and `yourName`
   - `memories[i].imageUrl` (e.g. `'/memory-1.jpg'`) and `caption`
   - `finalMemory.imageUrl` (e.g. `'/our-favorite.jpg'`)
   - Optional `backgroundMusicUrl` (place an `.mp3` directly in this folder and set `'/your-song.mp3'`, or leave `null` for the built-in romantic Web Audio music)
3. If you previously saved photos in the browser UI, click **"Customize Photos" -> "Reset Placeholders"** so the config file changes take effect.

---

## Running Locally

Double-click `start-website.bat`, or run:

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```

> **Note on tool-generated folders:** `node_modules/` (managed by npm) and `dist/` (output by `vite build`) are required by Node.js/npm and Vite's bundler; all project source files and personal assets stay flat in this main folder.
