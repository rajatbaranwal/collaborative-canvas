"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DrawingState = void 0;
class DrawingState {
    constructor() {
        this.history = [];
        this.undone = [];
    }
    all() {
        return this.history;
    }
    add(stroke) {
        this.history.push(stroke);
        this.undone = []; // clear redo history
    }
    undo() {
        const removed = this.history.pop();
        if (removed) {
            this.undone.push(removed);
            return removed;
        }
        return null;
    }
    redo() {
        const restored = this.undone.pop();
        if (restored) {
            this.history.push(restored);
            return restored;
        }
        return null;
    }
    // ✅ NEW: Erase a specific stroke (used by eraser tool)
    erase(id) {
        const index = this.history.findIndex((s) => s.id === id);
        if (index !== -1) {
            const [removed] = this.history.splice(index, 1);
            this.undone.push(removed); // allow undo restore
            return removed;
        }
        return null;
    }
}
exports.DrawingState = DrawingState;
