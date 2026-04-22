const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(express.static(path.join(__dirname, 'public')));

// ─── Word Bank ─────────────────────────────────────────────────────────────
const WORDS = [
    'apple', 'banana', 'guitar', 'elephant', 'castle', 'rocket', 'ocean', 'mountain',
    'bicycle', 'umbrella', 'pizza', 'dragon', 'lighthouse', 'butterfly', 'telescope',
    'rainbow', 'volcano', 'treasure', 'submarine', 'penguin', 'cactus', 'tornado',
    'waterfall', 'dinosaur', 'spaceship', 'snowman', 'jellyfish', 'mushroom', 'sandwich',
    'compass', 'lantern', 'crocodile', 'parachute', 'sunflower', 'helicopter', 'igloo',
    'windmill', 'scorpion', 'hammock', 'hot air balloon', 'traffic light', 'ice cream',
    'roller coaster', 'christmas tree', 'fire truck', 'basketball', 'surfboard',
    'crown', 'anchor', 'trophy', 'alien', 'zombie', 'ninja', 'pirate', 'wizard',
    'bridge', 'skyscraper', 'pyramid', 'eiffel tower', 'statue of liberty', 'big ben',
    'pineapple', 'avocado', 'taco', 'sushi', 'donut', 'cupcake', 'popcorn', 'pretzel',
    'tiger', 'gorilla', 'flamingo', 'kangaroo', 'octopus', 'peacock', 'cheetah', 'panda',
    'guitar', 'drums', 'piano', 'trumpet', 'violin', 'microphone', 'headphones',
    'lightning', 'blizzard', 'tsunami', 'earthquake', 'meteor', 'aurora', 'sandstorm',
    'catapult', 'trebuchet', 'crossbow', 'shield', 'sword', 'armour', 'fortress',
    'spaceship', 'black hole', 'comet', 'satellite', 'astronaut', 'mars rover',
    'rollerblades', 'skateboard', 'snowboard', 'kayak', 'parachute', 'bungee jumping',
    'waterfall', 'geyser', 'quicksand', 'avalanche', 'mirage', 'coral reef'
];

const rooms = {};

// ─── Helpers ───────────────────────────────────────────────────────────────
const genId = () => Math.random().toString(36).substring(2, 8).toUpperCase();

const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);

const getWords = (n = 3) => shuffle(WORDS).slice(0, n);

const toWordHint = word => word.split('').map(c => (c === ' ' ? '·' : '_')).join(' ');

// ─── Room Factory ──────────────────────────────────────────────────────────
function mkRoom(hostId, hostName) {
    const id = genId();
    rooms[id] = {
        id,
        host: hostId,
        players: [{ id: hostId, name: hostName, score: 0, streak: 0 }],
        state: 'lobby',       // lobby | choosing | drawing | reveal | ended
        round: 0,
        totalRounds: 3,
        drawTime: 80,
        drawerIdx: -1,
        drawOrder: [],
        word: null,
        wordChoices: null,
        guessed: new Set(),   // playerIds who guessed correctly this turn
        timer: null,
        timeLeft: 0,
    };
    return id;
}

// ─── Game Flow ─────────────────────────────────────────────────────────────
function startGame(roomId) {
    const r = rooms[roomId];
    if (!r) return;
    r.state = 'playing';
    r.round = 1;
    r.drawerIdx = -1;
    r.drawOrder = r.players.map(p => p.id);
    r.players.forEach(p => { p.score = 0; p.streak = 0; });
    io.to(roomId).emit('game-started', { players: r.players, totalRounds: r.totalRounds });
    nextTurn(roomId);
}

function nextTurn(roomId) {
    const r = rooms[roomId];
    if (!r) return;
    clearTimeout(r.timer);
    r.guessed = new Set();
    r.drawerIdx++;

    // End of round
    if (r.drawerIdx >= r.drawOrder.length) {
        r.round++;
        r.drawerIdx = 0;
        if (r.round > r.totalRounds) { endGame(roomId); return; }
    }

    const drawerId = r.drawOrder[r.drawerIdx];
    const drawer = r.players.find(p => p.id === drawerId);
    if (!drawer) { r.drawerIdx++; nextTurn(roomId); return; }

    const choices = getWords(3);
    r.wordChoices = choices;
    r.word = null;
    r.state = 'choosing';

    io.to(drawerId).emit('choose-word', { words: choices });
    io.to(roomId).emit('new-turn', {
        drawerId,
        drawerName: drawer.name,
        round: r.round,
        totalRounds: r.totalRounds,
    });

    // Auto-pick after 15 s
    r.timer = setTimeout(() => {
        if (r.state === 'choosing') startDrawing(roomId, choices[Math.floor(Math.random() * 3)]);
    }, 15000);
}

