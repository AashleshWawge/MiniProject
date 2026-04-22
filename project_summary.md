# Project Summary: SketchBattle

Based on the structure of your "Trivia Sync" example, here is the professional summary for **SketchBattle**:

---

## 🎨 Project Overview
**SketchBattle** is a real-time, multiplayer drawing and guessing game designed to demonstrate distributed systems concepts. It supports up to eight players per room, where participants take turns drawing a chosen word while others compete to guess it in a live, synchronized environment.

## 🛠 Technical Stack
The application is built using a modern JavaScript stack:
*   **Backend**: Node.js and Express for the core server architecture and static file delivery.
*   **Frontend**: Vanilla JavaScript, HTML5 Canvas, and CSS3 for high-performance rendering and a premium UI.
*   **Real-time Communication**: Socket.io for low-latency, bidirectional WebSocket communication between clients and the server.

## 🎮 Gameplay Mechanics
*   **Room Management**: A player creates a "Room" to generate a unique 6-character code. Other players join using this code (supporting up to 8 players per room).
*   **Turn-Based Flow**: The host starts the contest. In each turn, a "Drawer" is selected and must pick one of three randomly generated words.
*   **Synchronized Drawing**: As the drawer paints on their canvas, the drawing data (strokes, colors, and fill actions) is broadcasted instantly to all other players.
*   **Real-time Guessing**: Non-drawing players type their guesses in the chat. The server detects correct answers and near-misses (using Levenshtein distance) to provide hints.
*   **Dynamic Scoring**: Points are awarded based on how quickly a player guesses correctly, with streak bonuses for consecutive successes. The drawer also earns points when others guess correctly.
*   **Game Conclusion**: After three full rounds, the system displays a final synchronized leaderboard and allows the host to initiate a new game session.

## 📡 Distributed Systems Concepts
The project implements several fundamental distributed systems principles:
*   **State Consistency**: The server acts as the "Single Source of Truth," ensuring all clients are synchronized regarding the canvas state, game timers, and the global leaderboard.
*   **Message Passing**: Utilizing WebSockets (Socket.IO) to handle high-frequency message passing (drawing coordinates) with minimal overhead.
*   **Concurrency**: The system manages multiple concurrent rooms and overlapping player events (simultaneous guesses and drawing updates) asynchronously.
*   **Fault Tolerance**: The system is resilient to node failure; if a player disconnects, the server handles it gracefully. If a host leaves, the "Host" role is automatically transferred to the next player to keep the room alive.
*   **Event-Driven Architecture**: The entire game lifecycle is driven by asynchronous events, allowing the server to scale its response to player interactions without blocking.
