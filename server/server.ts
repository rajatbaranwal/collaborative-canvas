// server/server.ts
import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import { rooms } from "./rooms";
import type { Stroke } from "../shared/types";

const app = express();
app.use(cors());

// Serve HTML & CSS
app.use(express.static("client"));

// Serve compiled JS output
app.use(express.static("client-dist/client"));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const ROOM = "default";

io.on("connection", (socket) => {
  const userId = socket.id;
  const state = rooms.get(ROOM);

  socket.join(ROOM);

  // Send full drawing history to new client
  socket.emit("bootstrap", {
    userId,
    history: state.all(),
  });

  // Start stroke
  socket.on("stroke:begin", (stroke: Stroke) => {
    state.add(stroke);
    socket.to(ROOM).emit("stroke:begin", stroke);
  });

  // Stroke points
  socket.on("stroke:point", ({ id, point }) => {
    const s = state.all().find((o) => o.id === id);
    if (s) s.points.push(point);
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
    if (removed) io.to(ROOM).emit("undo", removed.id);
  });

  // Redo
  socket.on("redo", () => {
    const readded = state.redo();
    if (readded) io.to(ROOM).emit("redo", readded);
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`✅ Server running → http://localhost:${PORT}`);
});
