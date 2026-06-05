const bcrypt = require('bcrypt');
const { User } = require('../models');

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ success: false, message: 'Username and password are required.' });

    const user = await User.findOne({ where: { User_Name: username } });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    const match = await bcrypt.compare(password, user.Password);
    if (!match) return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    req.session.userId   = user.UserID;
    req.session.username = user.User_Name;
    req.session.role     = user.Role;

    res.json({ success: true, message: 'Logged in successfully.', user: { id: user.UserID, username: user.User_Name, role: user.Role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST /api/auth/logout
const logout = (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ success: false, message: 'Logout failed.' });
    res.clearCookie('connect.sid');
    res.json({ success: true, message: 'Logged out.' });
  });
};

// GET /api/auth/me
const me = (req, res) => {
  if (!req.session.userId)
    return res.status(401).json({ success: false, message: 'Not authenticated.' });
  res.json({ success: true, user: { id: req.session.userId, username: req.session.username, role: req.session.role } });
};

// POST /api/auth/register  (admin only)
const register = async (req, res) => {
  try {
    const { username, password, role } = req.body;
    if (!username || !password)
      return res.status(400).json({ success: false, message: 'Username and password required.' });

    const exists = await User.findOne({ where: { User_Name: username } });
    if (exists) return res.status(409).json({ success: false, message: 'Username already exists.' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ User_Name: username, Password: hashed, Role: role || 'staff' });
    res.status(201).json({ success: true, message: 'User created.', user: { id: user.UserID, username: user.User_Name, role: user.Role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// GET /api/auth/users  (admin only)
const getUsers = async (req, res) => {
  try {
    const users = await User.findAll({ attributes: ['UserID', 'User_Name', 'Role', 'CreatedAt'] });
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// DELETE /api/auth/users/:id  (admin only)
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (parseInt(id) === req.session.userId)
      return res.status(400).json({ success: false, message: 'Cannot delete yourself.' });
    await User.destroy({ where: { UserID: id } });
    res.json({ success: true, message: 'User deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { login, logout, me, register, getUsers, deleteUser };
