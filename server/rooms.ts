// server/rooms.ts
import { DrawingState } from "./drawing-state";

class Rooms {
  private roomMap = new Map<string, DrawingState>();

  get(roomId: string) {
    if (!this.roomMap.has(roomId)) {
      this.roomMap.set(roomId, new DrawingState());
    }
    return this.roomMap.get(roomId)!;
  }
}

export const rooms = new Rooms();
