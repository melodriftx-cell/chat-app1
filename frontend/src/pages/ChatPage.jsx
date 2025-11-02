import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import api from "../api";

const socketURL = import.meta.env.VITE_API_BASE;

export default function ChatPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("Group Chat");
  const socketRef = useRef(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (!savedUser) return navigate("/");

    const parsedUser = JSON.parse(savedUser);
    setUser(parsedUser);

    const socket = io(socketURL, {
      query: { username: parsedUser.username },
      transports: ["websocket"]
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join", parsedUser.username);
    });

    socket.on("online-users", (list) => {
      setUsers(list.filter((u) => u !== parsedUser.username));
    });

    socket.on("group-message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on("private-message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.disconnect();
    };
  }, [navigate]);

  const sendMessage = () => {
    if (!message.trim()) return;

    const msg = {
      from: user.username,
      to: selectedUser,
      text: message,
      time: new Date().toLocaleTimeString()
    };

    if (selectedUser === "Group Chat") {
      socketRef.current.emit("group-message", msg);
    } else {
      socketRef.current.emit("private-message", msg);
    }

    setMessages((prev) => [...prev, msg]);
    setMessage("");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-md flex flex-col">
        <div className="p-4 border-b text-center font-bold text-xl text-blue-600">
          {user?.username}
        </div>

        <div className="p-4 border-b">
          <button
            onClick={handleLogout}
            className="w-full bg-red-500 text-white rounded py-2 hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <h3 className="font-semibold mb-2">Online Users</h3>
          <button
            onClick={() => setSelectedUser("Group Chat")}
            className={`block w-full text-left px-3 py-2 rounded mb-1 ${
              selectedUser === "Group Chat"
                ? "bg-blue-500 text-white"
                : "hover:bg-gray-100"
            }`}
          >
            Group Chat
          </button>

          {users.map((u) => (
            <button
              key={u}
              onClick={() => setSelectedUser(u)}
              className={`block w-full text-left px-3 py-2 rounded mb-1 ${
                selectedUser === u
                  ? "bg-blue-500 text-white"
                  : "hover:bg-gray-100"
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b bg-white flex justify-between items-center">
          <h2 className="font-semibold text-lg">{selectedUser}</h2>
          <button
            onClick={() => alert("Call feature coming soon!")}
            className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
          >
            Call
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`mb-2 ${
                msg.from === user.username ? "text-right" : "text-left"
              }`}
            >
              <p
                className={`inline-block px-3 py-2 rounded-xl ${
                  msg.from === user.username
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200"
                }`}
              >
                <strong>{msg.from}</strong>: {msg.text}
                <br />
                <span className="text-xs text-gray-500">{msg.time}</span>
              </p>
            </div>
          ))}
        </div>

        <div className="p-4 border-t bg-white flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 border p-2 rounded"
          />
          <button
            onClick={sendMessage}
            className="bg-blue-500 text-white px-4 rounded hover:bg-blue-600"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
