import { createSocket } from "./websocket.js";
import { setupCanvas } from "./canvas.js";
import type { Stroke, Point } from "../shared/types";

const brushPreview = document.getElementById("brushPreview") as HTMLDivElement;
const canvas = document.getElementById("board") as HTMLCanvasElement;
const colorInput = document.getElementById("color") as HTMLInputElement;
const widthInput = document.getElementById("width") as HTMLInputElement;
const undoBtn = document.getElementById("undo") as HTMLButtonElement;
const redoBtn = document.getElementById("redo") as HTMLButtonElement;
const eraserBtn = document.getElementById("eraser") as HTMLButtonElement;
const onlineCount = document.getElementById("onlineCount") as HTMLElement;

let erasing = false;
eraserBtn.onclick = () => {
  erasing = !erasing;
  eraserBtn.style.background = erasing ? "#ddd" : "";
};

const socket = createSocket();
let canvasAPI: ReturnType<typeof setupCanvas> | null = null;

// Brush preview follow cursor
canvas.addEventListener("pointermove", (e) => {
  const size = parseInt(widthInput.value, 10);
  brushPreview.style.width = size + "px";
  brushPreview.style.height = size + "px";
  brushPreview.style.borderColor = colorInput.value;
  brushPreview.style.left = e.clientX + "px";
  brushPreview.style.top = e.clientY + "px";
});

// Update preview on color/size change
colorInput.addEventListener("input", () => (brushPreview.style.borderColor = colorInput.value));
widthInput.addEventListener("input", () => {
  const size = parseInt(widthInput.value, 10);
  brushPreview.style.width = size + "px";
  brushPreview.style.height = size + "px";
});

// ✅ Setup canvas only after we receive our userId
socket.on("bootstrap", ({ userId, history }: { userId: string; history: Stroke[] }) => {
  canvasAPI = setupCanvas(canvas, {
    userId,
    isErasing: () => erasing,
    getColor: () => colorInput.value,
    getWidth: () => parseInt(widthInput.value, 10),
    getEraserWidth: () => parseInt(document.getElementById("eraserSize").value, 10),


    onSend: (event) => {
      if (event.type === "stroke:begin") {
        socket.emit("stroke:begin", event.stroke);
      } else if (event.type === "stroke:point") {
        socket.emit("stroke:point", { id: event.id, point: event.point });
      } else if (event.type === "stroke:end") {
        socket.emit("stroke:end", { id: event.id });
      } else if (event.type === "erase") {
        socket.emit("erase", { id: event.id });
      }
    },
  });

  // Restore previous strokes
  history.forEach((stroke) => canvasAPI!.applyRemoteBegin(stroke));
});

// Remote draw updates
socket.on("stroke:begin", (stroke: Stroke) => canvasAPI?.applyRemoteBegin(stroke));
socket.on("stroke:point", (payload: { id: string; point: Point }) => canvasAPI?.applyRemotePoint(payload));
socket.on("stroke:end", () => {});

// Undo / Redo / Erase sync
socket.on("undo", (id: string) => canvasAPI?.applyUndo(id));
socket.on("redo", (stroke: Stroke) => canvasAPI?.applyRedo(stroke));
socket.on("erase", ({ id }: { id: string }) => canvasAPI?.applyErase(id));


// Buttons
undoBtn.onclick = () => socket.emit("undo");
redoBtn.onclick = () => socket.emit("redo");

// Live cursors
window.addEventListener("pointermove", (e) => {
  socket.emit("cursor:move", { x: e.clientX, y: e.clientY });
});
socket.on("cursor:move", (payload: { userId: string; x: number; y: number }) =>
  canvasAPI?.updateCursor(payload)
);

// Online presence
socket.on("connect", () => {
  onlineCount.textContent = "online";
});
