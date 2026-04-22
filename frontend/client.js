// public/client.js
const socket = io();
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let players = {};
const speed = 5;
const playerSize = 20;

// --- SOCKET LISTENERS ---

// When we first connect, get all existing players
socket.on('currentPlayers', (serverPlayers) => {
    players = serverPlayers;
});

// When a new player joins, add them to our local state
socket.on('newPlayer', (playerInfo) => {
    players[playerInfo.id] = playerInfo.player;
});

// When someone leaves, remove them from our local state
socket.on('playerDisconnected', (playerId) => {
    delete players[playerId];
});

// When the server tells us someone moved, update their coordinates
socket.on('playerMoved', (playerInfo) => {
    if (players[playerInfo.id]) {
        players[playerInfo.id].x = playerInfo.x;
        players[playerInfo.id].y = playerInfo.y;
    }
});

// --- INPUT HANDLING ---
const keys = { w: false, a: false, s: false, d: false, ArrowUp: false, ArrowLeft: false, ArrowDown: false, ArrowRight: false };

window.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.key)) keys[e.key] = true;
});
window.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.key)) keys[e.key] = false;
});

// --- GAME LOOP ---

function update() {
    if (!players[socket.id]) return; // Wait until server acknowledges us

    let moved = false;
    const myPlayer = players[socket.id];

    // Calculate movement and keep player inside canvas bounds
    if ((keys.w || keys.ArrowUp) && myPlayer.y - speed > 0) { myPlayer.y -= speed; moved = true; }
    if ((keys.s || keys.ArrowDown) && myPlayer.y + speed + playerSize < canvas.height) { myPlayer.y += speed; moved = true; }
    if ((keys.a || keys.ArrowLeft) && myPlayer.x - speed > 0) { myPlayer.x -= speed; moved = true; }
    if ((keys.d || keys.ArrowRight) && myPlayer.x + speed + playerSize < canvas.width) { myPlayer.x += speed; moved = true; }

    // Only emit to server if we actually moved to save bandwidth
    if (moved) {
        socket.emit('playerMovement', { x: myPlayer.x, y: myPlayer.y });
    }
}

function draw() {
    // Clear the canvas for the next frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw all players
    for (const id in players) {
        const p = players[id];

        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, playerSize, playerSize);

        // Draw a white outline around our own player so we know who we are
        if (id === socket.id) {
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            ctx.strokeRect(p.x - 2, p.y - 2, playerSize + 4, playerSize + 4);
        }
    }
}

// 60 FPS Game Loop
function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

// Start the loop
requestAnimationFrame(loop);