import React, { useState, useMemo, useCallback, useEffect } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { CheckCircle, X, Plus, CreditCard, Banknote, Zap } from "lucide-react";

const formatCurrency = (value) => {
  const numValue = Number(value);
  if (isNaN(numValue)) return '₹0.00';
  return `₹${numValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

const formatCurrencyForPDF = (value) => {
  const numValue = Number(value);
  if (isNaN(numValue)) return 'Rs. 0.00';
  const formatted = numValue.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `Rs. ${formatted}`;
};

const categoryColors = {
  "Food & Drinks": "#c53a3aff",
  "Shopping": "#3b82f6",
  "Travel": "#f59e0b",
  "Bills": "#10b981",
  "Entertainment": "#8b5cf6",
  "Education": "#cb3e53ff",
  "Rent": "#07164dff",
  "Investment": "#77ebe4ff",
  "Other": "#ff0000ff",
};

const formatDateDisplay = (dateString) => {
  try {
    if (!dateString) return "N/A";
    
    if (dateString.includes('T') || dateString.includes(':')) {
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } else {
      const date = new Date(dateString + 'T00:00:00Z');
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC'
      });
    }
  } catch (error) {
    return dateString;
  }
};

const FILTER_PERIODS = [
  { label: "Day", key: "day" },
  { label: "Week", key: "week" },
  { label: "Month", key: "month" },
  { label: "3 Mon", key: "3month" },
  { label: "6 Mon", key: "6month" },
  { label: "1 Year", key: "year" },
];

export default function Expenses({ 
  allExpenses, 
  addExpense, 
  deleteExpense, 
  filterExpensesByRange
}) {
  const [filter, setFilter] = useState("month");
  const [isEditing, setIsEditing] = useState(null);
  const [showNotification, setShowNotification] = useState(null);
  const [showAddPaymentMethod, setShowAddPaymentMethod] = useState(false);
  const [showAddCardModal, setShowAddCardModal] = useState(null);
  const [showAddUPIModal, setShowAddUPIModal] = useState(false);
  
  const [formState, setFormState] = useState({
    name: "",
    amount: "",
    date: new Date().toISOString().split('T')[0],
    category: "",
    paymentMethod: "",
    timestamp: null,
  });

  // Payment Methods State (without wallet)
  const [paymentMethods, setPaymentMethods] = useState(() => {
    const stored = localStorage.getItem('payment_methods');
    return stored ? JSON.parse(stored) : [];
  });

  // New Card/UPI Form States
  const [newCard, setNewCard] = useState({ brand: "VISA", number: "", limit: "" });
  const [newUPI, setNewUPI] = useState({ id: "", name: "" });

  const cardColors = { VISA: "#6366f1", Mastercard: "#f43f5e", AMEX: "#10b981", RUPAY: "#f59e0b" };

  // Save payment methods to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('payment_methods', JSON.stringify(paymentMethods));
  }, [paymentMethods]);

  const availableCategories = Object.keys(categoryColors).filter(c => c !== "Other");

  const showPopup = useCallback((message, type = 'success') => {
    setShowNotification({ message, type });
    setTimeout(() => setShowNotification(null), 3000);
  }, []);

  const filteredExpenses = useMemo(() => {
    if (filterExpensesByRange) {
      return filterExpensesByRange(filter);
    }
    return [];
  }, [filter, filterExpensesByRange, allExpenses]);

  const { total, categorySummary } = useMemo(() => {
    const totalAmount = filteredExpenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const categoryMap = filteredExpenses.reduce((acc, exp) => {
      const catName = exp.category;
      acc[catName] = (acc[catName] || 0) + Number(exp.amount);
      return acc;
    }, {});

    if (totalAmount === 0) return { total: 0, categorySummary: [] };

    const summary = Object.keys(categoryMap).map(name => ({
      name,
      amount: categoryMap[name],
      color: categoryColors[name] || categoryColors.Other,
      percentage: (categoryMap[name] / totalAmount) * 100,
    })).sort((a, b) => b.amount - a.amount);

    return { total: totalAmount, categorySummary: summary };
  }, [filteredExpenses]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const amount = parseFloat(formState.amount);
    const isNew = !isEditing;

    if (isNaN(amount) || !formState.name || amount <= 0 || !formState.date || !formState.category || !formState.paymentMethod) {
      showPopup("Please fill out all fields correctly.", 'error');
      return;
    }

    let dateToSave;
    if (isNew) {
      dateToSave = new Date().toISOString();
    } else {
      dateToSave = formState.timestamp && formState.date.split('T')[0] === formState.timestamp.split('T')[0]
        ? formState.timestamp
        : formState.date;
    }

    addExpense({
      ...formState,
      id: isEditing || Date.now(),
      amount: amount,
      date: dateToSave
    });

    showPopup(isNew ? "Expense added successfully!" : "Expense updated successfully!");

    setIsEditing(null);
    setFormState({
      name: "",
      amount: "",
      date: new Date().toISOString().split('T')[0],
      category: "",
      paymentMethod: "",
      timestamp: null,
    });
  };

  const handleEdit = (expense) => {
    setIsEditing(expense.id);
    setFormState({
      name: expense.name,
      amount: String(expense.amount),
      date: expense.date.split('T')[0],
      category: expense.category,
      paymentMethod: expense.paymentMethod || "",
      timestamp: expense.date,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id) => {
    deleteExpense(id);
    showPopup("Expense deleted successfully!", 'error');
    if (isEditing === id) {
      setIsEditing(null);
      setFormState({
        name: "",
        amount: "",
        date: new Date().toISOString().split('T')[0],
        category: "",
        paymentMethod: "",
        timestamp: null
      });
    }
  };

  // Payment Method Handlers
  const handleAddCardSubmit = (e, cardType) => {
    e.preventDefault();
    const fullNumber = newCard.number.replace(/\s/g, '');

    if (fullNumber.length !== 16 || isNaN(fullNumber)) {
      showPopup("Please enter a valid 16-digit card number.", 'error');
      return;
    }

    const limit = cardType === 'Credit' ? parseFloat(newCard.limit) : null;

    const newCardItem = {
      id: `card_${Date.now()}`,
      type: cardType,
      name: `${newCard.brand} ${cardType}`,
      details: `**** ${fullNumber.slice(-4)}`,
      icon: cardType === 'Credit' ? 'CreditCard' : 'Banknote',
      color: cardColors[newCard.brand] || "#9ca3af",
      limit: limit,
    };
    setPaymentMethods(prev => [...prev, newCardItem]);
    setNewCard({ brand: "VISA", number: "", limit: "" });
    setShowAddCardModal(null);
    showPopup(`${cardType} Card added successfully!`);
  };

  const handleAddUPISubmit = (e) => {
    e.preventDefault();
    if (!newUPI.id.includes('@')) {
      showPopup("Please enter a valid UPI ID.", 'error');
      return;
    }

    const newUPIItem = {
      id: `upi_${Date.now()}`,
      type: "UPI",
      name: newUPI.name || newUPI.id.split('@')[0].toUpperCase(),
      details: newUPI.id,
      icon: 'Zap',
      color: "#10b981",
    };

    setPaymentMethods(prev => [...prev, newUPIItem]);
    setNewUPI({ id: "", name: "" });
    setShowAddUPIModal(false);
    showPopup("UPI ID added successfully!");
  };

  const handleRemovePaymentMethod = (id) => {
    setPaymentMethods(prev => prev.filter(pm => pm.id !== id));
    showPopup("Payment method removed successfully!");
  };

  const getPaymentMethodIcon = (iconName) => {
    const icons = {
      'CreditCard': CreditCard,
      'Banknote': Banknote,
      'Zap': Zap,
    };
    return icons[iconName] || CreditCard;
  };

  const downloadReport = () => {
    if (filteredExpenses.length === 0) {
      alert(`No data available to generate a report for the ${filter} period.`);
      return;
    }

    try {
      const doc = new jsPDF();
      const periodLabel = FILTER_PERIODS.find(p => p.key === filter)?.label || filter.toUpperCase();
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;

      // MODERN GRADIENT HEADER
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageWidth, 50, 'F');
      
      doc.setFillColor(30, 64, 175);
      doc.rect(0, 0, pageWidth, 48, 'F');
      
      doc.setFillColor(59, 130, 246);
      doc.rect(0, 48, pageWidth, 2, 'F');

      // HEADER TEXT
      doc.setFontSize(32);
      doc.setTextColor(255, 255, 255);
      doc.setFont(undefined, 'bold');
      doc.text('EXPENSE REPORT', pageWidth / 2, 18, { align: 'center' });
      
      doc.setFontSize(12);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(203, 213, 225);
      doc.text('Financial Analysis & Transaction Summary', pageWidth / 2, 28, { align: 'center' });
      
      doc.setFontSize(10);
      doc.setTextColor(226, 232, 240);
      const dateStr = new Date().toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric', 
        year: 'numeric' 
      });
      doc.text(`Period: ${periodLabel}  |  Generated: ${dateStr}`, pageWidth / 2, 40, { align: 'center' });

      // SUMMARY CARDS
      let yPos = 60;
      
      doc.setFillColor(220, 38, 38);
      doc.roundedRect(14, yPos, (pageWidth - 28) * 0.48, 28, 4, 4, 'F');
      
      doc.setFontSize(10);
      doc.setTextColor(254, 202, 202);
      doc.setFont(undefined, 'bold');
      doc.text('TOTAL EXPENSE', 20, yPos + 10);
      
      doc.setFontSize(20);
      doc.setTextColor(255, 255, 255);
      doc.text(formatCurrencyForPDF(total), 20, yPos + 22);
      
      const cardX2 = 14 + (pageWidth - 28) * 0.52;
      doc.setFillColor(16, 185, 129);
      doc.roundedRect(cardX2, yPos, (pageWidth - 28) * 0.48, 28, 4, 4, 'F');
      
      doc.setFontSize(10);
      doc.setTextColor(209, 250, 229);
      doc.text('TRANSACTIONS', cardX2 + 6, yPos + 10);
      
      doc.setFontSize(20);
      doc.setTextColor(255, 255, 255);
      doc.text(String(filteredExpenses.length), cardX2 + 6, yPos + 22);
      
      const avgAmount = total / filteredExpenses.length;
      doc.setFontSize(9);
      doc.setTextColor(220, 252, 231);
      doc.text(`Avg: ${formatCurrencyForPDF(avgAmount)}`, cardX2 + 6, yPos + 26);

      // CATEGORY BREAKDOWN
      yPos = 98;
      
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(14, yPos - 8, pageWidth - 28, 12, 2, 2, 'F');
      
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.setFont(undefined, 'bold');
      doc.text('CATEGORY BREAKDOWN', 18, yPos - 1);
      
      doc.setDrawColor(59, 130, 246);
      doc.setLineWidth(2);
      doc.line(18, yPos + 2, 75, yPos + 2);
      
      yPos += 8;
      const categoryTableData = categorySummary.map(cat => [
        cat.name,
        formatCurrencyForPDF(cat.amount),
        `${cat.percentage.toFixed(1)}%`
      ]);
      
      autoTable(doc, {
        startY: yPos,
        head: [['Category', 'Amount', 'Share %']],
        body: categoryTableData,
        theme: 'plain',
        styles: { 
          fontSize: 10,
          cellPadding: 6,
          lineColor: [226, 232, 240],
          lineWidth: 0.5,
        },
        headStyles: { 
          fillColor: [30, 64, 175],
          fontSize: 11,
          fontStyle: 'bold',
          textColor: [255, 255, 255],
          halign: 'center',
        },
        alternateRowStyles: {
          fillColor: [248, 250, 252],
        },
        columnStyles: {
          0: { 
            cellWidth: 70, 
            fontStyle: 'bold',
            textColor: [30, 41, 59],
          },
          1: { 
            cellWidth: 55, 
            halign: 'right', 
            textColor: [220, 38, 38],
            fontStyle: 'bold',
          },
          2: { 
            cellWidth: 40, 
            halign: 'center',
            fillColor: [239, 246, 255],
            textColor: [30, 64, 175],
            fontStyle: 'bold',
          },
        },
        margin: { left: 14, right: 14 },
        didDrawCell: (data) => {
          if (data.section === 'body' && data.column.index === 0) {
            const category = categorySummary[data.row.index];
            if (category) {
              const color = category.color;
              const rgb = hexToRgb(color);
              doc.setFillColor(rgb.r, rgb.g, rgb.b);
              doc.circle(data.cell.x + 4, data.cell.y + data.cell.height / 2, 2, 'F');
            }
          }
        },
      });

      // TRANSACTION HISTORY
      let finalY = doc.lastAutoTable.finalY || yPos + 40;
      finalY += 18;
      
      if (finalY > pageHeight - 80) {
        doc.addPage();
        finalY = 20;
      }
      
      doc.setFillColor(241, 245, 249);
      doc.roundedRect(14, finalY - 8, pageWidth - 28, 12, 2, 2, 'F');
      
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.setFont(undefined, 'bold');
      doc.text('TRANSACTION HISTORY', 18, finalY - 1);
      
      doc.setDrawColor(16, 185, 129);
      doc.setLineWidth(2);
      doc.line(18, finalY + 2, 82, finalY + 2);
      
      finalY += 8;
      const txData = filteredExpenses.map(exp => {
        const pm = paymentMethods.find(p => p.id === exp.paymentMethod);
        return [
          exp.name,
          exp.category,
          formatDateDisplay(exp.date),
          pm ? pm.name : "N/A",
          formatCurrencyForPDF(Number(exp.amount))
        ];
      });
      
      autoTable(doc, {
        startY: finalY,
        head: [['Description', 'Category', 'Date & Time', 'Payment', 'Amount']],
        body: txData,
        theme: 'plain',
        styles: { 
          fontSize: 9,
          cellPadding: 5,
          lineColor: [226, 232, 240],
          lineWidth: 0.5,
        },
        headStyles: { 
          fillColor: [16, 185, 129],
          fontSize: 10,
          fontStyle: 'bold',
          textColor: [255, 255, 255],
          halign: 'center',
        },
        columnStyles: {
          0: { 
            cellWidth: 48, 
            fontStyle: 'bold',
            textColor: [30, 41, 59],
          },
          1: { 
            cellWidth: 32,
            textColor: [71, 85, 105],
          },
          2: { 
            cellWidth: 38, 
            fontSize: 8,
            textColor: [100, 116, 139],
          },
          3: { 
            cellWidth: 28, 
            halign: 'center',
            textColor: [71, 85, 105],
          },
          4: { 
            cellWidth: 36, 
            halign: 'right', 
            textColor: [220, 38, 38],
            fontStyle: 'bold',
            fontSize: 10,
          },
        },
        margin: { left: 14, right: 14 },
        alternateRowStyles: {
          fillColor: [249, 250, 251],
        },
      });

      // FOOTER
      const totalPages = doc.internal.pages.length - 1;
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        
        doc.setFillColor(248, 250, 252);
        doc.rect(0, pageHeight - 18, pageWidth, 18, 'F');
        
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(1);
        doc.line(14, pageHeight - 18, pageWidth - 14, pageHeight - 18);
        
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.setFont(undefined, 'normal');
        doc.text('Finance Dashboard - Confidential Report', 14, pageHeight - 10);
        
        doc.setFont(undefined, 'bold');
        doc.text(`Page ${i} of ${totalPages}`, pageWidth - 14, pageHeight - 10, { align: 'right' });
      }

      const fileName = `Expense_Report_${periodLabel.replace(/\s/g, '_')}_${new Date().toLocaleDateString('en-CA')}.pdf`;
      doc.save(fileName);
      
      showPopup("PDF downloaded successfully! 🎉");
    } catch (error) {
      console.error("PDF generation error:", error);
      showPopup("Error generating PDF. Please try again.", 'error');
    }
  };

  const hexToRgb = (hex) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Finance Dashboard</h1>
      <p style={styles.subTitle}>Expense Management & Reporting Tool</p>

      <div style={styles.filterBar}>
        <div style={styles.filterBtnGroup}>
          {FILTER_PERIODS.map(period => (
            <button
              key={period.key}
              onClick={() => setFilter(period.key)}
              style={{
                ...styles.filterBtn,
                ...(filter === period.key ? styles.filterBtnActive : {})
              }}
            >
              {period.label}
            </button>
          ))}
        </div>
        <button onClick={downloadReport} style={styles.downloadBtn}>
           Download {FILTER_PERIODS.find(p => p.key === filter)?.label.toUpperCase()} Report
        </button>
      </div>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>
            Category Breakdown
            <span style={styles.periodSpan}>({filter.toUpperCase()})</span>
          </h2>

          <div style={styles.chartArea}>
            {total > 0 ? (
              <div style={styles.progressContainer}>
                <p style={styles.progressTitle}>Category Spending Distribution</p>
                {categorySummary.map((cat, i) => (
                  <div key={i} style={styles.progressItem}>
                    <div style={styles.progressHeader}>
                      <span style={styles.progressLabel}>{cat.name}</span>
                      <span style={styles.progressPercent}>{cat.percentage.toFixed(1)}%</span>
                    </div>
                    <div style={styles.progressBarBg}>
                      <div style={{
                        ...styles.progressBarFill,
                        width: `${cat.percentage}%`,
                        backgroundColor: cat.color,
                      }}></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={styles.emptyText}>No data to visualize for this period.</p>
            )}
          </div>

          <div style={styles.categoryList}>
            {categorySummary.length > 0 ? categorySummary.map((cat, i) => (
              <div key={i} style={styles.categoryItem}>
                <div style={styles.categoryLeft}>
                  <div style={{ ...styles.colorDot, background: cat.color }}></div>
                  <p style={styles.categoryName}>{cat.name}</p>
                </div>
                <div style={styles.categoryRight}>
                  <p style={styles.categoryPercentage}>{cat.percentage.toFixed(1)}%</p>
                  <p style={styles.categoryAmount}>{formatCurrency(cat.amount)}</p>
                </div>
              </div>
            )) : (
              <p style={styles.emptyText}>No expenses recorded for this period.</p>
            )}
          </div>

          {categorySummary.length > 0 && (
            <div style={styles.insightBox}>
              <p style={styles.insightTitle}>💡 Spending Insight</p>
              <p style={styles.insightText}>
                Your <strong>{categorySummary[0]?.name}</strong> category is the largest expense,
                contributing <strong>{categorySummary[0]?.percentage.toFixed(1)}%</strong> of your total spending.
              </p>
            </div>
          )}
        </div>

        <div style={styles.card}>
          <h2 style={styles.sectionTitle}>{isEditing ? "✏️ Edit Expense" : "➕ Add New Expense"}</h2>

          <div style={styles.formContainer}>
            <input
              type="text"
              name="name"
              placeholder="Expense Name"
              value={formState.name}
              onChange={handleFormChange}
              style={styles.input}
            />
            <input
              type="number"
              name="amount"
              placeholder="Amount (₹)"
              value={formState.amount}
              onChange={handleFormChange}
              style={styles.input}
              min="1"
              step="0.01"
            />
            <input
              type="date"
              name="date"
              value={formState.date}
              onChange={handleFormChange}
              style={styles.input}
            />
            <select
              name="category"
              value={formState.category}
              onChange={handleFormChange}
              style={styles.input}
            >
              <option value="" disabled>Select Category</option>
              {availableCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            
            {/* Payment Method Selector */}
            <div style={styles.paymentMethodSection}>
              <label style={styles.paymentLabel}>Payment Method</label>
              <select
                name="paymentMethod"
                value={formState.paymentMethod}
                onChange={handleFormChange}
                style={styles.input}
              >
                <option value="" disabled>Select Payment Method</option>
                {paymentMethods.map(pm => {
                  const Icon = getPaymentMethodIcon(pm.icon);
                  return (
                    <option key={pm.id} value={pm.id}>
                      {pm.name} - {pm.details}
                    </option>
                  );
                })}
              </select>
              <button 
                type="button"
                onClick={() => setShowAddPaymentMethod(true)} 
                style={styles.addPaymentBtn}
              >
                <Plus size={16} /> Add Payment Method
              </button>
            </div>

            <div style={styles.buttonGroup}>
              <button onClick={handleSubmit} style={styles.submitBtn}>
                {isEditing ? "💾 Save Changes" : "➕ Add Expense"}
              </button>
              {isEditing && (
                <button onClick={() => setIsEditing(null)} style={styles.cancelBtn}>
                  ❌ Cancel
                </button>
              )}
            </div>
          </div>

          <div style={styles.divider}></div>

          {/* Payment Methods Management */}
          <div style={styles.paymentMethodsManage}>
            <h3 style={styles.subSectionTitle}>💳 Your Payment Methods</h3>
            <div style={styles.paymentMethodsList}>
              {paymentMethods.length > 0 ? paymentMethods.map(pm => {
                const Icon = getPaymentMethodIcon(pm.icon);
                return (
                  <div key={pm.id} style={{ ...styles.paymentCard, borderLeftColor: pm.color }}>
                    <div style={styles.paymentCardHeader}>
                      <Icon size={20} style={{ color: pm.color }} />
                      <div style={{ flex: 1 }}>
                        <p style={styles.paymentName}>{pm.name}</p>
                        <p style={styles.paymentDetails}>{pm.details}</p>
                      </div>
                      <button
                        onClick={() => handleRemovePaymentMethod(pm.id)}
                        style={styles.removePaymentBtn}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              }) : (
                <p style={styles.emptyText}>No payment methods added yet. Click "Add Payment Method" to get started.</p>
              )}
            </div>
          </div>

          <div style={styles.divider}></div>

          <h2 style={styles.sectionTitle}>📋 Transaction History</h2>

          <div style={styles.expenseList}>
            {filteredExpenses.length > 0 ? filteredExpenses.map((exp) => {
              const paymentMethodInfo = paymentMethods.find(pm => pm.id === exp.paymentMethod);
              const Icon = paymentMethodInfo ? getPaymentMethodIcon(paymentMethodInfo.icon) : CreditCard;

              return (
                <div key={exp.id} style={styles.expenseItem}>
                  <div style={styles.expenseInfo}>
                    <p style={styles.expenseName}>{exp.name}</p>
                    <div style={styles.expenseMeta}>
                      <span style={styles.expenseDate}>{formatDateDisplay(exp.date)}</span>
                      <span style={styles.expenseCategory}>• {exp.category}</span>
                      {paymentMethodInfo && (
                        <span style={styles.paymentBadge}>
                          <Icon size={12} style={{ marginRight: '4px' }} />
                          {paymentMethodInfo.name}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={styles.expenseActions}>
                    <p style={styles.expenseAmount}>{formatCurrency(exp.amount)}</p>
                    <button onClick={() => handleEdit(exp)} style={styles.editBtn} title="Edit">
                      ✏️
                    </button>
                    <button onClick={() => handleDelete(exp.id)} style={styles.deleteBtn} title="Delete">
                      🗑️
                    </button>
                  </div>
                </div>
              );
            }) : (
              <p style={styles.emptyText}>No transactions found for the current filter period.</p>
            )}
          </div>

          <div style={styles.totalRow}>
            <span style={styles.totalLabel}>TOTAL SPENT</span>
            <span style={styles.totalValue}>{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      {/* ADD PAYMENT METHOD MODAL FLOW */}
      {showAddPaymentMethod && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h3 style={styles.modalTitle}>Add Payment Method</h3>
            <p style={styles.modalDesc}>Choose the type of payment method you want to add</p>
            <div style={styles.methodSelectorGrid}>
              <button 
                style={styles.methodSelectorBtn}
                onClick={() => {
                  setShowAddPaymentMethod(false);
                  setShowAddCardModal('Credit');
                }}
              >
                <CreditCard size={32} style={{ color: '#f43f5e' }} />
                <span>Credit Card</span>
              </button>
              <button 
                style={styles.methodSelectorBtn}
                onClick={() => {
                  setShowAddPaymentMethod(false);
                  setShowAddCardModal('Debit');
                }}
              >
                <Banknote size={32} style={{ color: '#6366f1' }} />
                <span>Debit Card</span>
              </button>
              <button 
                style={styles.methodSelectorBtn}
                onClick={() => {
                  setShowAddPaymentMethod(false);
                  setShowAddUPIModal(true);
                }}
              >
                <Zap size={32} style={{ color: '#10b981' }} />
                <span>UPI ID</span>
              </button>
            </div>
            <div style={styles.modalActions}>
              <button 
                onClick={() => setShowAddPaymentMethod(false)} 
                style={{ ...styles.modalActionBtn, background: "#9ca3af" }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD CARD MODAL */}
      {showAddCardModal && (
        <div style={styles.modalOverlay}>
          <form onSubmit={(e) => handleAddCardSubmit(e, showAddCardModal)} style={styles.modalContent}>
            <h3 style={styles.modalTitle}>Add {showAddCardModal} Card</h3>
            
            <select 
              value={newCard.brand} 
              onChange={(e) => setNewCard(prev => ({...prev, brand: e.target.value}))} 
              style={styles.modalInput}
            >
              <option value="VISA">VISA</option>
              <option value="Mastercard">Mastercard</option>
              <option value="AMEX">AMEX</option>
              <option value="RUPAY">RUPAY</option>
            </select>
            
            <input
              type="text"
              placeholder="16-Digit Card Number"
              value={newCard.number}
              onChange={(e) => {
                const val = e.target.value.replace(/\s/g, '');
                if (val.length <= 16 && /^\d*$/.test(val)) {
                  setNewCard(prev => ({...prev, number: val}));
                }
              }}
              style={styles.modalInput}
              required
            />
            
            {showAddCardModal === 'Credit' && (
              <input
                type="number"
                placeholder="Credit Limit (₹)"
                value={newCard.limit}
                onChange={(e) => setNewCard(prev => ({...prev, limit: e.target.value}))}
                style={styles.modalInput}
                min="1"
                required
              />
            )}

            <div style={styles.modalActions}>
              <button type="submit" style={{ ...styles.modalActionBtn, background: "#0ea5e9" }}>
                Add Card
              </button>
              <button 
                type="button" 
                onClick={() => setShowAddCardModal(null)} 
                style={{ ...styles.modalActionBtn, background: "#9ca3af" }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADD UPI MODAL */}
      {showAddUPIModal && (
        <div style={styles.modalOverlay}>
          <form onSubmit={handleAddUPISubmit} style={styles.modalContent}>
            <h3 style={styles.modalTitle}>Add UPI ID</h3>
            
            <input
              type="text"
              placeholder="UPI ID (e.g., name@bank)"
              value={newUPI.id}
              onChange={(e) => setNewUPI(prev => ({...prev, id: e.target.value}))}
              style={styles.modalInput}
              required
            />
            
            <input
              type="text"
              placeholder="Display Name (Optional)"
              value={newUPI.name}
              onChange={(e) => setNewUPI(prev => ({...prev, name: e.target.value}))}
              style={styles.modalInput}
            />

            <div style={styles.modalActions}>
              <button type="submit" style={{ ...styles.modalActionBtn, background: "#10b981" }}>
                Add UPI
              </button>
              <button 
                type="button" 
                onClick={() => setShowAddUPIModal(false)} 
                style={{ ...styles.modalActionBtn, background: "#9ca3af" }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {showNotification && (
        <div style={{
          ...styles.notification,
          backgroundColor: showNotification.type === 'error' ? '#fee2e2' : '#d1fae5',
          borderColor: showNotification.type === 'error' ? '#ef4444' : '#10b981',
        }}>
          {showNotification.type === 'error' ? (
            <X size={20} color="#dc2626" />
          ) : (
            <CheckCircle size={20} color="#059669" />
          )}
          <p style={{
            color: showNotification.type === 'error' ? '#dc2626' : '#059669',
            fontWeight: '600',
            margin: 0
          }}>
            {showNotification.message}
          </p>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "30px",
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
    background: '#f8fafc',
    minHeight: '100vh',
  },
  title: {
    fontSize: "36px",
    fontWeight: "800",
    marginBottom: "5px",
    color: "#0f172a",
    letterSpacing: '-0.5px',
  },
  subTitle: {
    fontSize: "16px",
    color: "#64748b",
    marginBottom: "20px",
  },
  filterBar: {
    display: "flex",
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: "30px",
    paddingBottom: '20px',
    borderBottom: '2px solid #e2e8f0',
    flexWrap: 'wrap',
    gap: '15px',
  },
  filterBtnGroup: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
  },
  filterBtn: {
    padding: "10px 18px",
    borderRadius: "8px",
    background: "#ffffff",
    border: "2px solid #e2e8f0",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: '14px',
    color: "#475569",
    transition: "all 0.2s",
  },
  filterBtnActive: {
    background: "#1e40af",
    color: "white",
    borderColor: "#1e40af",
    boxShadow: '0 4px 6px rgba(30, 64, 175, 0.2)',
  },
  downloadBtn: {
    padding: "10px 20px",
    borderRadius: "8px",
    background: "#0ea5e9",
    color: "white",
    border: "none",
    fontWeight: "600",
    cursor: "pointer",
    fontSize: "14px",
    transition: "all 0.2s",
    boxShadow: '0 2px 4px rgba(14, 165, 233, 0.2)',
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 2fr",
    gap: "25px",
  },
  card: {
    background: "white",
    padding: "30px",
    borderRadius: "12px",
    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
    border: '1px solid #e2e8f0',
  },
  sectionTitle: {
    fontSize: "20px",
    fontWeight: "700",
    marginBottom: "20px",
    color: "#0f172a",
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  subSectionTitle: {
    fontSize: "16px",
    fontWeight: "600",
    marginBottom: "15px",
    color: "#334155",
  },
  periodSpan: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#94a3b8',
  },
  chartArea: {
    minHeight: '220px',
    marginBottom: '25px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    padding: '15px',
  },
  progressContainer: {
    width: '100%',
  },
  progressTitle: {
    marginBottom: '20px',
    fontWeight: '600',
    color: '#334155',
    fontSize: '15px',
  },
  progressItem: {
    marginBottom: '18px',
  },
  progressHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '6px',
  },
  progressLabel: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#475569',
  },
  progressPercent: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#64748b',
  },
  progressBarBg: {
    width: '100%',
    height: '8px',
    backgroundColor: '#e2e8f0',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    transition: 'width 0.3s ease',
    borderRadius: '4px',
  },
  categoryList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    marginBottom: '20px',
  },
  categoryItem: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: '12px',
    borderBottom: '1px solid #f1f5f9',
  },
  categoryLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  colorDot: {
    minWidth: "12px",
    height: "12px",
    borderRadius: "50%",
  },
  categoryName: {
    margin: 0,
    fontSize: '15px',
    color: '#334155',
    fontWeight: '500',
  },
  categoryRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
  },
  categoryPercentage: {
    fontSize: '14px',
    color: '#64748b',
    fontWeight: '600',
    margin: 0,
  },
  categoryAmount: {
    fontWeight: "700",
    margin: 0,
    fontSize: '16px',
    color: '#0f172a',
  },
  insightBox: {
    marginTop: "20px",
    padding: "16px",
    background: "#eff6ff",
    borderRadius: "8px",
    borderLeft: '4px solid #3b82f6',
  },
  insightTitle: {
    fontWeight: '700',
    fontSize: '14px',
    color: '#1e40af',
    marginBottom: '6px',
  },
  insightText: {
    fontSize: '14px',
    color: '#475569',
    margin: 0,
    lineHeight: '1.6',
  },
  formContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
    marginBottom: '25px',
  },
  input: {
    padding: "12px 14px",
    border: "1px solid #e2e8f0",
    borderRadius: "8px",
    fontSize: "14px",
    transition: 'border-color 0.2s',
    fontFamily: 'inherit',
  },
  paymentMethodSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  paymentLabel: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#334155',
  },
  addPaymentBtn: {
    padding: '10px',
    background: '#f1f5f9',
    border: '2px dashed #cbd5e1',
    borderRadius: '8px',
    color: '#475569',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    fontSize: '14px',
    transition: 'all 0.2s',
  },
  buttonGroup: {
    display: 'flex',
    gap: '10px',
  },
  submitBtn: {
    flex: 1,
    padding: "12px",
    backgroundColor: "#10b981",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: '15px',
    transition: "all 0.2s",
  },
  cancelBtn: {
    flex: 1,
    padding: "12px",
    backgroundColor: "#ef4444",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: '15px',
    transition: "all 0.2s",
  },
  paymentMethodsManage: {
    marginBottom: '25px',
  },
  paymentMethodsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  paymentCard: {
    padding: '12px',
    borderRadius: '8px',
    background: '#f8fafc',
    borderLeft: '4px solid',
    transition: 'all 0.2s',
  },
  paymentCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  paymentName: {
    margin: 0,
    fontSize: '14px',
    fontWeight: '600',
    color: '#1e293b',
  },
  paymentDetails: {
    margin: 0,
    fontSize: '12px',
    color: '#64748b',
  },
  removePaymentBtn: {
    background: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    borderRadius: '4px',
    padding: '4px 8px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '600',
  },
  divider: {
    height: '1px',
    background: '#e2e8f0',
    margin: '25px 0',
  },
  expenseList: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
    maxHeight: '450px',
    overflowY: 'auto',
    paddingRight: '5px',
    marginBottom: '20px',
  },
  expenseItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: 'center',
    paddingBottom: "12px",
    borderBottom: "1px solid #f1f5f9",
  },
  expenseInfo: {
    flex: 1,
  },
  expenseName: {
    fontSize: "16px",
    fontWeight: "600",
    margin: '0 0 6px 0',
    color: "#0f172a",
  },
  expenseMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
  },
  expenseDate: {
    fontSize: "13px",
    color: "#64748b",
  },
  expenseCategory: {
    fontSize: "13px",
    color: "#64748b",
  },
  paymentBadge: {
    fontSize: "11px",
    padding: "3px 8px",
    backgroundColor: "#dbeafe",
    color: "#1e40af",
    borderRadius: "12px",
    fontWeight: "600",
    display: 'flex',
    alignItems: 'center',
  },
  expenseActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  expenseAmount: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#ef4444",
    margin: 0,
  },
  editBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '20px',
    padding: '5px',
    opacity: 0.7,
    transition: 'opacity 0.2s',
  },
  deleteBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '20px',
    padding: '5px',
    opacity: 0.7,
    transition: 'opacity 0.2s',
  },
  totalRow: {
    marginTop: "20px",
    paddingTop: "20px",
    borderTop: "2px solid #1e40af",
    display: "flex",
    justifyContent: "space-between",
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#0f172a",
  },
  totalValue: {
    fontSize: "24px",
    fontWeight: "800",
    color: "#ef4444",
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    background: 'white',
    padding: '30px',
    borderRadius: '12px',
    boxShadow: '0 12px 24px rgba(0, 0, 0, 0.3)',
    width: '420px',
    maxWidth: '90%',
  },
  modalTitle: {
    fontSize: '24px',
    fontWeight: '700',
    marginBottom: '10px',
    color: '#1f2937',
  },
  modalDesc: {
    fontSize: '14px',
    color: '#6b7280',
    marginBottom: '20px',
  },
  modalInput: {
    width: '100%',
    padding: '12px',
    marginBottom: '15px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    boxSizing: 'border-box',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '20px',
  },
  modalActionBtn: {
    padding: '10px 20px',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer',
    fontSize: '14px',
    transition: 'opacity 0.2s',
  },
  methodSelectorGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '15px',
    marginBottom: '20px',
  },
  methodSelectorBtn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '25px 15px',
    borderRadius: '10px',
    border: '2px solid #e5e7eb',
    background: '#fff',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    gap: '12px',
    transition: 'all 0.2s',
    color: '#374151',
  },
  notification: {
    position: 'fixed',
    top: '30px',
    right: '30px',
    padding: '16px 20px',
    borderRadius: '8px',
    border: '2px solid',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    minWidth: '300px',
  },
  emptyText: {
    color: '#94a3b8',
    textAlign: 'center',
    padding: '20px',
    fontSize: '14px',
  },
};