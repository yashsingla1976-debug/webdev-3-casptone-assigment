let ioInstance = null;

const initSocket = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    // Client joins their personal notification room
    socket.on('join_user_room', (userId) => {
      if (userId) {
        socket.join(`user_${userId}`);
        // console.log(`Socket ${socket.id} joined user_${userId}`);
      }
    });

    // Client joins a post room for live updates on comments / likes
    socket.on('join_post_room', (postId) => {
      if (postId) {
        socket.join(`post_${postId}`);
      }
    });

    socket.on('leave_post_room', (postId) => {
      if (postId) {
        socket.leave(`post_${postId}`);
      }
    });

    socket.on('disconnect', () => {
      // Clean disconnect
    });
  });
};

// Send real-time notification to a specific user
const notifyUser = (recipientId, notification) => {
  if (ioInstance && recipientId) {
    ioInstance.to(`user_${recipientId.toString()}`).emit('new_notification', notification);
  }
};

// Broadcast post like update
const emitPostLike = (postId, data) => {
  if (ioInstance && postId) {
    ioInstance.to(`post_${postId.toString()}`).emit('post_liked', data);
  }
};

// Broadcast new comment on post
const emitNewComment = (postId, comment) => {
  if (ioInstance && postId) {
    ioInstance.to(`post_${postId.toString()}`).emit('new_comment', comment);
  }
};

module.exports = {
  initSocket,
  notifyUser,
  emitPostLike,
  emitNewComment,
};
