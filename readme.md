# 🎨 SketchBattle — Interactive Multiplayer Drawing & Guessing Game

> A real-time multiplayer game built with **Node.js**, **Express**, and **Socket.IO**

---

## 🚀 Quick Start

### 1. Enter the backend directory
```bash
cd backend
```

### 2. Install dependencies (already done)
```bash
npm install
```

### 3. Start the server
```bash
npm start
```

### 4. Open in browser
```
http://localhost:3000
```

> To test multiplayer locally, open **multiple browser tabs** or use different browsers.
> Use **Incognito / Guest** windows for extra players on the same machine.

---

## 🎮 How to Play

1. **Create a Room** — Enter your name and click "Create New Room"
2. **Share the Code** — Click the room code to copy it; share it with friends
3. **Join** — Others enter your room code to join (up to 8 players)
4. **Host starts the game** — Need at least 2 players
5. **Take turns drawing** — Drawer picks a word from 3 choices and draws it on the canvas
6. **Guess the word** — Other players type guesses in the chat
7. **Score points** — Faster correct guesses = more points!
8. **3 rounds** — Everyone draws once per round
9. **Highest score wins!** 🏆

---

## ✨ Features

| Feature | Details |
|---|---|
| Real-time drawing | Pen, Eraser, Flood Fill tools |
| 24-color palette | Full color support |
| 4 brush sizes | XS → L |
| Close guess hint | Server detects near-misses |
| Streak bonus | Consecutive correct guesses earn more |
| Auto word pick | 15-second timer to choose a word |
| Turn reveal | Correct word shown after each turn |
| Scoreboard | Live-updating rankings |
| Reconnect host | Host role transfers if host disconnects |
| Return to lobby | Play again without restarting server |
| 100+ words | Diverse word bank |

---

## 🛠 Tech Stack

- **Backend**: Node.js + Express + Socket.IO
- **Frontend**: Vanilla HTML/CSS/JS (single file, no build step)
- **Transport**: WebSocket (real-time, bi-directional)

---

## 📁 Project Structure

```
sketchbattle/
├── server.js          ← Game server & Socket.IO logic
├── package.json       ← Dependencies
├── README.md
└── public/
    └── index.html     ← Full frontend (landing + lobby + game)
```

---

## ⚙️ Configuration

Edit constants at the top of `server.js`:

```js
// Game settings (per room)
totalRounds: 3     // number of rounds
drawTime: 80       // seconds per turn
```

---

## 📡 Socket.IO Events Reference

### Client → Server
| Event | Payload | Description |
|---|---|---|
| `create-room` | `{username}` | Create a new room |
| `join-room` | `{roomId, username}` | Join existing room |
| `start-game` | — | Host starts the game |
| `word-chosen` | `{word}` | Drawer picks a word |
| `drawing` | `{type, ...}` | Canvas draw data |
| `clear-canvas` | — | Drawer clears canvas |
| `chat-message` | `{text}` | Chat or guess |
| `return-to-lobby` | — | Return to lobby after game |

### Server → Client
| Event | Description |
|---|---|
| `room-created / room-joined` | Room setup |
| `game-started` | Game begins |
| `new-turn` | New drawer announced |
| `choose-word` | Drawer picks from 3 words |
| `turn-started` | Drawing phase begins |
| `drawing` | Broadcast canvas data |
| `timer-update` | Countdown tick |
| `correct-guess` | Player guessed correctly |
| `turn-ended` | Word revealed + scores |
| `game-ended` | Final scoreboard |