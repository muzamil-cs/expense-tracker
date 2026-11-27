const Transaction = require('../models/transactionModel');

// Get All Transactions — only for logged in user
const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user.id });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get Single Transaction
const getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (transaction) {
      res.json(transaction);
    } else {
      res.status(404).json({ message: "Transaction not found!" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Add Transaction — save with userId
const addTransaction = async (req, res) => {
  try {
    const { type, amount, category, date, description } = req.body;
    const newTransaction = new Transaction({
      userId: req.user.id,
      type,
      amount,
      category,
      date,
      description
    });
    await newTransaction.save();
    res.json({ message: "Transaction added successfully!", transaction: newTransaction });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update Transaction
const updateTransaction = async (req, res) => {
  try {
    const id = req.params.id;
    const updated = await Transaction.findByIdAndUpdate(id, req.body, { new: true });
    if (updated) {
      res.json({ message: "Transaction updated successfully!", transaction: updated });
    } else {
      res.status(404).json({ message: "Transaction not found!" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete Transaction
const deleteTransaction = async (req, res) => {
  try {
    const id = req.params.id;
    const deleted = await Transaction.findByIdAndDelete(id);
    if (deleted) {
      res.json({ message: "Transaction deleted successfully!" });
    } else {
      res.status(404).json({ message: "Transaction not found!" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getTransactions,
  getTransactionById,
  addTransaction,
  updateTransaction,
  deleteTransaction
};