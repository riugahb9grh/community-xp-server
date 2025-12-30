const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

let communityXP = 0;
let communityLevel = 1;
let xpToNext = 100;

function addCommunityXP(amount) {
  communityXP += amount;
  while (communityXP >= xpToNext) {
    communityXP -= xpToNext;
    communityLevel++;
    xpToNext = Math.floor(xpToNext * 1.2);
  }
}

io.on("connection", (socket) => {
  // Send current state to new player
  socket.emit("communityState", {
    communityXP,
    communityLevel,
    xpToNext
  });

  // When a player adds XP
  socket.on("addCommunityXP", (amount) => {
    addCommunityXP(amount);

    // Broadcast to ALL players
    io.emit("communityState", {
      communityXP,
      communityLevel,
      xpToNext
    });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("Server running on port", PORT);
});
