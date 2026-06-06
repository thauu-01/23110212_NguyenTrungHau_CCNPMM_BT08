const Message = require('../models/message');
const User = require('../models/user');

const getChatHistory = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const currentUserRole = req.user.role;
    
    // For admin, check if a specific userId was requested in query params
    let targetUserId = currentUserId;
    if (currentUserRole === 'admin' && req.query.userId) {
      targetUserId = req.query.userId;
    }

    // Fetch messages where sender or receiver is the target user
    const messages = await Message.find({
      $or: [
        { sender: targetUserId },
        { receiver: targetUserId }
      ]
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      EC: 0,
      DT: messages,
      EM: "Success"
    });
  } catch (error) {
    console.error('getChatHistory error:', error);
    return res.status(500).json({
      EC: -1,
      DT: null,
      EM: "Error fetching chat history"
    });
  }
};

const getChatUsers = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ EC: 1, EM: "Access Denied" });
    }

    // Get unique users who have sent a message
    // We want to group by sender (only if role is user)
    const activeChats = await Message.aggregate([
      { $match: { senderRole: 'user' } },
      { 
        $group: { 
          _id: '$sender',
          senderName: { $first: '$senderName' },
          lastMessage: { $last: '$content' },
          lastMessageAt: { $last: '$createdAt' }
        }
      },
      { $sort: { lastMessageAt: -1 } }
    ]);

    // Populate user email if available
    const populatedChats = await Promise.all(activeChats.map(async (chat) => {
      const user = await User.findById(chat._id).select('email name');
      return {
        userId: chat._id,
        name: user ? user.name : chat.senderName,
        email: user ? user.email : '',
        lastMessage: chat.lastMessage,
        lastMessageAt: chat.lastMessageAt
      };
    }));

    return res.status(200).json({
      EC: 0,
      DT: populatedChats,
      EM: "Success"
    });
  } catch (error) {
    console.error('getChatUsers error:', error);
    return res.status(500).json({
      EC: -1,
      DT: null,
      EM: "Error fetching active chat users"
    });
  }
};

module.exports = {
  getChatHistory,
  getChatUsers
};
