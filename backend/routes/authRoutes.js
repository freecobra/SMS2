const express = require('express');
const router  = express.Router();
const { login, logout, me, register, getUsers, deleteUser } = require('../controllers/authController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

router.post('/login',    login);
router.post('/logout',   requireAuth, logout);
router.get('/me',        requireAuth, me);
router.post('/register', requireAuth, requireAdmin, register);
router.get('/users',     requireAuth, requireAdmin, getUsers);
router.delete('/users/:id', requireAuth, requireAdmin, deleteUser);

module.exports = router;
