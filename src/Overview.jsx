// --- Code for Overview.jsx (with connectivity fixes and updated card styles) ---

import React, { useState, useMemo, useCallback, useEffect } from "react";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { CheckCircle, X, Edit2, Trash2 } from "lucide-react";

// --- CONSTANTS AND HELPERS ---

const formatCurrency = (value) => `₹${value.toLocaleString("en-IN")}`;

const TIME_RANGES = [
  { label: "1 Week", key: "week" },
  { label: "1 Month", key: "month" },
  { label: "3 Months", key: "3month" },
  { label: "6 Months", key: "6month" },
  { label: "1 Year", key: "year" },
  { label: "All Time", key: "all" },
];

const SAVINGS_GOAL_KEY = "savings_goal";
const EXPENSES_KEY = "all_expenses";
const BALANCE_KEY = "wallet_balance";

const availableCategories = [
  "Food & Drinks",
  "Shopping",
  "Travel",
  "Bills",
  "Entertainment",
  "Education",
  "Rent",
  "Investment",
  "others",
];

const getStartDate = (filter) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  switch (filter) {
    case "week":
      date.setDate(date.getDate() - date.getDay());
      break;
    case "month":
      date.setMonth(date.getMonth() - 1);
      break;
    case "3month":
      date.setMonth(date.getMonth() - 3);
      break;
    case "6month":
      date.setMonth(date.getMonth() - 6);
      break;
    case "year":
      date.setFullYear(date.getFullYear() - 1);
      break;
    case "all":
    default:
      return new Date(0);
  }
  return date;
};

const seedData = () => {
  const expenses = [];
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

  for (let i = 0; i < 50; i++) {
    const randomDate = new Date(
      oneYearAgo.getTime() +
        Math.random() * (new Date().getTime() - oneYearAgo.getTime())
    );
    expenses.push({
      id: Date.now() + i + Math.random(),
      name: `Expense ${i}`,
      amount: Math.floor(Math.random() * 1500) + 100,
      date: randomDate.toISOString().split("T")[0],
      category:
        availableCategories[
          Math.floor(Math.random() * availableCategories.length)
        ],
    });
  }
  return expenses.sort((a, b) => new Date(b.date) - new Date(a.date));
};

// --- MAIN COMPONENT ---

