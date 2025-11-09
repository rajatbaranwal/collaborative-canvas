"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rooms = void 0;
// server/rooms.ts
const drawing_state_1 = require("./drawing-state");
class Rooms {
    constructor() {
        this.roomMap = new Map();
    }
    get(roomId) {
        if (!this.roomMap.has(roomId)) {
            this.roomMap.set(roomId, new drawing_state_1.DrawingState());
        }
        return this.roomMap.get(roomId);
    }
}
exports.rooms = new Rooms();
