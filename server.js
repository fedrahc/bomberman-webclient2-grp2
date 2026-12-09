const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const Game = require('./game');
const { updateBots } = require('./bot');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

// Gestion des parties
const soloGames = new Map();

const rooms = new Map();

function generateRoomCode() {
    let code;

    do {
        code = Math.random().toString(36)
            .substring(2, 8).toUpperCase();
    } while (code.length !== 6 || rooms.has(code));

    return code;
}

function createRoom(socketId, playerName) {
    const code = generateRoomCode();

    const room = {
        code: code,
        game: new Game(io, code),
        players: {}
    };

    room.players[socketId] = {
        id: socketId,
        name: playerName || "Joueur 1",
        isHost: true
    };

    rooms.set(code, room);

    return room;
}

function getPlayerRoom(socketId) {
    for (const room of rooms.values()) {
        if (room.players[socketId]) {
            return room;
        }
    }

    return null;
}

function removePlayerFromRoom(socketId) {
    const room = getPlayerRoom(socketId);

    if (!room) return;

    const wasHost = room.players[socketId].isHost;

    delete room.players[socketId];

    if (room.game.players[socketId]) {
        room.game.removePlayer(socketId);
    }

    const remainingIds = Object.keys(room.players);

    if (remainingIds.length === 0) {
        room.game.reset();
        rooms.delete(room.code);
        return;
    }

    if (wasHost) {
        room.players[remainingIds[0]].isHost = true;
    }

    io.to(room.code).emit(
        'updateLobby',
        Object.values(room.players)
    );
}

// Récupérer la partie d'un joueur
function getPlayerGame(socketId) {
    if (soloGames.has(socketId)) {
        return soloGames.get(socketId);
    }

    const room = getPlayerRoom(socketId);

    if (room) {
        return room.game;
    }

    return null;
}

// Supprimer une partie solo
function removeSoloGame(socketId) {
    const game = soloGames.get(socketId);

    if (game) {
        game.reset();
        soloGames.delete(socketId);
    }
}

io.on('connection', (socket) => {

    console.log(`[Connexion] ${socket.id}`);

    socket.on('createRoom', (playerName) => {
        if (soloGames.has(socket.id)) {
            socket.emit('lobbyError', 'Vous êtes déjà dans une partie solo.');
            return;
        }

        if (getPlayerRoom(socket.id)) {
            socket.emit('lobbyError', 'Vous êtes déjà dans un salon.');
            return;
        }

        const room = createRoom(socket.id, playerName);

        socket.join(room.code);

        socket.emit('roomCreated', {
            code: room.code,
            players: Object.values(room.players)
        });

        console.log(`[Salon créé] ${room.code}`);
    });

    socket.on('joinRoom', (data) => {
        if (soloGames.has(socket.id)) {
            socket.emit('lobbyError', 'Vous êtes déjà dans une partie solo.');
            return;
        }

        if (getPlayerRoom(socket.id)) {
            socket.emit('lobbyError', 'Vous êtes déjà dans un salon.');
            return;
        }

        if (!data || typeof data.code !== 'string') {
            return;
        }

        const code = data.code.trim().toUpperCase();
        const room = rooms.get(code);

        if (!room) {
            socket.emit('lobbyError', 'Salon introuvable.');
            return;
        }

        if (room.game.isRunning || room.game.isGameOver) {
            socket.emit('lobbyError', 'Partie déjà lancée.');
            return;
        }

        if (room.players[socket.id]) {
            return;
        }

        if (Object.keys(room.players).length >= 4) {
            socket.emit('lobbyError', 'Le salon est complet.');
            return;
        }

        room.players[socket.id] = {
            id: socket.id,
            name: data.playerName || 'Joueur',
            isHost: false
        };

        socket.join(code);

        socket.emit('roomJoined', {
            code: code,
            players: Object.values(room.players)
        });

        io.to(code).emit('updateLobby', Object.values(room.players));

        console.log(`[Salon rejoint] ${socket.id} -> ${code}`);
    });

    socket.on('leaveRoom', () => {

        const room = getPlayerRoom(socket.id);

        if (!room) return;

        socket.leave(room.code);

        removePlayerFromRoom(socket.id);

        console.log(`[Salon quitté] ${socket.id} -> ${room.code}`);
    });

    socket.on('launchRoomGame', (data) => {

        const room = getPlayerRoom(socket.id);

        if (!room) return;

        if (!room.players[socket.id].isHost) return;

        if (room.game.isRunning || room.game.isGameOver) return;

        const fillWithBots = data?.fillWithBots === true;

        const nbPlayers = Object.keys(room.players).length;

        if (nbPlayers < 2 && !fillWithBots) {
            socket.emit('lobbyError', 'Il faut au moins 2 joueurs.');
            return;
        }

        room.game.initMulti(room.players, fillWithBots);

        console.log(`[Partie lancée] ${room.code}`);
    });

    socket.on('restartRoomGame', () => {

        const room = getPlayerRoom(socket.id);

        if (!room) return;

        if (!room.players[socket.id].isHost) return;

        if (room.game.isRunning) return;

        if (!room.game.isGameOver) return;

        room.game.restartMulti();

        console.log(`[Partie relancée] ${room.code}`);
    });

    // --- MODE SOLO ---
    socket.on('startSolo', () => {

        if (getPlayerRoom(socket.id)) return;

        removeSoloGame(socket.id);

        const game = new Game(io);

        soloGames.set(socket.id, game);

        game.initSolo(socket.id);

        console.log(`[Solo] Partie créée pour ${socket.id}`);
    });

    // --- DÉPLACEMENT ---
    socket.on('move', (dir) => {

        const directions = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

        if (!directions.includes(dir)) {
            return;
        }

        const game = getPlayerGame(socket.id);

        if (!game) {
            return;
        }

        game.movePlayer(socket.id, dir);
    });

    // --- POSE DE BOMBE ---
    socket.on('placeBomb', () => {

        const game = getPlayerGame(socket.id);

        if (!game) {
            return;
        }

        game.handlePlaceBomb(socket.id);
    });

    // --- RELANCER UNE PARTIE ---
    socket.on('restartMatch', () => {

        const game = getPlayerGame(socket.id);

        if (!game || !game.isGameOver) {
            return;
        }

        if (game.mode === 'solo') {

            game.initSolo(socket.id);

        }
    });

    // --- DÉCONNEXION ---
    socket.on('disconnect', () => {

        console.log(`[Déconnexion] ${socket.id}`);

        removeSoloGame(socket.id);

        removePlayerFromRoom(socket.id);

        console.log('Parties solo actives :', soloGames.size);
    });
});

// --- GESTION DES BOTS ---
setInterval(() => {

    // Bots des parties solo
    for (const game of soloGames.values()) {

        if (game.isRunning && !game.isGameOver) {

            const hasBots = Object.values(game.players)
                .some(p => p.isBot && p.isAlive);

            if (hasBots) {
                updateBots(game);
            }
        }
    }

    // Bots des salons multijoueurs
    for (const room of rooms.values()) {

        const game = room.game;

        if (game.isRunning && !game.isGameOver) {

            const hasBots = Object.values(game.players)
                .some(p => p.isBot && p.isAlive);

            if (hasBots) {
                updateBots(game);
            }
        }
    }
}, 500);

// --- DÉMARRAGE DU SERVEUR ---
const PORT = process.env.PORT || 3000;

server.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur Bomberman lancé sur le port ${PORT}`);
});