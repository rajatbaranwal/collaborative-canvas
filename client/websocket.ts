// client/websocket.ts
export function createSocket() {
  // @ts-ignore
  const ioClient = (window as any).io;
  const socket = ioClient();

  return socket;
}
