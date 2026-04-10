class RoomManager {
  constructor() {
    this.rooms = new Map();
  }

  joinRoom(roomId, ws) {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new Set());
    }

    this.rooms.get(roomId).add(ws);
    ws.roomId = roomId;

    console.log(`Client ${ws.id} joined room ${roomId}`);
  }

  broadcastToRoom(roomId, sender, data) {
    const clients = this.rooms.get(roomId);
    if (!clients) return;

    clients.forEach((client) => {
      if (client !== sender && client.readyState === 1) {
        client.send(JSON.stringify(data));
      }
    });
  }

  leaveRoom(roomId, ws) {
    const clients = this.rooms.get(roomId);
    if (!clients) return;

    clients.delete(ws);

    if (clients.size === 0) {
      this.rooms.delete(roomId);
    }
  }

  removeClient(ws) {
    const roomId = ws.roomId;
    if (roomId) {
      this.leaveRoom(roomId, ws);
    }
  }
}

module.exports = RoomManager;