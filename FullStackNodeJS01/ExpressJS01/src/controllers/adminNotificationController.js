const {
  getAdminNotificationsService,
  markAllAdminNotificationsAsReadService,
  getAdminStatsService
} = require('../services/adminNotificationService');

const getAdminNotifications = async (req, res) => {
  const result = await getAdminNotificationsService();
  return res.status(200).json(result);
};

const markAllAdminNotificationsAsRead = async (req, res) => {
  const result = await markAllAdminNotificationsAsReadService();
  return res.status(200).json(result);
};

const getAdminStats = async (req, res) => {
  const result = await getAdminStatsService();
  return res.status(200).json(result);
};

module.exports = {
  getAdminNotifications,
  markAllAdminNotificationsAsRead,
  getAdminStats
};
