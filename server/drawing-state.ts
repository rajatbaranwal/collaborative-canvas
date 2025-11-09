import type { Stroke } from "../shared/types";

export class DrawingState {
  private history: Stroke[] = [];
  private undone: Stroke[] = [];

  all() {
    return this.history;
  }

  add(stroke: Stroke) {
    this.history.push(stroke);
    this.undone = []; // clear redo history
  }

  undo(): Stroke | null {
    const removed = this.history.pop();
    if (removed) {
      this.undone.push(removed);
      return removed;
    }
    return null;
  }

  redo(): Stroke | null {
    const restored = this.undone.pop();
    if (restored) {
      this.history.push(restored);
      return restored;
    }
    return null;
  }

  // ✅ NEW: Erase a specific stroke (used by eraser tool)
  erase(id: string): Stroke | null {
    const index = this.history.findIndex((s) => s.id === id);
    if (index !== -1) {
      const [removed] = this.history.splice(index, 1);
      this.undone.push(removed); // allow undo restore
      return removed;
    }
    return null;
  }
}
