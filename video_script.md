# 🎬 Video Presentation Script: SketchBattle

This script is designed for a 3–5 minute presentation of your distributed systems mini-project.

---

## 📽️ Scene Breakdown & Visual Guide

| Time | Scene | Visual Recommendation |
| :--- | :--- | :--- |
| **0:00** | **Intro** | **Landing Page**: Show the "SketchBattle" main screen. |
| **0:30** | **Lobby & Networking** | **Lobby Screen**: Show two browser windows side-by-side joining the same room code. |
| **1:00** | **Tech Stack** | **Code/Diagram**: Quick flash of `server.js` and `package.json`. |
| **1:30** | **Drawing Gameplay** | **Game Screen (Drawer View)**: Show the palette, brushes, and drawing a word like "Elephant". |
| **2:15** | **Guessing & Accuracy** | **Game Screen (Guesser View)**: Show a player typing in chat and getting a "Close Guess" or "Correct" toast. |
| **2:45** | **Distributed Concepts** | **Overlays**: Show the **Turn Reveal** and **Timer**. Highlight the Host transfer if one window closes. |
| **3:30** | **Conclusion** | **Final Leaderboard**: Show the 🏆 "Game Over" screen with rankings. |

---

## 🎙️ Script

### 1. Introduction (0:00 - 0:30)
**Speaker:** "Hello everyone! Today I’m excited to present **SketchBattle**—a real-time, multiplayer drawing and guessing game that serves as a practical implementation of several core Distributed Systems concepts. Think of it like a decentralized 'Pictionary' where the server ensures every stroke and guess is synchronized across all players instantly."

### 2. The Setup & Networking (0:30 - 1:00)
**Speaker:** "The game starts here on the Landing Page. One player creates a room, which generates a unique 6-character room code. This code acts as the address for our WebSocket room. As other players join from different browsers, they are instantly added to the synchronized Lobby. Behind the scenes, we use **Socket.IO** to manage these connections and maintain the room state."

### 3. Technical Stack (1:00 - 1:30)
**Speaker:** "Technically, SketchBattle is built on a **Node.js and Express** backend. The frontend is a high-performance **Vanilla JavaScript** application using the **HTML5 Canvas API**. We chose to stay away from heavy frameworks to keep the drawing latency as low as possible. All communication happens over **WebSockets**, allowing for the bidirectional, full-duplex communication needed for real-time interaction."

### 4. Gameplay: The Real-time Engine (1:30 - 2:45)
**Speaker:** "Let’s look at the heart of the project. When the Host starts the game, the server enters an 'Event-Driven' cycle. 
*   **The Drawer** picks a word from three choices. 
*   As they draw, every coordinate and color choice is sent as a packet to the server and broadcasted to everyone else.
*   **The Guessers** use the chat panel. We implemented a **Levenshtein Distance** algorithm to detect if a guess is 'Close'—like 'Elphant' instead of 'Elephant'—to provide helpful feedback.
*   The scoring engine calculates points dynamically based on the timer, ensuring that faster correct guesses are rewarded more."

### 5. Distributed Systems Concepts (2:45 - 3:30)
**Speaker:** "What makes this a 'Distributed Systems' project?
1.  **Consistency**: We maintain a 'Single Source of Truth' on the server. If a player joins mid-turn, they see the same timer and leaderboard as everyone else.
2.  **Concurrency**: The server handles dozens of simultaneous strokes and guesses without race conditions.
3.  **Fault Tolerance**: If the Host disconnects, the system instantly elects a 'New Host' from the remaining players, ensuring the room stays alive. If a drawer leaves, the turn is automatically skipped to prevent the game from freezing.
4.  **Message Passing**: We rely on high-frequency message passing rather than a shared database for the live gameplay."

### 6. Conclusion (3:30 - End)
**Speaker:** "SketchBattle demonstrates how modern web technologies can handle complex real-time synchronization in a distributed environment. It highlights the balance between latency, consistency, and fault tolerance. Thank you for watching!"

---

## 💡 Quick Presentation Tips
*   **Side-by-Side Windows**: The best way to show 'Distributed' nature is by having two browser windows visible at once. When you draw in one, the other should update instantly.
*   **Highlight the 'Close' Hint**: Type a slightly misspelled word to show the system's intelligence.
*   **Show the Code**: When talking about 'Fault Tolerance', briefly flip to the `disconnect` handler in `server.js` to show the logic.
