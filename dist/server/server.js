"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// server/server.ts
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const cors_1 = __importDefault(require("cors"));
const socket_io_1 = require("socket.io");
const rooms_1 = require("./rooms");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
// Serve HTML & CSS
app.use(express_1.default.static("client"));
// Serve compiled JS output
app.use(express_1.default.static("client-dist/client"));
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, { cors: { origin: "*" } });
const ROOM = "default";
io.on("connection", (socket) => {
    const userId = socket.id;
    const state = rooms_1.rooms.get(ROOM);
    socket.join(ROOM);
    // Send full drawing history to new client
    socket.emit("bootstrap", {
        userId,
        history: state.all(),
    });
    // Start stroke
    socket.on("stroke:begin", (stroke) => {
        state.add(stroke);
        socket.to(ROOM).emit("stroke:begin", stroke);
    });
    // Stroke points
    socket.on("stroke:point", ({ id, point }) => {
        const s = state.all().find((o) => o.id === id);
        if (s)
            s.points.push(point);
        socket.to(ROOM).emit("stroke:point", { id, point });
    });
    // End stroke
    socket.on("stroke:end", ({ id }) => {
        socket.to(ROOM).emit("stroke:end", { id });
    });
    // ✅ Erase stroke
    socket.on("erase", ({ id }) => {
        const removed = state.erase(id);
        if (removed) {
            io.to(ROOM).emit("erase", { id }); // broadcast erase event
        }
    });
    // Undo
    socket.on("undo", () => {
        const removed = state.undo();
        if (removed)
            io.to(ROOM).emit("undo", removed.id);
    });
    // Redo
    socket.on("redo", () => {
        const readded = state.redo();
        if (readded)
            io.to(ROOM).emit("redo", readded);
    });
});
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`✅ Server running → http://localhost:${PORT}`);
});
