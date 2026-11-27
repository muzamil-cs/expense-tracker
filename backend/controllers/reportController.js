const PDFDocument = require('pdfkit');
const Transaction = require('../models/transactionModel');

const generateReport = async (req, res) => {
  try {
    // Get user transactions
    const transactions = await Transaction.find({ userId: req.user.id });

    // Calculate totals
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(t => {
      if (t.type.toLowerCase() === 'income') totalIncome += t.amount;
      else if (t.type.toLowerCase() === 'expense') totalExpenses += t.amount;
    });

    const balance = totalIncome - totalExpenses;

    // Create PDF
    const doc = new PDFDocument();

    // Set response headers for download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=financial-report.pdf');

    doc.pipe(res);

    // ===== PDF CONTENT =====

    // Title
    doc.fontSize(24).fillColor('#2c3e50').text('Personal Expense Tracker', { align: 'center' });
    doc.fontSize(16).fillColor('#7f8c8d').text('Financial Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).fillColor('#7f8c8d').text(`Generated on: ${new Date().toLocaleDateString()}`, { align: 'center' });
    doc.moveDown(2);

    // Summary Section
    doc.fontSize(16).fillColor('#2c3e50').text('Financial Summary', { underline: true });
    doc.moveDown();
    doc.fontSize(12).fillColor('#27ae60').text(`Total Income:     Rs. ${totalIncome}`);
    doc.moveDown(0.5);
    doc.fontSize(12).fillColor('#e74c3c').text(`Total Expenses:   Rs. ${totalExpenses}`);
    doc.moveDown(0.5);
    doc.fontSize(12).fillColor('#2c3e50').text(`Remaining Balance: Rs. ${balance}`);
    doc.moveDown(2);

    // Transaction History
    doc.fontSize(16).fillColor('#2c3e50').text('Transaction History', { underline: true });
    doc.moveDown();

    // Table Headers
    doc.fontSize(11).fillColor('#ffffff')
      .rect(50, doc.y, 500, 20).fill('#2c3e50')
      .fillColor('#ffffff')
      .text('Date', 55, doc.y - 15)
      .text('Type', 150, doc.y - 15)
      .text('Category', 230, doc.y - 15)
      .text('Amount', 350, doc.y - 15)
      .text('Description', 420, doc.y - 15);

    doc.moveDown();

    // Transaction Rows
    transactions.forEach((t, index) => {
      const y = doc.y;
      const bgColor = index % 2 === 0 ? '#f9f9f9' : '#ffffff';

      doc.rect(50, y, 500, 20).fill(bgColor);

      doc.fontSize(10).fillColor('#333333')
        .text(new Date(t.date).toLocaleDateString(), 55, y + 5)
        .text(t.type, 150, y + 5)
        .text(t.category, 230, y + 5)
        .text('Rs. ' + t.amount, 350, y + 5)
        .text(t.description.substring(0, 20), 420, y + 5);

      doc.moveDown();
    });

    doc.moveDown(2);

    // Footer
    doc.fontSize(10).fillColor('#7f8c8d').text('Personal Expense Tracker - Confidential Report', { align: 'center' });

    doc.end();

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { generateReport };