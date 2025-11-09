// server/server.ts
import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import { rooms } from "./rooms";
const app = express();
app.use(cors());
app.use(express.static("client"));
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const ROOM = "default";
io.on("connection", (socket) => {
    const userId = socket.id;
    const state = rooms.get(ROOM);
    socket.join(ROOM);
    // Send existing drawing history to new user
    socket.emit("bootstrap", {
        userId,
        history: state.all(),
    });
    // Start stroke
    socket.on("stroke:begin", (op) => {
        state.add(op);
        socket.to(ROOM).emit("stroke:begin", op);
    });
    // Stroke points
    socket.on("stroke:point", ({ id, point }) => {
        const ops = state.all();
        const s = ops.find((o) => o.id === id);
        if (s)
            s.points.push(point);
        socket.to(ROOM).emit("stroke:point", { id, point });
    });
    // End stroke
    socket.on("stroke:end", ({ id, point }) => {
        const ops = state.all();
        const s = ops.find((o) => o.id === id);
        if (s)
            s.points.push(point);
        socket.to(ROOM).emit("stroke:end", { id, point });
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
server.listen(PORT, () => console.log(`Server running → http://localhost:${PORT}`));
//# sourceMappingURL=server.js.map