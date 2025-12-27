import React, { useState, useMemo, useCallback } from "react";
import {
  CreditCard,
  Zap,
  Banknote,
  Shield,
  CheckCircle,
  X,
  Plus,
  ChevronDown,
  ChevronUp,
  Lock,
  Unlock,
} from "lucide-react";

// Helper function to format currency for display
const formatCurrency = (value) =>
  `₹${Number(value).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

// Filter periods for transactions
const TIME_RANGES = [
  { label: "1 Week", key: "week" },
  { label: "1 Month", key: "month" },
  { label: "3 Months", key: "3month" },
  { label: "6 Months", key: "6month" },
  { label: "1 Year", key: "year" },
];

// Helper for date formatting for transaction list
const formatTxDateDisplay = (dateString) => {
  try {
    if (!dateString) return "N/A";

    // Create the date object
    // If it's a simple date (10 chars), we append T00:00:00Z to avoid timezone shifts
    const normalizedDate =
      dateString.length === 10
        ? new Date(dateString + "T00:00:00Z")
        : new Date(dateString);

    if (isNaN(normalizedDate.getTime())) return dateString; // Fallback for invalid formats

    // Format options: "Tue, Dec 16 • 11:30 AM"
    return normalizedDate
      .toLocaleString("en-US", {
        weekday: "short", // "Tue"
        month: "short", // "Dec"
        day: "numeric", // "16"
        hour: "2-digit", // "11"
        minute: "2-digit", // "30"
        hour12: true, // "AM/PM"
      })
      .replace(",", ""); // Removes the first comma for a cleaner look
  } catch (error) {
    console.error("Format Error:", error);
    return dateString;
  }
};
export default function WalletPage({
  walletBalance,
  updateWalletBalance,
  allExpenses,
  filterExpensesByRange,
}) {
  // --- LOCAL STATE MANAGEMENT ---
  const [monthlyIncome, setMonthlyIncome] = useState(() => {
    const storedIncome = localStorage.getItem("monthly_income");
    return storedIncome ? parseFloat(storedIncome) : 0;
  });

  const [paymentMethods, setPaymentMethods] = useState([]);
  // New state to manage the expanded/detail view of a payment method
  const [expandedMethod, setExpandedMethod] = useState(null); // Holds the ID of the currently expanded method // UI States

  const [showAddMoney, setShowAddMoney] = useState(false);
  const [showIncomeSetup, setShowIncomeSetup] = useState(monthlyIncome === 0);
  const [showPaymentSelector, setShowPaymentSelector] = useState(false);
  const [showAddCardModal, setShowAddCardModal] = useState(null);
  const [showAddUPIMethod, setShowAddUPIMethod] = useState(false);

  const [addMoneyAmount, setAddMoneyAmount] = useState("");
  const [incomeInput, setIncomeInput] = useState(String(monthlyIncome));
  const [txFilterPeriod, setTxFilterPeriod] = useState("month");
  const [notification, setNotification] = useState(null);
  // Form states
  const [newCard, setNewCard] = useState({
    brand: "VISA",
    number: "",
    fullNumber: "",
    limit: "",
  });
  const [newUPI, setNewUPI] = useState({ id: "", name: "" }); // --- DERIVED STATE / MEMOIZED VALUES ---

  const currentMonthExpenses = useMemo(() => {
    const expenses = filterExpensesByRange
      ? filterExpensesByRange("month")
      : [];
    return expenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [filterExpensesByRange, allExpenses]);
  const remainingIncome = monthlyIncome - currentMonthExpenses; // --- POPUP NOTIFICATION HANDLER ---

  const showNotification = useCallback((message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  }, []); // --- 1. INCOME HANDLERS ---

  const handleIncomeSetup = (e) => {
    e.preventDefault();
    const income = parseFloat(incomeInput);
    if (isNaN(income) || income < 0)
      return showNotification("Invalid salary amount.", "error");
    setMonthlyIncome(income);
    localStorage.setItem("monthly_income", income);
    setShowIncomeSetup(false);
    showNotification(`Monthly Income set to ${formatCurrency(income)}!`);
  }; // --- 2. BALANCE HANDLERS ---

  const handleBalanceChange = (type) => {
    const amount = parseFloat(addMoneyAmount);
    if (isNaN(amount) || amount <= 0)
      return showNotification("Please enter a valid amount.", "error");

    const sign = type === "add" ? 1 : -1;
    let transactionName =
      type === "add" ? "Funds Added to Wallet" : "Wallet Withdrawal";

    if (type === "withdraw" && walletBalance < amount)
      return showNotification("Insufficient balance for withdrawal.", "error"); // Update Wallet Balance globally (assuming updateWalletBalance also updates localStorage)

    const newBalance = walletBalance + sign * amount;
    updateWalletBalance(newBalance, amount, type);

    showNotification(
      `${transactionName} of ${formatCurrency(amount)} successful!`
    ); // Reset Form
    setAddMoneyAmount("");
    setShowAddMoney(false);
  }; // --- 3. PAYMENT METHOD HANDLERS ---
  const cardColors = {
    VISA: "#6366f1",
    Mastercard: "#f43f5e",
    AMEX: "#10b981",
    RUPAY: "#f59e0b",
  };

  // Toggle full card/UPI details
  const toggleDetails = (id, fullNumber) => {
    // If the same card is clicked, collapse it. Otherwise, expand the new one.
    setExpandedMethod(
      expandedMethod === id ? null : { id, details: fullNumber }
    );
  };
  const handleAddCardSubmit = (e, cardType) => {
    e.preventDefault();
    const fullNumber = newCard.number.replace(/\s/g, "");

    if (fullNumber.length !== 16 || isNaN(fullNumber))
      return showNotification(
        "Please enter a valid 16-digit card number.",
        "error"
      );

    const limit = cardType === "Credit" ? parseFloat(newCard.limit) : null;
    const available = cardType === "Credit" ? limit : walletBalance;
    const newCardItem = {
      id: Date.now(),
      type: cardType,
      name: `${newCard.brand} Card`,
      details: `**** **** **** ${fullNumber.slice(-4)}`,
      fullDetails: fullNumber.match(/.{1,4}/g).join(" "), // Formatted 4-digit groups
      icon: cardType === "Credit" ? CreditCard : Banknote,
      color: cardColors[newCard.brand] || "#9ca3af",
      limit: limit,
      available: available,
    };

    setPaymentMethods((prev) => [newCardItem, ...prev]);
    setNewCard({ brand: "VISA", number: "", limit: "", fullNumber: "" });
    setShowAddCardModal(null);
    showNotification(`${cardType} added successfully!`);
  };

  const handleAddUPISubmit = (e) => {
    e.preventDefault();
    if (!newUPI.id.includes("@"))
      return showNotification("Please enter a valid UPI ID.", "error");

    const newUPIItem = {
      id: Date.now(),
      type: "UPI",
      name: newUPI.name || newUPI.id.split("@")[0].toUpperCase(),
      details: `UPI ID: ${newUPI.id}`,
      fullDetails: `ID: ${newUPI.id}`,
      icon: Zap,
      color: "#10b981",
      limit: null,
    };

    setPaymentMethods((prev) => [newUPIItem, ...prev]);
    setNewUPI({ id: "", name: "" });
    setShowAddUPIMethod(false);
    showNotification(`UPI ID added successfully!`);
  }; // --- 4. TRANSACTION FILTERING ---

  const filteredTransactions = useMemo(() => {
    if (!filterExpensesByRange) return []; // Get filtered expenses based on period

    const filteredData = filterExpensesByRange(txFilterPeriod); // All Debits (Expenses)

    const expensesTxs = filteredData.map((exp) => ({
      id: exp.id,
      name: `Expense: ${exp.name}`,
      amount: exp.amount,
      date: exp.date,
      type: "pay",
      timestamp: new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }),
    })); // All Credits (Mocking income/deposit transactions) // NOTE: This mock filtering is imperfect since filterExpensesByRange doesn't return startDate,
    // but we use the date property of the expenses to estimate the start date range for credits.
    const earliestExpenseDate =
      filteredData.length > 0
        ? new Date(filteredData[filteredData.length - 1].date)
        : new Date();

    const mockDepositTxs = [
      {
        id: 901,
        name: "Salary Deposit",
        amount: monthlyIncome,
        date: new Date().toISOString().split("T")[0],
        type: "add",
        timestamp: "09:00 AM",
      },
      {
        id: 902,
        name: "Wallet Top-up",
        amount: 5000,
        date: "2025-02-20",
        type: "add",
        timestamp: "03:30 PM",
      },
    ];

    const depositTxs = mockDepositTxs.filter(
      (tx) => tx.amount > 0 && new Date(tx.date) >= earliestExpenseDate
    ); // Merge Debits and Credits, and sort by date/time

    return [...expensesTxs, ...depositTxs].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
  }, [txFilterPeriod, filterExpensesByRange, allExpenses, monthlyIncome]);

  return (
    <div style={styles.container}>
                  <h1 style={styles.title}>Wallet & Payments Hub</h1>     {" "}
      <p style={styles.subTitle}>
        Track your funds, manage payment methods, and monitor your monthly
        budget.
      </p>
            {/* GLOBAL NOTIFICATION POPUP */}     {" "}
      {notification && (
        <div
          style={{
            ...styles.notificationBox,
            background: notification.type === "error" ? "#fef2f2" : "#f0fdf4",
            border: `1px solid ${
              notification.type === "error" ? "#fca5a5" : "#4ade80"
            }`,
          }}
        >
                   {" "}
          {notification.type === "error" ? (
            <X size={20} style={{ color: "#dc2626" }} />
          ) : (
            <CheckCircle size={20} style={{ color: "#10b981" }} />
          )}
                   {" "}
          <p
            style={{
              color: notification.type === "error" ? "#dc2626" : "#10b981",
              fontWeight: "600",
              margin: 0,
            }}
          >
                        {notification.message}         {" "}
          </p>
                 {" "}
        </div>
      )}
           {" "}
      {/* INCOME SETUP MODAL (Shows if income is 0 or user clicks edit) */}     {" "}
      {showIncomeSetup && (
        <div style={styles.modalOverlay}>
                   {" "}
          <form onSubmit={handleIncomeSetup} style={styles.modalContent}>
                       {" "}
            <h3 style={styles.modalTitle}>Set Your Monthly Income 💰</h3>       
               {" "}
            <p style={{ color: "#6b7280", fontSize: "14px" }}>
              Enter your gross monthly salary/income to enable comprehensive
              budget tracking.
            </p>
                       {" "}
            <input
              type="number"
              placeholder="e.g., 50000"
              value={incomeInput}
              onChange={(e) => setIncomeInput(e.target.value)}
              style={styles.modalInput}
              min="0"
              step="1"
              required
            />
                       {" "}
            <div style={styles.modalActions}>
                           {" "}
              <button
                type="submit"
                style={{ ...styles.modalActionBtn, background: "#10b981" }}
              >
                Save Income
              </button>
                           {" "}
              <button
                type="button"
                onClick={() => setShowIncomeSetup(false)}
                style={{ ...styles.modalActionBtn, background: "#9ca3af" }}
              >
                Cancel
              </button>
                         {" "}
            </div>
                     {" "}
          </form>
                 {" "}
        </div>
      )}
            {/* BALANCE CARD & INCOME WIDGETS */}     {" "}
      <div style={styles.balanceGrid}>
                  {/* Main Balance Card */}         {" "}
        <div style={styles.balanceCard}>
                       {" "}
          <p style={styles.balanceLabel}>Current Wallet Balance</p>             {" "}
          <h2 style={styles.balanceValue}>{formatCurrency(walletBalance)}</h2> 
                     {" "}
          <p style={styles.balanceInsight}>
                             {" "}
            <Shield size={16} style={{ marginRight: "8px" }} /> Securely held
            funds for immediate use.              {" "}
          </p>
                       {" "}
          <div style={styles.balanceActions}>
                             {" "}
            <button
              style={{ ...styles.actionBtn, background: "#10b981" }}
              onClick={() => {
                setAddMoneyAmount("");
                setShowAddMoney(true);
              }}
            >
                                    Add Funds                  {" "}
            </button>
                             {" "}
            <button
              style={{ ...styles.actionBtn, background: "#ef4444" }}
              onClick={() => {
                setAddMoneyAmount("");
                setShowAddMoney(true);
              }}
            >
                                    Withdraw                  {" "}
            </button>
                         {" "}
          </div>
                   {" "}
        </div>
                            {/* Income Widget */}         {" "}
        <div style={styles.incomeCard}>
                        <p style={styles.incomeLabel}>Monthly Income/Salary</p> 
                     {" "}
          <h3 style={styles.incomeValue}>{formatCurrency(monthlyIncome)}</h3>   
                   {" "}
          <p style={styles.incomeBudget}>
                              Remaining to Spend:                  {" "}
            <span
              style={{ color: remainingIncome >= 0 ? "#10b981" : "#ef4444" }}
            >
                                    {formatCurrency(remainingIncome)}           
                   {" "}
            </span>
                         {" "}
          </p>
                       {" "}
          <p style={styles.incomeSubtitle}>
                              Current Month Expenses:{" "}
            {formatCurrency(currentMonthExpenses)}             {" "}
          </p>
                       {" "}
          <button
            style={styles.incomeEditBtn}
            onClick={() => {
              setIncomeInput(String(monthlyIncome));
              setShowIncomeSetup(true);
            }}
          >
                              Edit Income              {" "}
          </button>
                   {" "}
        </div>
             {" "}
      </div>
            {/* ADD/WITHDRAW MODAL */}     {" "}
      {showAddMoney && (
        <div style={styles.modalOverlay}>
                   {" "}
          <div style={styles.modalContent}>
                        <h3 style={styles.modalTitle}>Update Wallet Balance</h3>
                       {" "}
            <p style={{ color: "#6b7280", fontSize: "14px" }}>
              Amount to add or withdraw:
            </p>
                       {" "}
            <input
              type="number"
              placeholder="Amount (e.g., 500)"
              value={addMoneyAmount}
              onChange={(e) => setAddMoneyAmount(e.target.value)}
              style={styles.modalInput}
              min="1"
              step="0.01"
              required
            />
                       {" "}
            <div style={styles.modalActions}>
                           {" "}
              <button
                onClick={() => handleBalanceChange("add")}
                style={{ ...styles.modalActionBtn, background: "#10b981" }}
              >
                Add Funds
              </button>
                           {" "}
              <button
                onClick={() => handleBalanceChange("withdraw")}
                style={{ ...styles.modalActionBtn, background: "#ef4444" }}
              >
                Withdraw
              </button>
                           {" "}
              <button
                onClick={() => {
                  setShowAddMoney(false);
                  setAddMoneyAmount("");
                }}
                style={{ ...styles.modalActionBtn, background: "#9ca3af" }}
              >
                Cancel
              </button>
                         {" "}
            </div>
                     {" "}
          </div>
                 {" "}
        </div>
      )}
            {/* GRID: PAYMENT METHODS + TRANSACTIONS */}     {" "}
      <div style={styles.grid}>
                        {/* PAYMENT METHODS */}       {" "}
        <div style={styles.cardSection}>
                    <h2 style={styles.sectionTitle}>Payment Methods</h2>       
           {" "}
          <p style={styles.sectionDesc}>
            Manage your linked cards and UPI IDs for seamless transfers.
          </p>
                   {" "}
          <div style={styles.cardsList}>
                       {" "}
            {paymentMethods.length > 0 ? (
              paymentMethods.map((method) => (
                <div
                  key={method.id}
                  style={{ ...styles.cardItem, borderLeftColor: method.color }}
                >
                                 {" "}
                  <div style={styles.cardDetailRow}>
                                       {" "}
                    <method.icon size={20} style={{ color: method.color }} />   
                                   {" "}
                    <p style={styles.cardBrand}>
                      {method.type}: {method.name}
                    </p>
                    {/* Toggle Button for Details */}
                    {method.type !== "UPI" && (
                      <div
                        onClick={() =>
                          toggleDetails(method.id, method.fullDetails)
                        }
                        style={styles.toggleDetailsBtn}
                      >
                        {expandedMethod?.id === method.id ? (
                          <Unlock size={16} style={{ color: "#0ea5e9" }} />
                        ) : (
                          <Lock size={16} style={{ color: "#6b7280" }} />
                        )}
                      </div>
                    )}
                                   {" "}
                  </div>
                  {/* Display Details - Dynamically showing full or masked */} 
                               {" "}
                  <p style={styles.cardNumber}>
                    {expandedMethod?.id === method.id
                      ? method.fullDetails
                      : method.details}
                  </p>
                                 {" "}
                  {method.limit && (
                    <div style={styles.cardLimit}>
                                             {" "}
                      <p>Limit: {formatCurrency(method.limit)}</p>             
                               {" "}
                      <p>Available: {formatCurrency(method.available)}</p>     
                                   {" "}
                    </div>
                  )}
                                 {" "}
                  <button
                    onClick={() =>
                      setPaymentMethods(
                        paymentMethods.filter((m) => m.id !== method.id)
                      )
                    }
                    style={styles.removeCardBtn}
                  >
                                        Remove                {" "}
                  </button>
                               {" "}
                </div>
              ))
            ) : (
              <p style={styles.noDataSmall}>
                No payment methods linked. Click '+' to add one.
              </p>
            )}
                     {" "}
          </div>
                   {" "}
          <button
            style={styles.addCardBtn}
            onClick={() => setShowPaymentSelector(true)}
          >
                        <Plus size={18} style={{ marginRight: "8px" }} /> Add
            New Method          {" "}
          </button>
                 {" "}
        </div>
                {/* --- MODAL FLOW FOR ADDING PAYMENT METHOD --- */}       {" "}
        {/* 1. Payment Method Selector */}       {" "}
        {showPaymentSelector && (
          <div style={styles.modalOverlay}>
                           {" "}
            <div style={styles.modalContent}>
                                 {" "}
              <h3 style={styles.modalTitle}>Choose Payment Type</h3>           
                     {" "}
              <p style={{ color: "#6b7280", marginBottom: "20px" }}>
                Select the type of account you wish to link.
              </p>
                                 {" "}
              <div style={styles.methodSelectorGrid}>
                                       {" "}
                <button
                  style={styles.methodSelectorBtn}
                  onClick={() => {
                    setShowPaymentSelector(false);
                    setShowAddCardModal("Credit");
                  }}
                >
                                             {" "}
                  <CreditCard size={24} style={{ color: "#f43f5e" }} /> Credit
                  Card                        {" "}
                </button>
                                       {" "}
                <button
                  style={styles.methodSelectorBtn}
                  onClick={() => {
                    setShowPaymentSelector(false);
                    setShowAddCardModal("Debit");
                  }}
                >
                                             {" "}
                  <Banknote size={24} style={{ color: "#6366f1" }} /> Debit Card
                                         {" "}
                </button>
                                       {" "}
                <button
                  style={styles.methodSelectorBtn}
                  onClick={() => {
                    setShowPaymentSelector(false);
                    setShowAddUPIMethod(true);
                  }}
                >
                                             {" "}
                  <Zap size={24} style={{ color: "#10b981" }} /> UPI ID        
                                 {" "}
                </button>
                                   {" "}
              </div>
                                 {" "}
              <div style={{ ...styles.modalActions, justifyContent: "center" }}>
                                       {" "}
                <button
                  onClick={() => setShowPaymentSelector(false)}
                  style={{ ...styles.modalActionBtn, background: "#9ca3af" }}
                >
                  Cancel
                </button>
                                   {" "}
              </div>
                             {" "}
            </div>
                       {" "}
          </div>
        )}
                {/* 2. Add Credit/Debit Card Modal */}       {" "}
        {showAddCardModal && (
          <div style={styles.modalOverlay}>
                           {" "}
            <form
              onSubmit={(e) => handleAddCardSubmit(e, showAddCardModal)}
              style={styles.modalContent}
            >
                                 {" "}
              <h3 style={styles.modalTitle}>Link {showAddCardModal} Card</h3>   
                                                 {" "}
              <select
                name="brand"
                value={newCard.brand}
                onChange={(e) =>
                  setNewCard((prev) => ({ ...prev, brand: e.target.value }))
                }
                style={styles.modalInput}
              >
                                        <option value="VISA">VISA</option>     
                                  <option value="Mastercard">Mastercard</option>
                                        <option value="AMEX">AMEX</option>     
                                  <option value="RUPAY">RUPAY</option>         
                         {" "}
              </select>
                                 {" "}
              <input
                type="text"
                name="number"
                placeholder="16-Digit Card Number (e.g., 1234 5678 9012 3456)"
                value={newCard.number}
                onChange={(e) =>
                  setNewCard((prev) => ({ ...prev, number: e.target.value }))
                }
                style={styles.modalInput}
                maxLength="19"
                required
              />
                                                     {" "}
              {showAddCardModal === "Credit" && (
                <input
                  type="number"
                  name="limit"
                  placeholder="Credit Limit"
                  value={newCard.limit}
                  onChange={(e) =>
                    setNewCard((prev) => ({ ...prev, limit: e.target.value }))
                  }
                  style={styles.modalInput}
                  min="1"
                  required
                />
              )}
                                 {" "}
              <div style={styles.modalActions}>
                                       {" "}
                <button
                  type="submit"
                  style={{ ...styles.modalActionBtn, background: "#0ea5e9" }}
                >
                  Link Card
                </button>
                                       {" "}
                <button
                  type="button"
                  onClick={() => setShowAddCardModal(null)}
                  style={{ ...styles.modalActionBtn, background: "#9ca3af" }}
                >
                  Cancel
                </button>
                                   {" "}
              </div>
                             {" "}
            </form>
                       {" "}
          </div>
        )}
                        {/* 3. Add UPI ID Modal */}       {" "}
        {showAddUPIMethod && (
          <div style={styles.modalOverlay}>
                           {" "}
            <form onSubmit={handleAddUPISubmit} style={styles.modalContent}>
                                  <h3 style={styles.modalTitle}>Link UPI ID</h3>
                                 {" "}
              <input
                type="text"
                name="id"
                placeholder="Your UPI ID (e.g., name@bank)"
                value={newUPI.id}
                onChange={(e) =>
                  setNewUPI((prev) => ({ ...prev, id: e.target.value }))
                }
                style={styles.modalInput}
                required
              />
                                 {" "}
              <input
                type="text"
                name="name"
                placeholder="Name (e.g., PhonePe, Google Pay) (Optional)"
                value={newUPI.name}
                onChange={(e) =>
                  setNewUPI((prev) => ({ ...prev, name: e.target.value }))
                }
                style={styles.modalInput}
              />
                                 {" "}
              <div style={styles.modalActions}>
                                       {" "}
                <button
                  type="submit"
                  style={{ ...styles.modalActionBtn, background: "#10b981" }}
                >
                  Link UPI
                </button>
                                       {" "}
                <button
                  type="button"
                  onClick={() => setShowAddUPIMethod(false)}
                  style={{ ...styles.modalActionBtn, background: "#9ca3af" }}
                >
                  Cancel
                </button>
                                   {" "}
              </div>
                             {" "}
            </form>
                       {" "}
          </div>
        )}
                {/* TRANSACTIONS */}       {" "}
        <div style={styles.cardSection}>
                   {" "}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
                         {" "}
            <h2 style={styles.sectionTitle}>Transaction History</h2>           
             {" "}
            <select
              value={txFilterPeriod}
              onChange={(e) => setTxFilterPeriod(e.target.value)}
              style={styles.txFilterSelect}
            >
                               {" "}
              {TIME_RANGES.map((range) => (
                <option key={range.key} value={range.key}>
                  {range.label}
                </option>
              ))}
                           {" "}
            </select>
                     {" "}
          </div>
                   {" "}
          <p style={styles.sectionDesc}>
            Showing {txFilterPeriod.toUpperCase()} activity. Debits are expenses
            you entered.
          </p>
                             {" "}
          <div style={styles.txList}>
                       {" "}
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((tx) => (
                <div key={tx.id} style={styles.txItem}>
                                 {" "}
                  <div>
                                      <p style={styles.txName}>{tx.name}</p>   
                                 {" "}
                    <p style={styles.txDate}>
                                           {" "}
                      {formatTxDateDisplay(tx.date, tx.timestamp)}             
                         {" "}
                    </p>
                                   {" "}
                  </div>
                                 {" "}
                  <p
                    style={{
                      ...styles.txAmount,
                      color: tx.type === "add" ? "#10b981" : "#ef4444",
                    }}
                  >
                                     {" "}
                    {(tx.type === "add" ? "+ " : "- ") +
                      formatCurrency(tx.amount).substring(1)}
                                   {" "}
                  </p>
                               {" "}
                </div>
              ))
            ) : (
              <p style={styles.noData}>
                No transactions found for the selected period.
              </p>
            )}
                     {" "}
          </div>
                 {" "}
        </div>
             {" "}
      </div>
         {" "}
    </div>
  );
}

// ---------------- STYLES ----------------
const styles = {
  container: {
    padding: "30px",
    fontFamily: "Arial, sans-serif",
    background: "#f9fafb",
    minHeight: "100vh",
  },
  title: {
    fontSize: "32px",
    fontWeight: "800",
    marginBottom: "5px",
    color: "#1f2937",
  },
  subTitle: { fontSize: "16px", color: "#6b7280", marginBottom: "30px" }, // Notification Box
  notificationBox: {
    position: "fixed",
    top: "20px",
    right: "20px",
    padding: "15px 20px",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    zIndex: 2000,
    display: "flex",
    alignItems: "center",
    gap: "10px",
  }, // Balance and Income Grid

  balanceGrid: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: "20px",
    marginBottom: "28px",
  }, // Balance Card

  balanceCard: {
    background: "linear-gradient(135deg, #1e3a8a, #3b82f6)",
    color: "white",
    padding: "30px",
    borderRadius: "16px",
    boxShadow: "0 8px 15px rgba(0,0,0,0.15)",
  },
  balanceLabel: { fontSize: "16px", opacity: 0.9, margin: 0 },
  balanceValue: {
    fontSize: "48px",
    fontWeight: "700",
    marginTop: "6px",
    margin: 0,
    textShadow: "1px 1px 3px rgba(0,0,0,0.2)",
  },
  balanceInsight: {
    display: "flex",
    alignItems: "center",
    fontSize: "14px",
    opacity: 0.8,
    marginTop: "10px",
    borderTop: "1px solid rgba(255,255,255,0.3)",
    paddingTop: "10px",
  },
  balanceActions: { marginTop: "25px", display: "flex", gap: "16px" },
  actionBtn: {
    padding: "12px 20px",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontWeight: "600",
    cursor: "pointer",
    fontSize: "16px",
    transition: "background-color 0.2s",
  }, // Income Card

  incomeCard: {
    background: "#fff",
    padding: "25px",
    borderRadius: "16px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
    border: "1px solid #e5e7eb",
    position: "relative",
  },
  incomeLabel: { fontSize: "14px", color: "#4b5563", margin: 0 },
  incomeValue: {
    fontSize: "36px",
    fontWeight: "700",
    marginTop: "5px",
    margin: 0,
    color: "#10b981",
  },
  incomeBudget: {
    fontSize: "18px",
    fontWeight: "600",
    marginTop: "15px",
    borderTop: "1px dashed #e5e7eb",
    paddingTop: "10px",
    margin: 0,
  },
  incomeSubtitle: {
    fontSize: "14px",
    color: "#6b7280",
    marginTop: "5px",
    margin: 0,
  },
  incomeEditBtn: {
    position: "absolute",
    top: "15px",
    right: "15px",
    background: "#f59e0b",
    color: "white",
    border: "none",
    padding: "5px 10px",
    borderRadius: "6px",
    fontSize: "12px",
    cursor: "pointer",
    fontWeight: "600",
  }, // Grid (Payment Methods + Transactions)

  grid: { display: "grid", gridTemplateColumns: "1fr 2fr", gap: "24px" }, // Payment Methods Section

  cardSection: {
    background: "white",
    padding: "25px",
    borderRadius: "16px",
    boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
  },
  sectionTitle: {
    fontSize: "20px",
    fontWeight: "700",
    marginBottom: "5px",
    color: "#1f2937",
  },
  sectionDesc: {
    fontSize: "14px",
    color: "#6b7280",
    marginBottom: "15px",
    borderBottom: "1px solid #f3f4f6",
    paddingBottom: "10px",
  },
  cardsList: { display: "flex", flexDirection: "column", gap: "15px" },
  cardItem: {
    padding: "15px",
    borderRadius: "12px",
    boxShadow: "0 4px 8px rgba(0,0,0,0.05)",
    borderLeft: "5px solid",
    background: "#f9fafb",
    position: "relative",
    transition: "transform 0.2s, box-shadow 0.2s",
    cursor: "pointer",
  },
  cardDetailRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    justifyContent: "space-between", // Changed to space-between
  },
  cardBrand: {
    fontSize: "16px",
    fontWeight: "600",
    color: "#374151",
    margin: 0,
    flexGrow: 1,
  },
  cardNumber: {
    fontSize: "14px",
    fontWeight: "normal",
    color: "#4b5563",
    marginTop: "5px",
    marginBottom: "8px",
    margin: 0,
    letterSpacing: "1px",
  },
  cardLimit: {
    fontSize: "12px",
    display: "flex",
    gap: "15px",
    color: "#6b7280",
  },
  removeCardBtn: {
    position: "absolute",
    top: "10px",
    right: "10px",
    background: "#dc2626",
    color: "white",
    border: "none",
    borderRadius: "6px",
    padding: "5px 10px",
    fontSize: "12px",
    cursor: "pointer",
  },
  addCardBtn: {
    marginTop: "20px",
    width: "100%",
    padding: "12px",
    background: "#0ea5e9",
    color: "white",
    border: "none",
    borderRadius: "10px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "background-color 0.2s",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  toggleDetailsBtn: {
    padding: "5px",
    borderRadius: "50%",
    cursor: "pointer",
    transition: "background-color 0.2s",
  },

  noDataSmall: {
    fontSize: "14px",
    color: "#9ca3af",
    textAlign: "center",
    padding: "10px",
  }, // Transactions

  txFilterSelect: {
    padding: "8px 12px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    fontSize: "14px",
  },
  txList: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    marginTop: "20px",
    maxHeight: "400px",
    overflowY: "auto",
  },
  txItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: "10px",
    borderBottom: "1px solid #e5e7eb",
  },
  txName: { fontSize: "16px", fontWeight: "600", margin: 0, color: "#374151" },
  txDate: { fontSize: "12px", color: "#6b7280", margin: 0 },
  txAmount: { fontSize: "18px", fontWeight: "700", margin: 0 },
  noData: {
    fontSize: "14px",
    color: "#9ca3af",
    textAlign: "center",
    padding: "20px",
  }, // Modal Styles

  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modalContent: {
    background: "white",
    padding: "30px",
    borderRadius: "12px",
    boxShadow: "0 12px 24px rgba(0, 0, 0, 0.3)",
    width: "400px",
  },
  modalTitle: {
    fontSize: "24px",
    fontWeight: "700",
    marginBottom: "15px",
    color: "#1f2937",
  },
  modalInput: {
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    fontSize: "16px",
    boxSizing: "border-box",
  },
  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "10px",
  },
  modalActionBtn: {
    padding: "10px 15px",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "opacity 0.2s",
  }, // Payment Selector Grid
  methodSelectorGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "15px",
  },
  methodSelectorBtn: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "20px 10px",
    borderRadius: "10px",
    border: "1px solid #d1d5db",
    background: "#fff",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "600",
    gap: "8px",
    transition: "background-color 0.2s",
    "&:hover": { background: "#f3f4f6" },
  },
};
