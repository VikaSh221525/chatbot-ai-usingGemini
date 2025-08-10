require('dotenv').config();

const { createServer } = require("http");
const { Server } = require("socket.io");
const app = require("./src/app");
const generateResponse = require('./src/services/ai.service');
const { FunctionResponse } = require('@google/genai');
const { text } = require('stream/consumers');


const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors:{
    origin: "http://localhost:5173"
  }
});

const chatHistory = []

io.on("connection", (socket) => {
  console.log('A user connected');
  socket.on("disconnect", (socket)=>{
    console.log('disconnected');
  })

  socket.on('aimessage', async (data)=>{
    chatHistory.push({
      role: 'user',
      parts: [{text: data}]
    })
    const response = await generateResponse(chatHistory);

    chatHistory.push({
      role: 'model',
      parts: [{text: response}]
    })
    socket.emit('aimessage-response', {response})
  })
  
});

httpServer.listen(3000, ()=>console.log('server is running on port 3000')
);