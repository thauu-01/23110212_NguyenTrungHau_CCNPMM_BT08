const User = require('../models/user');

// Middleware to check if the authenticated user is an admin
const adminAuth = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ EC: -1, EM: 'Chưa đăng nhập', DT: null });
  }
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role?.toLowerCase() !== 'admin') {
      return res.status(403).json({ EC: -1, EM: 'Bạn không có quyền truy cập tính năng này', DT: null });
    }
    next();
  } catch (error) {
    return res.status(500).json({ EC: -1, EM: 'Lỗi hệ thống', DT: null });
  }
};

module.exports = adminAuth;

