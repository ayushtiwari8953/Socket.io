const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let users = {};

io.on("connection", (socket) => {

  socket.on("join", ({ username, room }) => {
    socket.username = username;
    socket.room = room;

    users[socket.id] = username;

    socket.join(room);

    socket.to(room).emit("notification", `${username} joined the chat 👋`);

    io.to(room).emit("userCount", getUserCount(room));
  });

  socket.on("chat", (msg) => {
    io.to(socket.room).emit("chat", {
      user: socket.username,
      message: msg
    });
  });

  socket.on("typing", (status) => {
    socket.to(socket.room).emit("typing", {
      user: socket.username,
      status
    });
  });

  socket.on("disconnect", () => {
    if (socket.username) {
      socket.to(socket.room).emit("notification", `${socket.username} left the chat 👋`);
      delete users[socket.id];
      io.to(socket.room).emit("userCount", getUserCount(socket.room));
    }
  });

});

function getUserCount(room) {
  const roomSockets = io.sockets.adapter.rooms.get(room);
  return roomSockets ? roomSockets.size : 0;
}

server.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});