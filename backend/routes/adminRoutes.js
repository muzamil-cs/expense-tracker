const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getAllUsers, deleteUser, updateUser, getAllTransactions, adminDeleteTransaction, getSystemStats } = require('../controllers/adminController');

// Admin middleware
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: "Access denied! Admins only!" });
  }
  next();
};

// User routes
router.get('/users', protect, adminOnly, getAllUsers);
router.delete('/users/:id', protect, adminOnly, deleteUser);
router.put('/users/:id', protect, adminOnly, updateUser);

// Transaction routes
router.get('/transactions', protect, adminOnly, getAllTransactions);
router.delete('/transactions/:id', protect, adminOnly, adminDeleteTransaction);

// Stats route
router.get('/stats', protect, adminOnly, getSystemStats);

module.exports = router;

module.exports = router;