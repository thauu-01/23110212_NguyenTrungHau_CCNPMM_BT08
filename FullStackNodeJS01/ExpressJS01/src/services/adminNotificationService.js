const AdminNotification = require('../models/adminNotification');
const Order = require('../models/order');
const Review = require('../models/review');

const createAdminNotificationService = async (type, title, message, referenceId) => {
  try {
    const notif = await AdminNotification.create({ type, title, message, referenceId });
    return { EC: 0, EM: 'Notification created', DT: notif };
  } catch (error) {
    console.error(error);
    return { EC: -1, EM: 'Error creating admin notification', DT: null };
  }
};

const getAdminNotificationsService = async () => {
  try {
    const notifications = await AdminNotification.find().sort({ createdAt: -1 }).limit(100);
    const unreadCount = await AdminNotification.countDocuments({ isRead: false });
    return { EC: 0, EM: 'Success', DT: { notifications, unreadCount } };
  } catch (error) {
    console.error(error);
    return { EC: -1, EM: 'Error fetching notifications', DT: null };
  }
};

const markAllAdminNotificationsAsReadService = async () => {
  try {
    await AdminNotification.updateMany({ isRead: false }, { isRead: true });
    return { EC: 0, EM: 'Success', DT: null };
  } catch (error) {
    console.error(error);
    return { EC: -1, EM: 'Error marking all read', DT: null };
  }
};

const getAdminStatsService = async () => {
  try {
    const newOrders = await Order.countDocuments({ status: 1 });
    const cancelRequests = await Order.countDocuments({ status: 7 });
    const newReviews = await Review.countDocuments({ createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } });
    
    return {
      EC: 0,
      EM: 'Success',
      DT: {
        newOrders,
        cancelRequests,
        newReviews
      }
    };
  } catch (error) {
    console.error(error);
    return { EC: -1, EM: 'Error getting stats', DT: null };
  }
};

module.exports = {
  createAdminNotificationService,
  getAdminNotificationsService,
  markAllAdminNotificationsAsReadService,
  getAdminStatsService
};
