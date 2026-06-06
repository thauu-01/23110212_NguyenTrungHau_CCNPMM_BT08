require('dotenv').config();
const express = require('express');
const configViewEngine = require('./config/viewEngine');
const apiRoutes = require('./routes/api');
const connection = require('./config/database');
const { getHomepage } = require('./controllers/homeController');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const port = process.env.PORT || 8888;

app.use(cors({
    origin: 'http://localhost:5173', // Vite's default dev server port
    credentials: true
}));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
configViewEngine(app);

const webAPI = express.Router();
webAPI.get("/", getHomepage);
app.use('/', webAPI);
app.use('/v1/api/', apiRoutes);

const { startOrderCron } = require('./cron/orderCron');

// Setup HTTP server and Socket.io
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  }
});

// Share io instance in express app
app.set('io', io);

io.on('connection', (socket) => {
  console.log('>>> A socket client connected:', socket.id);

  socket.on('join', (roomName) => {
    socket.join(roomName);
    console.log(`>>> Client ${socket.id} joined room: ${roomName}`);
  });

  // Admin joins a shared room so they receive all user messages
  socket.on('join_admin', () => {
    socket.join('admin_room');
    console.log(`>>> Admin ${socket.id} joined admin_room`);
  });

  socket.on('send_message', async (data) => {
    try {
      const Message = require('./models/message');
      const newMessage = await Message.create({
        sender: data.senderId,
        senderName: data.senderName,
        senderRole: data.senderRole,
        receiver: data.receiverId || null,
        content: data.content
      });

      const messageData = {
        _id: newMessage._id,
        sender: newMessage.sender,
        senderName: newMessage.senderName,
        senderRole: newMessage.senderRole,
        receiver: newMessage.receiver,
        content: newMessage.content,
        createdAt: newMessage.createdAt
      };

      // User sends to admin
      if (data.senderRole === 'user') {
        io.to(data.senderId).emit('receive_message', messageData); // Echo back to sender user
        io.to('admin_room').emit('receive_message', messageData);  // Push to all admin feeds
        io.to('admin_room').emit('receive_message_admin', messageData); // Update admin sidebar
      } 
      // Admin sends to user
      else if (data.senderRole === 'admin' && data.receiverId) {
        io.to(data.receiverId).emit('receive_message', messageData); // Deliver to target user
        io.to('admin_room').emit('receive_message', messageData);      // Echo to admin feeds (dedup in frontend)
        io.to('admin_room').emit('receive_message_admin', messageData); // Sync sidebar of all admins
      }
    } catch (error) {
      console.error('>>> Error in socket message handler:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('>>> A socket client disconnected:', socket.id);
  });
});

(async () => {
    try {
        await connection();
        startOrderCron();
        server.listen(port, () => {
            console.log(`Backend Nodejs App listening on port ${port} with Socket.io`);
        })
    } catch (error) {
        console.log(">>> Error connect to DB: ", error);
    }
})()