export default function Overview({
  user = { name: "Guest" },
  allExpenses,
  walletBalance,
  setWalletBalance,
  addExpense,
  deleteExpense,
  filterExpensesByRange,
}) {
  const [filterPeriod, setFilterPeriod] = useState("month");
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [showNotification, setShowNotification] = useState(null);
  const [isEditingGoal, setIsEditingGoal] = useState(false);

  const [savingsGoal, setSavingsGoal] = useState(() => {
    const storedGoal = localStorage.getItem(SAVINGS_GOAL_KEY);
    return storedGoal ? parseFloat(storedGoal) : 15000;
  });
  const [goalInput, setGoalInput] = useState(String(savingsGoal));

  const [newTransaction, setNewTransaction] = useState({
    name: "",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    category: "Food & Drinks",
  });

  useEffect(() => {
    localStorage.setItem(SAVINGS_GOAL_KEY, savingsGoal);
  }, [savingsGoal]);

  const showPopup = useCallback((message, type = "success") => {
    setShowNotification({ message, type });
    setTimeout(() => setShowNotification(null), 3000);
  }, []);

  const filteredExpenses = useMemo(() => {
    return filterExpensesByRange(filterPeriod);
  }, [filterPeriod, filterExpensesByRange]);

  const { totalSpent, categoryBreakdown, timeStampedExpenses, dailySpending } =
    useMemo(() => {
      const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

      const categories = filteredExpenses.reduce((acc, exp) => {
        const cat = exp.category || "Uncategorized";
        acc[cat] = (acc[cat] || 0) + exp.amount;
        return acc;
      }, {});

      const breakdown = Object.keys(categories)
        .map((name) => ({
          name,
          amount: categories[name],
          percentage: (categories[name] / total) * 100 || 0,
        }))
        .sort((a, b) => b.amount - a.amount);

      const timeStamped = filteredExpenses.map((exp) => ({
        ...exp,
        dateTime: new Date(exp.date).toLocaleString("en-IN", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        fullDate: new Date(exp.date),
      }));

      const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const dailyDataMap = {};
      daysOfWeek.forEach((day) => (dailyDataMap[day] = 0));

      timeStamped.forEach((exp) => {
        const dayName = daysOfWeek[exp.fullDate.getDay()];
        dailyDataMap[dayName] = (dailyDataMap[dayName] || 0) + exp.amount;
      });

      const dailyData = daysOfWeek.map((day) => ({
        day: day,
        value: dailyDataMap[day],
      }));

      return {
        totalSpent: total,
        categoryBreakdown: breakdown,
        timeStampedExpenses: timeStamped,
        dailySpending: dailyData,
      };
    }, [filteredExpenses]);

  const summary = [
    {
      label: `Spent (${
        TIME_RANGES.find((r) => r.key === filterPeriod)?.label
      })`,
      value: totalSpent,
      color: "#ff0000ff",
    },
    { label: "Current Balance", value: walletBalance, color: "#0dc487ff" },
    {
      label: "Top Category",
      value: categoryBreakdown[0]?.name || "N/A",
      color: "#ffa724ff",
      isString: true,
    },
    { label: "Savings Goal", value: savingsGoal, color: "#8b5cf6" },
  ];

  const chartData = dailySpending;

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setNewTransaction((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (
      !newTransaction.name ||
      !newTransaction.amount ||
      !newTransaction.category
    )
      return;

    const amount = parseFloat(newTransaction.amount);
    if (isNaN(amount) || amount <= 0)
      return showPopup("Please enter a valid positive amount.", "error");

    const newExpense = {
      id: Date.now(),
      name: newTransaction.name,
      amount: amount,
      date: newTransaction.date,
      category: newTransaction.category,
    };

    addExpense(newExpense);
    setWalletBalance((prev) => prev - amount);

    setNewTransaction({
      name: "",
      amount: "",
      date: new Date().toISOString().split("T")[0],
      category: "Food & Drinks",
    });
    setShowAddForm(false);
    showPopup("Expense added successfully!", "success");
  };

  const handleEditClick = (expense) => {
    setEditingExpenseId(expense.id);
    setNewTransaction({
      name: expense.name,
      amount: String(expense.amount),
      date: expense.date,
      category: expense.category,
    });
    setShowAddForm(true);
  };

  const handleUpdateTransaction = (e) => {
    e.preventDefault();
    if (
      !newTransaction.name ||
      !newTransaction.amount ||
      !newTransaction.category
    )
      return;

    const newAmount = parseFloat(newTransaction.amount);
    if (isNaN(newAmount) || newAmount <= 0)
      return showPopup("Please enter a valid positive amount.", "error");

    const oldExpense = allExpenses.find((exp) => exp.id === editingExpenseId);
    const oldAmount = oldExpense ? oldExpense.amount : 0;
    const difference = oldAmount - newAmount;

    const updatedExpense = {
      id: editingExpenseId,
      name: newTransaction.name,
      amount: newAmount,
      date: newTransaction.date,
      category: newTransaction.category,
    };

    addExpense(updatedExpense);
    setWalletBalance((prevBalance) => prevBalance + difference);

    setEditingExpenseId(null);
    setNewTransaction({
      name: "",
      amount: "",
      date: new Date().toISOString().split("T")[0],
      category: "Food & Drinks",
    });
    setShowAddForm(false);
    showPopup("Expense updated successfully!", "success");
  };

  const handleDeleteTransaction = (id, amount) => {
    deleteExpense(id);
    setWalletBalance((prev) => prev + amount);
    showPopup("Expense deleted successfully!", "success");
  };

  const handleGoalSubmit = () => {
    const newGoal = parseFloat(goalInput);
    if (isNaN(newGoal) || newGoal <= 0)
      return showPopup("Invalid goal amount.", "error");

    setSavingsGoal(newGoal);
    localStorage.setItem(SAVINGS_GOAL_KEY, newGoal);
    setIsEditingGoal(false);
    showPopup("Savings goal updated!", "success");
  };

//   const downloadReport = () => {
//     if (filteredExpenses.length === 0) {
//       return showPopup(
//         "No data available to generate a report for this period.",
//         "error"
//       );
//     }

//     const doc = new jsPDF();
//     const periodLabel =
//       TIME_RANGES.find((r) => r.key === filterPeriod)?.label || "All Time";

//     doc.setFontSize(18);
//     doc.text(`Expense Report: ${periodLabel}`, 14, 20);

//     const summaryData = summary.map((item) => [
//       item.label,
//       item.isString ? item.value : formatCurrency(item.value),
//     ]);
//     doc.setFontSize(12);
//     doc.text("Financial Summary", 14, 35);
//     doc.autoTable({
//       startY: 40,
//       head: [["Metric", "Value"]],
//       body: summaryData,
//       theme: "grid",
//     });

//     doc.text("Category Breakdown", 14, doc.autoTable.previous.finalY + 10);
//     const categoryData = categoryBreakdown.map((cat) => [
//       cat.name,
//       formatCurrency(cat.amount),
//       `${cat.percentage.toFixed(1)}%`,
//     ]);
//     doc.autoTable({
//       startY: doc.autoTable.previous.finalY + 15,
//       head: [["Category", "Amount", "Share"]],
//       body: categoryData,
//       theme: "striped",
//     });

//     doc.text("Transaction History", 14, doc.autoTable.previous.finalY + 10);
//     const txData = timeStampedExpenses.map((exp) => [
//       exp.name,
//       exp.category,
//       exp.dateTime,
//       formatCurrency(exp.amount),
//     ]);
//     doc.autoTable({
//       startY: doc.autoTable.previous.finalY + 15,
//       head: [["Name", "Category", "Date", "Amount"]],
//       body: txData,
//       theme: "plain",
//     });

//     doc.save(`Expense_Report_${periodLabel.replace(/\s/g, "_")}.pdf`);
//     showPopup(`Report generated for ${periodLabel}!`, "success");
//   };

  return (
    <div style={styles.container}>
      {showNotification && (
        <div
          style={{
            ...styles.notificationBox,
            background:
              showNotification.type === "error" ? "#fee2e2" : "#d1fae5",
          }}
        >
          {showNotification.type === "error" ? (
            <X size={20} style={{ color: "#dc2626" }} />
          ) : (
            <CheckCircle size={20} style={{ color: "#059669" }} />
          )}
          <p
            style={{
              color: showNotification.type === "error" ? "#dc2626" : "#059669",
              fontWeight: "600",
              margin: 0,
            }}
          >
            {showNotification.message}
          </p>
        </div>
      )}

      <h1 style={styles.title}>Welcome Back, {user.name.split(" ")[0]}!</h1>
      <p style={styles.tagline}>A quick glance at your financial health.</p>

      <div style={styles.filterBar}>
        <div style={{ display: "flex", gap: "8px" }}>
          {TIME_RANGES.map((range) => (
            <button
              key={range.key}
              onClick={() => setFilterPeriod(range.key)}
              style={{
                ...styles.filterBtn,
                ...(filterPeriod === range.key ? styles.filterBtnActive : {}),
              }}
            >
              {range.label}
            </button>
          ))}
        </div>

        {/* <button style={styles.downloadBtn} onClick={downloadReport}>
          Download Report ({filterPeriod.toUpperCase()})
        </button> */}
      </div>

      <div style={styles.summaryGrid}>
        {summary.map((item, index) => {
          let cardStyle;
          if (index === 0) cardStyle = styles.summaryCardSpent;
          else if (index === 1) cardStyle = styles.summaryCardBalance;
          else if (index === 2) cardStyle = styles.summaryCardCategory;
          else cardStyle = styles.summaryCardGoal;

          return (
            <div key={index} style={cardStyle}>
              <p style={styles.summaryLabel}>{item.label}</p>

              {item.label === "Savings Goal" && isEditingGoal ? (
                <div style={styles.goalEditContainer}>
                  <input
                    type="number"
                    value={goalInput}
                    onChange={(e) => setGoalInput(e.target.value)}
                    style={styles.goalInput}
                  />
                  <button onClick={handleGoalSubmit} style={styles.goalSaveBtn}>
                    ✓
                  </button>
                  <button
                    onClick={() => setIsEditingGoal(false)}
                    style={{ ...styles.goalSaveBtn, background: "#9ca3af" }}
                  >
                    X
                  </button>
                </div>
              ) : (
                <div style={styles.goalDisplayContainer}>
                  <h2 style={{ ...styles.summaryValue, color: item.color }}>
                    {item.isString ? item.value : formatCurrency(item.value)}
                  </h2>
                  {item.label === "Savings Goal" && (
                    <Edit2
                      size={16}
                      style={styles.editIcon}
                      onClick={() => {
                        setGoalInput(String(savingsGoal));
                        setIsEditingGoal(true);
                      }}
                    />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={styles.bottomGrid}>
        <div style={styles.chartCard}>
          <h2 style={styles.sectionTitle}>
            Spending Trend (
            {TIME_RANGES.find((r) => r.key === filterPeriod)?.label})
          </h2>

          <div style={styles.chartWrapper}>
            {chartData.map((bar, idx) => (
              <div key={idx} style={styles.chartItem}>
                <div
                  style={{
                    ...styles.chartBar,
                    height: `${
                      (bar.value /
                        Math.max(...chartData.map((c) => c.value), 1)) *
                      100 *
                      1.5
                    }px`,
                  }}
                ></div>
                <p style={styles.chartDay}>{bar.day}</p>
              </div>
            ))}
          </div>
          <p style={styles.insightText}>
            Your {filterPeriod} spending peaked on **
            {chartData.find(
              (d) => d.value === Math.max(...chartData.map((c) => c.value))
            )?.day || "a specific day"}
            **.
          </p>
        </div>

        <div style={styles.recentCard}>
          <div style={styles.recentHeader}>
            <h2 style={styles.sectionTitle}>
              {editingExpenseId ? "Edit Transaction" : "Recent Transactions"}
            </h2>
            <button
              style={styles.toggleFormBtn}
              onClick={() => {
                setShowAddForm(!showAddForm);
                setEditingExpenseId(null);
                setNewTransaction({
                  name: "",
                  amount: "",
                  date: new Date().toISOString().split("T")[0],
                  category: "Food & Drinks",
                });
              }}
            >
              {showAddForm ? "Close Form" : "+ Add New"}
            </button>
          </div>

          {(showAddForm || editingExpenseId) && (
            <form
              onSubmit={
                editingExpenseId
                  ? handleUpdateTransaction
                  : handleAddTransaction
              }
              style={styles.addForm}
            >
              <input
                type="text"
                name="name"
                placeholder="Name"
                value={newTransaction.name}
                onChange={handleFormChange}
                style={styles.formInput}
                required
              />
              <input
                type="number"
                name="amount"
                placeholder="Amount"
                value={newTransaction.amount}
                onChange={handleFormChange}
                style={{ ...styles.formInput, flexBasis: "70px" }}
                min="1"
                required
              />
              <select
                name="category"
                value={newTransaction.category}
                onChange={handleFormChange}
                style={{ ...styles.formInput, flexBasis: "120px" }}
                required
              >
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <input
                type="date"
                name="date"
                value={newTransaction.date}
                onChange={handleFormChange}
                style={{ ...styles.formInput, flexBasis: "110px" }}
                required
              />
              <button
                type="submit"
                style={
                  editingExpenseId ? styles.updateButton : styles.addButton
                }
              >
                {editingExpenseId ? "Update" : "Save"}
              </button>
            </form>
          )}

          <div style={styles.recentList}>
            {!showAddForm && timeStampedExpenses.length > 0
              ? timeStampedExpenses.slice(0, 7).map((item) => (
                  <div key={item.id} style={styles.recentItem}>
                    <div style={{ flexGrow: 1 }}>
                      <p style={styles.recentName}>{item.name}</p>
                      <p style={styles.recentDate}>
                        {item.dateTime} • **{item.category}**
                      </p>
                    </div>
                    <p style={styles.recentAmount}>
                      {formatCurrency(item.amount)}
                    </p>
                    <div style={styles.actionIcons}>
                      <Edit2
                        size={16}
                        style={styles.editItemIcon}
                        onClick={() => handleEditClick(item)}
                      />
                      <Trash2
                        size={16}
                        style={styles.deleteItemIcon}
                        onClick={() =>
                          handleDeleteTransaction(item.id, item.amount)
                        }
                      />
                    </div>
                  </div>
                ))
              : !showAddForm && (
                  <p style={styles.noData}>
                    No transactions found for the selected period.
                  </p>
                )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ----------------- STYLES -----------------
const styles = {
  container: {
    padding: "25px",
    fontFamily: "Roboto, sans-serif",
    background: "#f8fafc",
    minHeight: "100vh",
  },
  title: {
    fontSize: "36px",
    fontWeight: "900",
    marginBottom: "5px",
    color: "#1f2937",
  },
  tagline: { fontSize: "18px", color: "#6b7280", marginBottom: "30px" },

  notificationBox: {
    position: "fixed",
    top: "25px",
    right: "25px",
    padding: "15px 20px",
    borderRadius: "10px",
    boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
    zIndex: 2000,
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },

  filterBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
    borderBottom: "1px solid #e5e7eb",
    paddingBottom: "15px",
  },
  filterBtn: {
    padding: "8px 15px",
    borderRadius: "8px",
    background: "#f3f4f6",
    border: "1px solid #d1d5db",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    color: "#4b5563",
    transition: "all 0.3s",
  },
  filterBtnActive: {
    background: "#1e3a8a",
    color: "white",
    borderColor: "#1e3a8a",
    boxShadow: "0 2px 5px rgba(30, 58, 138, 0.5)",
  },
//   downloadBtn: {
//     padding: "10px 20px",
//     borderRadius: "8px",
//     background: "#059669",
//     color: "white",
//     border: "none",
//     fontWeight: "700",
//     cursor: "pointer",
//     fontSize: "14px",
//     transition: "background-color 0.3s, transform 0.1s",
//   },

  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "25px",
  },
  summaryCardSpent: {
    background: "white",
    padding: "30px",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
    position: "relative",
    transition: "transform 0.2s",
    border: "2px solid #fee2e2",
    backgroundColor: "#fef2f2",
  },
  summaryCardBalance: {
    background: "white",
    padding: "30px",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
    position: "relative",
    transition: "transform 0.2s",
    border: "2px solid #d1fae5",
    backgroundColor: "#f0fdf4",
  },
  summaryCardCategory: {
    background: "white",
    padding: "30px",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
    position: "relative",
    transition: "transform 0.2s",
    border: "2px solid #fed7aa",
    backgroundColor: "#fff7ed",
  },
  summaryCardGoal: {
    background: "white",
    padding: "30px",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
    position: "relative",
    transition: "transform 0.2s",
    border: "2px solid #ddd6fe",
    backgroundColor: "#faf5ff",
  },
  summaryLabel: {
    fontSize: "14px",
    color: "#6b7280",
    margin: 0,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  summaryValue: {
    fontSize: "32px",
    fontWeight: "800",
    margin: 0,
    color: "#1f2937",
    marginTop: "5px",
  },

  goalDisplayContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "5px",
  },
  editIcon: { cursor: "pointer", color: "#6b7280", transition: "color 0.2s" },
  goalEditContainer: {
    display: "flex",
    gap: "8px",
    marginTop: "8px",
    alignItems: "center",
  },
  goalInput: {
    padding: "8px",
    width: "60%",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    fontSize: "16px",
  },
  goalSaveBtn: {
    padding: "8px 12px",
    background: "#10b981",
    color: "white",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "bold",
  },

  bottomGrid: {
    display: "grid",
    gridTemplateColumns: "2.5fr 1.5fr",
    gap: "25px",
    marginTop: "30px",
  },

  chartCard: {
    background: "white",
    padding: "30px",
    borderRadius: "16px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
  },
  sectionTitle: {
    fontSize: "22px",
    fontWeight: "700",
    marginBottom: "20px",
    color: "#1f2937",
  },
  chartWrapper: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-around",
    gap: "10px",
    height: "180px",
    paddingTop: "10px",
    borderBottom: "2px solid #e5e7eb",
    marginBottom: "15px",
  },
  chartItem: {
    textAlign: "center",
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  chartBar: {
    width: "30px",
    background: "linear-gradient(to top, #1e3a8a, #3b82f6)",
    borderRadius: "6px 6px 0 0",
    transition: "0.5s ease-out",
    minHeight: "5px",
  },
  chartDay: {
    marginTop: "10px",
    fontSize: "14px",
    color: "#4b5563",
    fontWeight: "600",
  },
  insightText: {
    fontSize: "15px",
    color: "#4b5563",
    paddingTop: "15px",
    borderTop: "1px dashed #e5e7eb",
    textAlign: "center",
  },

  recentCard: {
    background: "white",
    padding: "30px",
    borderRadius: "16px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
  },
  recentHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  toggleFormBtn: {
    background: "#f97316",
    color: "white",
    border: "none",
    padding: "8px 15px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "700",
    transition: "background-color 0.3s",
  },
  addForm: {
    display: "flex",
    gap: "10px",
    marginBottom: "20px",
    paddingBottom: "20px",
    borderBottom: "1px solid #f3f4f6",
    flexWrap: "wrap",
  },
  formInput: {
    padding: "10px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    fontSize: "14px",
    flexGrow: 1,
    minWidth: "80px",
  },
  addButton: {
    padding: "10px 15px",
    backgroundColor: "#10b981",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    transition: "background-color 0.2s",
  },
  updateButton: {
    padding: "10px 15px",
    backgroundColor: "#3b82f6",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    transition: "background-color 0.2s",
  },
  recentList: {
    marginTop: "15px",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },

  recentItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: "12px",
    borderBottom: "1px solid #e5e7eb",
  },
  recentName: {
    fontSize: "17px",
    fontWeight: "600",
    margin: 0,
    color: "#374151",
  },
  recentDate: {
    fontSize: "13px",
    color: "#6b7280",
    margin: 0,
    marginTop: "3px",
  },
  recentAmount: {
    fontSize: "18px",
    fontWeight: "800",
    color: "#ef4444",
    margin: 0,
  },
  noData: {
    fontSize: "15px",
    color: "#9ca3af",
    textAlign: "center",
    padding: "30px",
  },

  actionIcons: { display: "flex", gap: "10px", marginLeft: "15px" },
  editItemIcon: {
    cursor: "pointer",
    color: "#4b5563",
    transition: "color 0.2s",
  },
  deleteItemIcon: {
    cursor: "pointer",
    color: "#4b5563",
    transition: "color 0.2s",
  },
};
