const { createUserService, loginService, getUserService, updateUserService } = require('../services/userService');

const createUser = async (req, res) => {
  const { name, email, password } = req.body;
  const data = await createUserService(name, email, password);
  return res.status(200).json(data)
}

const handleLogin = async (req, res) => {
  const { email, password } = req.body;
  const data = await loginService(email, password);

  return res.status(200).json(data)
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
      id: user._id,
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
  createUser, handleLogin, getUser, getAccount, updateUser
}
