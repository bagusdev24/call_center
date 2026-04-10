const WebSocket = require("ws");
const { v4: uuidv4 } = require("uuid");
const RoomManager = require("./roomManager");

const wss = new WebSocket.Server({ port: 3000 });
const roomManager = new RoomManager();

console.log("🚀 Signaling server running on port 3000");

wss.on("connection", (ws) => {
  const clientId = uuidv4();
  ws.id = clientId;

  console.log(`Client connected: ${clientId}`);

  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message);

      switch (data.type) {
        case "join":
          roomManager.joinRoom(data.roomId, ws);
          break;

        case "offer":
        case "answer":
        case "ice-candidate":
         roomManager.broadcastToRoom(data.roomId, ws, {
          ...data,
          from: ws.userId,
          role: ws.role
         });
          break;

        case "leave":
          roomManager.leaveRoom(data.roomId, ws);
          break;
      }
    } catch (err) {
      console.error("Invalid message:", err);
    }
  });

  ws.on("close", () => {
    console.log(`Client disconnected: ${clientId}`);
    roomManager.removeClient(ws);
  });
});