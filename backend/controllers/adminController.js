const User = require('../models/userModel');
const Transaction = require('../models/transactionModel');

// Get All Users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete User and their transactions
const deleteUser = async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (deleted) {
      await Transaction.deleteMany({ userId: req.params.id });
      res.json({ message: "User and their transactions deleted successfully!" });
    } else {
      res.status(404).json({ message: "User not found!" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Edit User
const updateUser = async (req, res) => {
  try {
    const { name, email, role } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role },
      { new: true }
    ).select('-password');
    if (updated) {
      res.json({ message: "User updated successfully!", user: updated });
    } else {
      res.status(404).json({ message: "User not found!" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get All Transactions for Admin
const getAllTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find().populate('userId', 'name email');
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete Transaction by Admin
const adminDeleteTransaction = async (req, res) => {
  try {
    const deleted = await Transaction.findByIdAndDelete(req.params.id);
    if (deleted) {
      res.json({ message: "Transaction deleted successfully!" });
    } else {
      res.status(404).json({ message: "Transaction not found!" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get System Statistics
const getSystemStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTransactions = await Transaction.countDocuments();
    
    const transactions = await Transaction.find();
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(t => {
      if (t.type.toLowerCase() === 'income') totalIncome += t.amount;
      else if (t.type.toLowerCase() === 'expense') totalExpenses += t.amount;
    });

    res.json({
      totalUsers,
      totalTransactions,
      totalIncome,
      totalExpenses,
      totalBalance: totalIncome - totalExpenses
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAllUsers,
  deleteUser,
  updateUser,
  getAllTransactions,
  adminDeleteTransaction,
  getSystemStats
};