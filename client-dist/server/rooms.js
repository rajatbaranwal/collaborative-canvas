// server/rooms.ts
import { DrawingState } from "./drawing-state";
class Rooms {
    constructor() {
        this.roomMap = new Map();
    }
    get(roomId) {
        if (!this.roomMap.has(roomId)) {
            this.roomMap.set(roomId, new DrawingState());
        }
        return this.roomMap.get(roomId);
    }
}
export const rooms = new Rooms();
//# sourceMappingURL=rooms.js.map