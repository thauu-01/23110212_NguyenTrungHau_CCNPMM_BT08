import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';

export let socket = null;

let currentUserId = null;
let currentUserRole = null;

/** Emit join events for the current user */
const emitJoinEvents = () => {
  if (!socket || !socket.connected) return;
  if (currentUserId) {
    socket.emit('join', currentUserId);
    console.log('>>> Socket joined room:', currentUserId);
  }
  if (currentUserRole === 'admin') {
    socket.emit('join_admin');
    console.log('>>> Admin joined admin_room');
  }
};

export const connectSocket = (userId, role = 'user') => {
  // Guard: do not proceed with empty userId
  if (!userId) {
    console.warn('>>> connectSocket called with empty userId, skipping');
    return socket;
  }

  currentUserId = userId;
  currentUserRole = role;

  if (socket) {
    // Socket already exists — just (re)join the rooms
    if (socket.connected) {
      emitJoinEvents();
    }
    // If not connected yet, the 'connect' handler will call emitJoinEvents
    if (!socket.connected) {
      socket.connect();
    }
    return socket;
  }

  // First time: create the socket
  socket = io(SOCKET_URL, {
    autoConnect: true,
    withCredentials: true,
    transports: ['websocket', 'polling']
  });

  socket.on('connect', () => {
    console.log('>>> Socket connected successfully with ID:', socket.id);
    emitJoinEvents();
  });

  // Re-join rooms after reconnect (e.g., server restart)
  socket.on('reconnect', () => {
    console.log('>>> Socket reconnected, re-joining rooms');
    emitJoinEvents();
  });

  socket.on('disconnect', (reason) => {
    console.log('>>> Socket disconnected:', reason);
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    currentUserId = null;
    currentUserRole = null;
    console.log('>>> Socket disconnected manually');
  }
};