function startDrawing(roomId, word) {
    const r = rooms[roomId];
    if (!r) return;
    clearTimeout(r.timer);
    r.word = word;
    r.state = 'drawing';
    r.timeLeft = r.drawTime;

    const drawerId = r.drawOrder[r.drawerIdx];
    io.to(drawerId).emit('drawing-word', { word });
    io.to(roomId).emit('turn-started', {
        drawerId,
        wordHint: toWordHint(word),
        wordLength: word.replace(/ /g, '').length,
        timeLeft: r.timeLeft,
    });
    io.to(roomId).emit('clear-canvas');
    tickTimer(roomId);
}

function tickTimer(roomId) {
    const r = rooms[roomId];
    if (!r) return;
    r.timer = setTimeout(() => {
        if (!rooms[roomId]) return;
        r.timeLeft--;
        io.to(roomId).emit('timer-update', { timeLeft: r.timeLeft });
        if (r.timeLeft <= 0) endTurn(roomId);
        else tickTimer(roomId);
    }, 1000);
}

function endTurn(roomId, reason) {
    const r = rooms[roomId];
    if (!r) return;
    clearTimeout(r.timer);
    r.state = 'reveal';
    io.to(roomId).emit('turn-ended', {
        word: r.word || '???',
        scores: r.players.map(p => ({ id: p.id, name: p.name, score: p.score })),
        reason: reason || null,
    });
    r.timer = setTimeout(() => nextTurn(roomId), 5000);
}

function endGame(roomId) {
    const r = rooms[roomId];
    if (!r) return;
    clearTimeout(r.timer);
    r.state = 'ended';
    const sorted = [...r.players].sort((a, b) => b.score - a.score);
    io.to(roomId).emit('game-ended', {
        scores: sorted.map(p => ({ id: p.id, name: p.name, score: p.score })),
    });
}

function handleGuess(roomId, playerId, text) {
    const r = rooms[roomId];
    if (!r || r.state !== 'drawing') return;
    const drawerId = r.drawOrder[r.drawerIdx];
    if (playerId === drawerId) return;
    if (r.guessed.has(playerId)) return;

    const player = r.players.find(p => p.id === playerId);
    if (!player) return;

    const norm = s => s.toLowerCase().trim();
    if (norm(text) === norm(r.word)) {
        r.guessed.add(playerId);
        const timePct = r.timeLeft / r.drawTime;
        const orderBonus = Math.max(0, 4 - r.guessed.size) * 50;
        const pts = Math.round(100 + timePct * 350 + orderBonus);

        player.score += pts;
        player.streak = (player.streak || 0) + 1;

        const drawer = r.players.find(p => p.id === drawerId);
        if (drawer) drawer.score += 40;

        io.to(roomId).emit('correct-guess', {
            playerId,
            playerName: player.name,
            points: pts,
            streak: player.streak,
            scores: r.players.map(p => ({ id: p.id, name: p.name, score: p.score })),
        });

        const nonDrawers = r.players.filter(p => p.id !== drawerId);
        if (r.guessed.size >= nonDrawers.length) endTurn(roomId);
    } else {
        // Proximity hint: within 2 chars Levenshtein
        const close = levenshtein(norm(text), norm(r.word)) <= 2;
        io.to(roomId).emit('chat-message', {
            playerId,
            playerName: player.name,
            text,
            type: 'guess',
            close,
        });
    }
}

function levenshtein(a, b) {
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, (_, i) =>
        Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
    );
    for (let i = 1; i <= m; i++)
        for (let j = 1; j <= n; j++)
            dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1]
                : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    return dp[m][n];
}

