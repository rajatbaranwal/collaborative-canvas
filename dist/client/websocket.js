"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSocket = createSocket;
// client/websocket.ts
function createSocket() {
    // @ts-ignore
    const ioClient = window.io;
    const socket = ioClient();
    return socket;
}
//# sourceMappingURL=websocket.js.map