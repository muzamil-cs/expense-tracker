const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getCategories, addCategory, updateCategory, deleteCategory } = require('../controllers/categoryController');

// Admin middleware
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: "Access denied! Admins only!" });
  }
  next();
};

// Public - anyone logged in can get categories
router.get('/', protect, getCategories);

// Admin only - add, update, delete
router.post('/', protect, adminOnly, addCategory);
router.put('/:id', protect, adminOnly, updateCategory);
router.delete('/:id', protect, adminOnly, deleteCategory);

module.exports = router;