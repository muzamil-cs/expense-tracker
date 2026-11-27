const Category = require('../models/categoryModel');

// Get All Categories
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Add Category
const addCategory = async (req, res) => {
  try {
    const { name, type } = req.body;

    const existing = await Category.findOne({ name });
    if (existing) {
      return res.status(400).json({ message: "Category already exists!" });
    }

    const category = new Category({ name, type });
    await category.save();
    res.json({ message: "Category added successfully!", category });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update Category
const updateCategory = async (req, res) => {
  try {
    const updated = await Category.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (updated) {
      res.json({ message: "Category updated successfully!", category: updated });
    } else {
      res.status(404).json({ message: "Category not found!" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete Category
const deleteCategory = async (req, res) => {
  try {
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (deleted) {
      res.json({ message: "Category deleted successfully!" });
    } else {
      res.status(404).json({ message: "Category not found!" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getCategories, addCategory, updateCategory, deleteCategory };