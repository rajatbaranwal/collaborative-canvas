import { createSocket } from "./websocket.js";
import { setupCanvas } from "./canvas.js";
const brushPreview = document.getElementById("brushPreview");
const canvas = document.getElementById("board");
const colorInput = document.getElementById("color");
const widthInput = document.getElementById("width");
const undoBtn = document.getElementById("undo");
const redoBtn = document.getElementById("redo");
const eraserBtn = document.getElementById("eraser");
const onlineCount = document.getElementById("onlineCount");
let erasing = false;
eraserBtn.onclick = () => {
    erasing = !erasing;
    eraserBtn.style.background = erasing ? "#ddd" : "";
};
const socket = createSocket();
let canvasAPI = null;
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
socket.on("bootstrap", ({ userId, history }) => {
    canvasAPI = setupCanvas(canvas, {
        userId,
        isErasing: () => erasing,
        getColor: () => colorInput.value,
        getWidth: () => parseInt(widthInput.value, 10),
        getEraserWidth: () => parseInt(document.getElementById("eraserSize").value, 10),
        onSend: (event) => {
            if (event.type === "stroke:begin") {
                socket.emit("stroke:begin", event.stroke);
            }
            else if (event.type === "stroke:point") {
                socket.emit("stroke:point", { id: event.id, point: event.point });
            }
            else if (event.type === "stroke:end") {
                socket.emit("stroke:end", { id: event.id });
            }
            else if (event.type === "erase") {
                socket.emit("erase", { id: event.id });
            }
        },
    });
    // Restore previous strokes
    history.forEach((stroke) => canvasAPI.applyRemoteBegin(stroke));
});
// Remote draw updates
socket.on("stroke:begin", (stroke) => canvasAPI?.applyRemoteBegin(stroke));
socket.on("stroke:point", (payload) => canvasAPI?.applyRemotePoint(payload));
socket.on("stroke:end", () => { });
// Undo / Redo / Erase sync
socket.on("undo", (id) => canvasAPI?.applyUndo(id));
socket.on("redo", (stroke) => canvasAPI?.applyRedo(stroke));
socket.on("erase", ({ id }) => canvasAPI?.applyErase(id));
// Buttons
undoBtn.onclick = () => socket.emit("undo");
redoBtn.onclick = () => socket.emit("redo");
// Live cursors
window.addEventListener("pointermove", (e) => {
    socket.emit("cursor:move", { x: e.clientX, y: e.clientY });
});
socket.on("cursor:move", (payload) => canvasAPI?.updateCursor(payload));
// Online presence
socket.on("connect", () => {
    onlineCount.textContent = "online";
});
