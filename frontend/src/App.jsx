import React, { useEffect, useState } from "react";

const App = () => {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [room, setRoom] = useState("");
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [type, setType] = useState("");
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080");
    setSocket(ws);

    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (data.type === "chat") {
        setMessages((prev) => [
          ...prev,
          {
            text: data.payload.message,
            sender: data.payload.username,
            image: data.payload.image || null,
          },
        ]);
      }
    };

    return () => ws.close();
  }, []);

  const joinRoom = () => {
    if (!room.trim() || !username.trim()) return;

    socket.send(
      JSON.stringify({
        type: "join",
        payload: { roomId: room, username },
      })
    );
    setJoined(true);
  };

  const sendMessage = () => {
    if (!type.trim() && !imageFile) return;

    const reader = new FileReader();

    reader.onload = () => {
      const imageData = reader.result;

      socket.send(
        JSON.stringify({
          type: "chat",
          payload: {
            message: type,
            username,
            image: imageData || null,
          },
        })
      );

      setMessages((prev) => [
        ...prev,
        { text: type, sender: username, image: imageData || null },
      ]);

      setType("");
      setImageFile(null);
    };

    if (imageFile) {
      reader.readAsDataURL(imageFile);
    } else {
      reader.onload(); // directly call if no image
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 text-white">
      {!joined ? (
        <div className="flex flex-col items-center justify-center flex-1 space-y-4 bg-gradient-to-br from-white via-gray-100 to-gray-200 p-6 rounded-xl shadow-lg">
          <input
            type="text"
            placeholder="Enter username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="p-3 rounded-lg text-black w-72 focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            placeholder="Enter room name"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            className="p-3 rounded-lg text-black w-72 focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={joinRoom}
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-purple-500 hover:to-blue-500 rounded-lg font-semibold shadow-md"
          >
            Join Room
          </button>
        </div>
      ) : (
        <>
          {/* Chat Header */}
          <div className="p-4 bg-gradient-to-r from-purple-600 via-pink-500 to-red-500 shadow-md text-white rounded-b-xl">
            <h1 className="text-xl font-semibold">Room: {room}</h1>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col space-y-3">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`max-w-xs p-3 rounded-lg shadow-md ${
                  msg.sender === username
                    ? "bg-gradient-to-r from-blue-500 to-green-400 self-end text-right"
                    : "bg-gradient-to-r from-gray-600 via-gray-500 to-gray-400 self-start text-left"
                }`}
              >
                <span className="font-bold text-sm">
                  {msg.sender !== username ? msg.sender + ": " : ""}
                </span>
                {msg.text && <p>{msg.text}</p>}
                {msg.image && (
                  <img
                    src={msg.image}
                    alt="sent"
                    className="mt-2 rounded-lg max-h-60 object-contain border border-white"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Input */}
          <div className="bg-gradient-to-r from-gray-800 via-gray-700 to-gray-600 p-4 flex items-center space-x-2 rounded-t-xl">
            <input
              type="text"
              placeholder="Type a message..."
              value={type}
              onChange={(e) => setType(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              className="flex-1 p-3 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
              className="text-sm text-white"
            />
            <button
              onClick={sendMessage}
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-purple-500 hover:to-blue-500 rounded-lg font-medium shadow-md"
            >
              Send
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default App;
