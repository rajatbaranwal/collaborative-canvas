// client/websocket.ts
export function createSocket() {
    // @ts-ignore
    const ioClient = window.io;
    const socket = ioClient();
    return socket;
}
