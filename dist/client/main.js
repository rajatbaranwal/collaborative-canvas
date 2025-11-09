"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// client/main.ts
const websocket_1 = require("./websocket");
const canvas_1 = require("./canvas");
const brushPreview = document.getElementById("brushPreview");
const canvas = document.getElementById("board");
const colorInput = document.getElementById("color");
const widthInput = document.getElementById("width");
const undoBtn = document.getElementById("undo");
const redoBtn = document.getElementById("redo");
const onlineCount = document.getElementById("onlineCount");
const socket = (0, websocket_1.createSocket)();
const canvasAPI = (0, canvas_1.setupCanvas)(canvas, {
    getColor: () => colorInput.value,
    getWidth: () => parseInt(widthInput.value, 10),
    onSend: (event) => socket.emit(event.type, event),
});
canvas.addEventListener("pointermove", (e) => {
    const size = parseInt(widthInput.value, 10);
    brushPreview.style.width = size + "px";
    brushPreview.style.height = size + "px";
    brushPreview.style.borderColor = colorInput.value;
    brushPreview.style.left = e.clientX + "px";
    brushPreview.style.top = e.clientY + "px";
});
// Update brush preview on color change
colorInput.addEventListener("input", () => {
    brushPreview.style.borderColor = colorInput.value;
});
// Update brush preview size on width change
widthInput.addEventListener("input", () => {
    const size = parseInt(widthInput.value, 10);
    brushPreview.style.width = size + "px";
    brushPreview.style.height = size + "px";
});
// Bootstrap initial data
socket.on("bootstrap", (data) => {
    data.history.forEach((stroke) => canvasAPI.applyRemoteBegin(stroke));
});
// Remote strokes
socket.on("stroke:begin", (stroke) => canvasAPI.applyRemoteBegin(stroke));
socket.on("stroke:point", (payload) => canvasAPI.applyRemotePoint(payload));
socket.on("stroke:end", () => {
    /* nothing needed */
});
// Undo/Redo
socket.on("undo", (id) => canvasAPI.applyUndo(id));
socket.on("redo", (stroke) => canvasAPI.applyRedo(stroke));
undoBtn.onclick = () => socket.emit("undo");
redoBtn.onclick = () => socket.emit("redo");
// Live remote cursors
window.addEventListener("pointermove", (e) => {
    socket.emit("cursor:move", { x: e.clientX, y: e.clientY });
});
socket.on("cursor:move", (payload) => canvasAPI.updateCursor(payload));
// Online presence display
socket.on("connect", () => {
    onlineCount.textContent = "online";
});
//# sourceMappingURL=main.js.map