// ─── Socket.IO ─────────────────────────────────────────────────────────────
io.on('connection', socket => {
    console.log(`⚡ Connected: ${socket.id}`);

    socket.on('create-room', ({ username }) => {
        if (!username?.trim()) return socket.emit('error', { message: 'Username required' });
        const id = mkRoom(socket.id, username.trim());
        socket.join(id);
        socket.data = { roomId: id, username: username.trim() };
        socket.emit('room-created', { roomId: id, players: rooms[id].players, host: socket.id });
    });

    socket.on('join-room', ({ roomId, username }) => {
        const r = rooms[roomId];
        if (!r) return socket.emit('error', { message: 'Room not found' });
        if (r.state !== 'lobby') return socket.emit('error', { message: 'Game already in progress' });
        if (r.players.length >= 8) return socket.emit('error', { message: 'Room is full (max 8)' });
        const player = { id: socket.id, name: username.trim(), score: 0, streak: 0 };
        r.players.push(player);
        socket.join(roomId);
        socket.data = { roomId, username: username.trim() };
        socket.emit('room-joined', { roomId, players: r.players, host: r.host });
        socket.to(roomId).emit('player-joined', { player, players: r.players });
    });

    socket.on('start-game', () => {
        const r = rooms[socket.data?.roomId];
        if (!r) return;
        if (r.host !== socket.id) return socket.emit('error', { message: 'Only the host can start' });
        if (r.players.length < 2) return socket.emit('error', { message: 'Need at least 2 players' });
        startGame(socket.data.roomId);
    });

    socket.on('word-chosen', ({ word }) => {
        const r = rooms[socket.data?.roomId];
        if (!r || r.state !== 'choosing') return;
        if (r.drawOrder[r.drawerIdx] !== socket.id) return;
        if (!r.wordChoices?.includes(word)) return;
        startDrawing(socket.data.roomId, word);
    });

    socket.on('drawing', data => {
        const r = rooms[socket.data?.roomId];
        if (!r || r.state !== 'drawing') return;
        if (r.drawOrder[r.drawerIdx] !== socket.id) return;
        socket.to(socket.data.roomId).emit('drawing', data);
    });

    socket.on('clear-canvas', () => {
        const r = rooms[socket.data?.roomId];
        if (!r || r.state !== 'drawing') return;
        if (r.drawOrder[r.drawerIdx] !== socket.id) return;
        io.to(socket.data.roomId).emit('clear-canvas');
    });

    socket.on('chat-message', ({ text }) => {
        const r = rooms[socket.data?.roomId];
        if (!r || !text?.trim()) return;
        if (r.state === 'drawing') {
            const isDrawer = r.drawOrder[r.drawerIdx] === socket.id;
            if (!isDrawer) { handleGuess(socket.data.roomId, socket.id, text.trim()); return; }
        }
        io.to(socket.data.roomId).emit('chat-message', {
            playerId: socket.id,
            playerName: socket.data.username,
            text: text.trim(),
            type: 'chat',
        });
    });

    socket.on('return-to-lobby', () => {
        const r = rooms[socket.data?.roomId];
        if (!r) return;
        if (r.host !== socket.id) return;
        clearTimeout(r.timer);
        r.state = 'lobby';
        r.round = 0;
        r.drawerIdx = -1;
        r.word = null;
        r.players.forEach(p => { p.score = 0; p.streak = 0; });
        io.to(socket.data.roomId).emit('returned-to-lobby', {
            players: r.players,
            host: r.host,
        });
    });

    socket.on('disconnect', () => {
        const { roomId, username } = socket.data || {};
        if (!roomId) return;
        const r = rooms[roomId];
        if (!r) return;

        r.players = r.players.filter(p => p.id !== socket.id);
        io.to(roomId).emit('player-left', { playerId: socket.id, playerName: username, players: r.players });

        if (r.players.length === 0) { clearTimeout(r.timer); delete rooms[roomId]; return; }
        if (r.host === socket.id) {
            r.host = r.players[0].id;
            io.to(roomId).emit('new-host', { hostId: r.host });
        }

        if ((r.state === 'drawing' || r.state === 'choosing') && r.drawOrder[r.drawerIdx] === socket.id) {
            clearTimeout(r.timer);
            io.to(roomId).emit('turn-ended', { word: r.word || '???', scores: r.players.map(p => ({ id: p.id, name: p.name, score: p.score })), reason: 'Drawer disconnected' });
            r.timer = setTimeout(() => nextTurn(roomId), 3000);
        }

        if (r.state !== 'lobby' && r.state !== 'ended' && r.players.length < 2) {
            clearTimeout(r.timer);
            r.state = 'lobby';
            io.to(roomId).emit('game-reset', { reason: 'Not enough players remaining' });
        }

        // Remove from draw order
        r.drawOrder = r.drawOrder.filter(id => id !== socket.id);
        console.log(`💤 ${username} left room ${roomId}`);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`\n🎨 SketchBattle running at http://localhost:${PORT}\n`);
});