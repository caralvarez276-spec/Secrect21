const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));
app.get("/health", (_req, res) => res.json({ ok: true }));

// Memoria del servidor: las salas desaparecen cuando se reinicia el proceso.
const rooms = new Map();
const clean = (s, max = 160) => String(s || "").trim().slice(0, max);
const code = () => crypto.randomBytes(3).toString("hex").toUpperCase();
const makeId = () => crypto.randomUUID();

function publicState(room) {
  return {
    code: room.code,
    players: room.players.map(p => ({ id: p.id, name: p.name, ready: p.ready })),
    status: room.status,
    current: room.current ? { number: room.current.number, type: room.current.type, owner: room.current.owner, revealed: room.current.revealed, prompt: room.current.revealed ? room.current.prompt : null } : null,
    used: room.used,
    total: room.deck.length,
    message: room.message
  };
}
function broadcast(room) {
  io.to(room.code).emit("state", publicState(room));
}
function playerFor(room, socketId) {
  return room.players.find(p => p.socketId === socketId);
}
function sendPrivateDeck(room, player) {
  // Solo se entrega al propio jugador su mazo privado. No se emiten preguntas al canal.
  io.to(player.socketId).emit("myDeck", room.decks[player.id].map(x => ({ number: x.number, type: x.type })));
}

io.on("connection", socket => {
  socket.on("createRoom", ({ name, adultConfirmed }, cb = () => {}) => {
    if (!adultConfirmed) return cb({ error: "Ambos jugadores deben confirmar que son mayores de 18 años." });
    let roomCode;
    do { roomCode = code(); } while (rooms.has(roomCode));
    const player = { id: makeId(), socketId: socket.id, name: clean(name, 24) || "Jugador 1", ready: false };
    const room = {
      code: roomCode, players: [player], decks: {}, deck: [], used: [],
      status: "waiting", current: null, message: "Esperando al segundo jugador."
    };
    rooms.set(roomCode, room);
    socket.join(roomCode);
    cb({ ok: true, code: roomCode, playerId: player.id });
    broadcast(room);
  });

  socket.on("joinRoom", ({ code: rawCode, name, adultConfirmed }, cb = () => {}) => {
    if (!adultConfirmed) return cb({ error: "Debes confirmar que eres mayor de 18 años." });
    const room = rooms.get(clean(rawCode, 8).toUpperCase());
    if (!room) return cb({ error: "No encontramos esa sala. Verifica el código." });
    if (room.players.length >= 2) return cb({ error: "La sala ya tiene dos jugadores." });
    if (room.status !== "waiting") return cb({ error: "La partida ya comenzó." });
    const player = { id: makeId(), socketId: socket.id, name: clean(name, 24) || "Jugador 2", ready: false };
    room.players.push(player);
    room.message = "Ya están los dos. Cada uno debe cargar sus preguntas secretas.";
    socket.join(room.code);
    cb({ ok: true, code: room.code, playerId: player.id });
    broadcast(room);
  });

  socket.on("submitDeck", ({ code: rawCode, truths, dares }, cb = () => {}) => {
    const room = rooms.get(clean(rawCode, 8).toUpperCase());
    if (!room) return cb({ error: "Sala no disponible." });
    const player = playerFor(room, socket.id);
    if (!player) return cb({ error: "No perteneces a esta sala." });
    if (room.status !== "waiting") return cb({ error: "La partida ya comenzó." });

    const valid = list => Array.isArray(list) ? list.map(v => clean(v, 240)).filter(Boolean).slice(0, 10) : [];
    const t = valid(truths), d = valid(dares);
    if (t.length < 3 || d.length < 3) return cb({ error: "Escribe al menos 3 verdades y 3 retos." });
    room.decks[player.id] = [
      ...t.map(prompt => ({ type: "verdad", prompt, owner: player.id })),
      ...d.map(prompt => ({ type: "reto", prompt, owner: player.id }))
    ];
    player.ready = true;
    cb({ ok: true });
    if (room.players.length === 2 && room.players.every(p => p.ready)) {
      // Cada jugador recibe números aleatorios. El contenido permanece privado en el servidor.
      const all = room.players.flatMap(p => room.decks[p.id].map(item => ({ ...item, ownerName: p.name })));
      for (let i = all.length - 1; i > 0; i--) {
        const j = crypto.randomInt(i + 1); [all[i], all[j]] = [all[j], all[i]];
      }
      room.deck = all.map((item, index) => ({ ...item, number: index + 1 }));
      room.status = "playing";
      room.message = "¡Comienza la partida! Elijan un número sin saber qué contiene.";
      for (const p of room.players) sendPrivateDeck(room, p);
    }
    broadcast(room);
  });

  socket.on("chooseNumber", ({ code: rawCode, number }, cb = () => {}) => {
    const room = rooms.get(clean(rawCode, 8).toUpperCase());
    if (!room || room.status !== "playing") return cb({ error: "La partida aún no está lista." });
    const player = playerFor(room, socket.id);
    if (!player) return cb({ error: "No perteneces a esta sala." });
    if (room.current && !room.current.revealed) return cb({ error: "Primero deben resolver la selección actual." });
    const item = room.deck.find(x => x.number === Number(number));
    if (!item || room.used.includes(item.number)) return cb({ error: "Ese número no está disponible." });
    room.current = { ...item, revealed: false, selectedBy: player.name };
    room.message = `${player.name} eligió el número ${item.number}.`;
    cb({ ok: true });
    broadcast(room);
  });

  socket.on("reveal", ({ code: rawCode }, cb = () => {}) => {
    const room = rooms.get(clean(rawCode, 8).toUpperCase());
    if (!room || !room.current) return cb({ error: "No hay una selección pendiente." });
    if (!playerFor(room, socket.id)) return cb({ error: "No perteneces a esta sala." });
    room.current.revealed = true;
    room.used.push(room.current.number);
    room.message = `Se reveló el número ${room.current.number}. ¡A jugar!`;
    cb({ ok: true });
    broadcast(room);
  });

  socket.on("nextRound", ({ code: rawCode }, cb = () => {}) => {
    const room = rooms.get(clean(rawCode, 8).toUpperCase());
    if (!room || !playerFor(room, socket.id)) return cb({ error: "No perteneces a esta sala." });
    if (room.current && !room.current.revealed) return cb({ error: "Revela primero la selección." });
    room.current = null;
    room.message = room.used.length >= room.deck.length ? "¡Se acabaron los números! Pueden reiniciar creando otra sala." : "Turno libre: elijan otro número.";
    cb({ ok: true });
    broadcast(room);
  });

  socket.on("disconnect", () => {
    for (const [key, room] of rooms) {
      const p = playerFor(room, socket.id);
      if (p) {
        room.message = `${p.name} se desconectó. Puede volver a entrar con el mismo código si la sala sigue activa.`;
        p.socketId = null;
        broadcast(room);
      }
    }
  });

  socket.on("reconnectRoom", ({ code: rawCode, playerId }, cb = () => {}) => {
    const room = rooms.get(clean(rawCode, 8).toUpperCase());
    const p = room?.players.find(x => x.id === playerId);
    if (!p || (p.socketId && p.socketId !== socket.id)) return cb({ error: "No se pudo recuperar el asiento." });
    p.socketId = socket.id;
    socket.join(room.code);
    cb({ ok: true });
    if (room.decks[p.id]) sendPrivateDeck(room, p);
    broadcast(room);
  });
});

server.listen(PORT, () => console.log(`SECRETO 21 listo en puerto ${PORT}`));