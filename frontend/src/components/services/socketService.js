// src/services/socketService.js
import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
  }

  connect() {
    if (this.socket) return;

    this.socket = io('http://localhost:5000', {
      transports: ['websocket', 'polling'],
      autoConnect: true
    });

    this.socket.on('connect', () => {
      console.log('✅ Connected to server:', this.socket.id);
      this.isConnected = true;
      
      // Authenticate with token
      const token = localStorage.getItem('token');
      if (token) {
        this.socket.emit('user_connected', token);
      }
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Disconnected from server');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.log('❌ Connection error:', error);
      this.isConnected = false;
    });

    return this.socket;
  }

  // Message methods
  sendMessage(messageData) {
    if (this.socket && this.isConnected) {
      this.socket.emit('send_message', messageData);
    } else {
      console.error('Socket not connected');
    }
  }

  sendVoiceMessage(voiceData) {
    if (this.socket && this.isConnected) {
      this.socket.emit('send_voice_message', voiceData);
    } else {
      console.error('Socket not connected');
    }
  }

  // Typing methods
  startTyping(data) {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing_start', data);
    }
  }

  stopTyping(data) {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing_stop', data);
    }
  }

  // Listeners
  onReceiveMessage(callback) {
    if (this.socket) {
      this.socket.on('receive_message', callback);
    }
  }

  onReceiveVoiceMessage(callback) {
    if (this.socket) {
      this.socket.on('receive_voice_message', callback);
    }
  }

  onMessageSent(callback) {
    if (this.socket) {
      this.socket.on('message_sent', callback);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }
}

export default new SocketService();