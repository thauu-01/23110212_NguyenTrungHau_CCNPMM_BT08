const Notification = require('../models/notification');

// Get all notifications of current user
const getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(50); // limit to 50 recent notifications
    return res.status(200).json({ EC: 0, EM: 'Success', DT: notifications });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ EC: -1, EM: 'Lỗi khi lấy danh sách thông báo', DT: null });
  }
};

// Mark single notification as read
const markAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const notification = await Notification.findOneAndUpdate(
      { _id: id, userId },
      { isRead: true },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ EC: -1, EM: 'Không tìm thấy thông báo', DT: null });
    }
    return res.status(200).json({ EC: 0, EM: 'Đã đánh dấu đã đọc', DT: notification });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ EC: -1, EM: 'Lỗi khi cập nhật trạng thái thông báo', DT: null });
  }
};

// Mark all notifications of current user as read
const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    await Notification.updateMany({ userId, isRead: false }, { isRead: true });
    return res.status(200).json({ EC: 0, EM: 'Đã đánh dấu tất cả là đã đọc', DT: null });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ EC: -1, EM: 'Lỗi khi cập nhật tất cả thông báo', DT: null });
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};
