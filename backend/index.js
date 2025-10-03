const { WebSocketServer } = require("ws");

const wss = new WebSocketServer({ port: 8080 });

let allSockets = [];

wss.on("connection", (socket) => {
  console.log("New client connected");

  socket.on("message", (message) => {
    try {
      const parsedMessage = JSON.parse(message.toString());

      if (parsedMessage.type === "join") {
        const { roomId } = parsedMessage.payload;

        // Remove old socket if it exists
        allSockets = allSockets.filter((s) => s.socket !== socket);

        allSockets.push({ socket, room: roomId });

        console.log(`Client joined room: ${roomId}`);
      }

      if (parsedMessage.type === "chat") {
        const currentUser = allSockets.find((e) => e.socket === socket);
        if (!currentUser) return;

        const currentUserRoom = currentUser.room;

        // Broadcast message (text + image) to everyone in the same room
        allSockets.forEach((s) => {
          if (s.room === currentUserRoom && s.socket !== socket) {
            s.socket.send(
              JSON.stringify({
                type: "chat",
                payload: {
                  message: parsedMessage.payload.message,
                  username: parsedMessage.payload.username,
                  image: parsedMessage.payload.image || null,
                },
              })
            );
          }
        });
      }
    } catch (err) {
      console.error("Invalid message received:", message.toString());
    }
  });

  socket.on("close", () => {
    allSockets = allSockets.filter((s) => s.socket !== socket);
    console.log("Client disconnected");
  });
});

console.log("WebSocket server running on ws://localhost:8080");
