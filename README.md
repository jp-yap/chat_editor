# Mockup Studio — Local Social Chat Maker

A local-first social media & chat mockup generator inspired by Parallel (`parallelsocials.cc`). Built with React, TypeScript, Vite, and Tailwind CSS — everything runs client-side in your browser with zero uploads.

## Supported Platforms

- **Instagram Direct Messages** — Light/Dark themes, 5 gradient & solid bubble styles, verified badge, reply quotes, emoji reactions, jumbo emoji messages, typing bubbles, and Seen/Delivered receipts.
- **Facebook Messenger** — Light/Dark themes, 5 Messenger themes, mini-avatar Seen receipt, Sent/Delivered checkmarks, reply previews, emoji reactions, and `Aa` input bar.
- **iOS Messages (iMessage & SMS)** — Blue iMessage & Green SMS toggle, SVG speech-bubble tails, iOS Tapback badges (`❤️`, `👍`, `👎`, `HAHA`, `!!`, `?`), group chat headers, status bar with Dynamic Island, and Read/Delivered receipts.
- **Discord** — Dark, Onyx, and Light themes; `# Server Channel` and `@ Direct Message` modes; role colors; `BOT`/`APP` badges; curved reply spines; Markdown formatting (`**bold**`, `*italic*`, `` `code` ``, `||spoiler||`, `@mention`, `#channel`); reaction pills with custom counts; `(edited)` tag; and typing indicator.

## Running Locally

### Option 1 — Easiest (No Install Needed!)
Unzip the folder and double-click **`MockupStudio.html`** — it opens directly in your browser with no Node.js, terminal, or setup required.

### Option 2 — Windows Launcher
Unzip the folder and double-click **`start.bat`**.
- If Node.js is installed, it automatically installs dependencies on first run and starts the dev server at `http://localhost:5173`.
- If Node.js is not installed, it automatically opens the standalone **`MockupStudio.html`**.

### Option 3 — Developer Mode (Terminal)
```bash
npm install
npm run dev
```
To rebuild the standalone `MockupStudio.html` after making code changes:
```bash
npm run build:standalone
```

## Export & Persistence
- Export crisp **1× – 4× PNG** images with optional transparent background or styled backdrops, or copy PNGs directly to your clipboard.
- Multiple threads auto-save to `localStorage`, plus full JSON project export/import.
