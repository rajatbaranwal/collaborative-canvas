export class DrawingState {
    constructor() {
        this.ops = [];
        this.undone = [];
    }
    add(op) {
        this.ops.push(op);
        this.undone = [];
    }
    all() {
        return this.ops.slice();
    }
    undo() {
        const op = this.ops.pop();
        if (op)
            this.undone.push(op);
        return op;
    }
    redo() {
        const op = this.undone.pop();
        if (op)
            this.ops.push(op);
        return op;
    }
}
//# sourceMappingURL=drawing-state.js.map