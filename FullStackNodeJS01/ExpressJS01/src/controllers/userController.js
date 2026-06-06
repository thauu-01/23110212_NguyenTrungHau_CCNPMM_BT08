const { createUserService, loginService, getUserService, updateUserService } = require('../services/userService');

const jwt = require('jsonwebtoken');

const createUser = async (req, res) => {
  const { name, email, password } = req.body;
  const data = await createUserService(name, email, password);
  return res.status(200).json(data)
}

const handleLogin = async (req, res) => {
  const { email, password } = req.body;
  const data = await loginService(email, password);

  if (data && data.refresh_token) {
    res.cookie('refresh_token', data.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
    delete data.refresh_token; // don't expose refresh token to javascript response body
  }

  return res.status(200).json(data)
}

const handleRefreshToken = async (req, res) => {
  const refreshToken = req.cookies?.refresh_token;
  if (!refreshToken) {
    return res.status(401).json({ EC: -1, EM: "Refresh token is missing" });
  }
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    const payload = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role
    };
    const access_token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
    return res.status(200).json({
      EC: 0,
      access_token,
      user: payload
    });
  } catch (error) {
    return res.status(401).json({ EC: -2, EM: "Invalid or expired refresh token" });
  }
}

const handleLogout = async (req, res) => {
  res.clearCookie('refresh_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  });
  return res.status(200).json({
    EC: 0,
    EM: "Logged out successfully"
  });
}

const getUser = async (req, res) => {
  const data = await getUserService();
  return res.status(200).json(data)
}

const getAccount = async (req, res) => {
  try {
    const User = require('../models/user');
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.status(200).json({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role
    });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
}

const updateUser = async (req, res) => {
  const userId = req.user.id;
  const { name } = req.body;
  if (!name) return res.status(400).json({ EC: 1, EM: "Name is required" });
  const data = await updateUserService(userId, name);
  return res.status(200).json(data);
}

module.exports = {
  createUser, handleLogin, getUser, getAccount, updateUser, handleRefreshToken, handleLogout
}
