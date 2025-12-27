import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  PieChart,
  Wallet,
  FileText,
  User,
  Settings,
  LogOut,
  X,
  Edit2,
  Home,
  IndianRupee,
  Users,
  Plus,
  Search,
  ChevronRight,
  Upload,
  Download,
  Share2,
  Phone,
  Eye,
  Calendar,
} from "lucide-react";

// --- INITIAL DATA ---
const INITIAL_USER = {
  name: "Mahendiran",
  email: "mahi23@gmail.com",
  username: "mahendiran",
  avatarUrl: `https://i.pravatar.cc/70?u=mahi`,
};

const INITIAL_EXPENSES = [];
const INITIAL_WALLET_BALANCE = 0;
const INITIAL_CUSTOMER_DATA = { transactions: [] };

// --- Local Storage Keys ---
const LOCAL_STORAGE_KEY_FINANCE = "expense_dashboard_data_v5_finance";
const LOCAL_STORAGE_KEY_CUSTOMERS = "expense_dashboard_data_v5_customers";
const LOCAL_STORAGE_KEY_USER = "user_profile_v5";

// --- DATA PERSISTENCE HOOK ---
const usePersistedState = (key, initialState) => {
  const [state, setState] = useState(() => {
    try {
      const storedValue = localStorage.getItem(key);
      if (storedValue) {
        const parsedValue = JSON.parse(storedValue);
        return { ...initialState, ...parsedValue };
      }
      return initialState;
    } catch (error) {
      console.error("Error reading localStorage:", error);
      return initialState;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.error("Error writing localStorage:", error);
    }
  }, [key, state]);

  return [state, setState];
};

// --- HELPER FUNCTIONS ---
const formatCurrency = (value) => {
  return `₹${Number(Math.abs(value)).toLocaleString("en-IN")}`;
};

const formatDateTime = (isoString) => {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "N/A";
  const now = new Date();
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
  if (diffDays === 0)
    return `Today, ${date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  if (diffDays === 1)
    return `Yesterday, ${date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
  return `${date.toLocaleDateString("en-IN")}, ${date.toLocaleTimeString(
    "en-IN",
    { hour: "2-digit", minute: "2-digit" }
  )}`;
};

// --- CSV PARSER ---
const parseCSVData = (text) => {
  const lines = text.split("\n");
  return lines
    .slice(1)
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const [name, mobile, amount, type, notes] = line
        .split(",")
        .map((item) => item?.trim());
      return {
        name,
        mobile: mobile || "",
        amount: parseFloat(amount),
        type: type?.toUpperCase() === "GET" ? "GET" : "GIVE",
        notes: notes || "",
        date: new Date().toISOString(),
        id: Date.now() + Math.random(),
      };
    });
};

const downloadSampleCSV = () => {
  const sampleData = `Name,Mobile,Amount,Type,Notes
Rajesh Kumar,9876543210,5000,GIVE,Payment for goods
Priya Sharma,9123456789,3000,GET,Supplier payment
Amit Patel,9988776655,2500,GIVE,Product delivery
Sunita Verma,9876512345,4000,GET,Material purchase`;

  const blob = new Blob([sampleData], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sample_customer_upload.csv";
  a.click();
  window.URL.revokeObjectURL(url);
};

// --- REPORT GENERATION FUNCTIONS ---
const generateCSVReport = (data, timeRange) => {
  let csv = `Transaction Report - ${timeRange}\n`;
  csv += `Generated on: ${new Date().toLocaleString("en-IN")}\n\n`;
  csv += "Name,Mobile,Transaction Type,Amount,Date & Time,Notes\n";

  data.forEach((tx) => {
    csv += `${tx.name},${tx.mobile || "N/A"},${tx.type},${
      tx.amount
    },${formatDateTime(tx.date)},"${tx.notes || ""}"\n`;
  });

  const totalGive = data
    .filter((tx) => tx.type === "GIVE")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalGet = data
    .filter((tx) => tx.type === "GET")
    .reduce((sum, tx) => sum + tx.amount, 0);

  csv += `\nSummary\n`;
  csv += `Total Given,${formatCurrency(totalGive)}\n`;
  csv += `Total Received,${formatCurrency(totalGet)}\n`;
  csv += `Net Balance,${formatCurrency(totalGive - totalGet)}\n`;

  return csv;
};

const generateExcelReport = (data, timeRange) => {
  // For Excel, we'll use HTML table format that Excel can open
  let html = `<html><head><meta charset="utf-8"><title>Transaction Report</title></head><body>`;
  html += `<h2>Transaction Report - ${timeRange}</h2>`;
  html += `<p>Generated on: ${new Date().toLocaleString("en-IN")}</p><br>`;
  html += `<table border="1" cellpadding="5" cellspacing="0">`;
  html += `<tr><th>Name</th><th>Mobile</th><th>Type</th><th>Amount</th><th>Date & Time</th><th>Notes</th></tr>`;

  data.forEach((tx) => {
    html += `<tr>`;
    html += `<td>${tx.name}</td>`;
    html += `<td>${tx.mobile || "N/A"}</td>`;
    html += `<td>${tx.type}</td>`;
    html += `<td>${formatCurrency(tx.amount)}</td>`;
    html += `<td>${formatDateTime(tx.date)}</td>`;
    html += `<td>${tx.notes || ""}</td>`;
    html += `</tr>`;
  });

  const totalGive = data
    .filter((tx) => tx.type === "GIVE")
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalGet = data
    .filter((tx) => tx.type === "GET")
    .reduce((sum, tx) => sum + tx.amount, 0);

  html += `</table><br><h3>Summary</h3>`;
  html += `<p>Total Given: ${formatCurrency(totalGive)}</p>`;
  html += `<p>Total Received: ${formatCurrency(totalGet)}</p>`;
  html += `<p>Net Balance: ${formatCurrency(totalGive - totalGet)}</p>`;
  html += `</body></html>`;

  return html;
};

// --- TRANSACTION MODAL ---
function TransactionModal({ isOpen, onClose, transaction, onSave }) {
  const [name, setName] = useState(transaction?.name || "");
  const [mobile, setMobile] = useState(transaction?.mobile || "");
  const [amount, setAmount] = useState(transaction?.amount || "");
  const [type, setType] = useState(transaction?.type || "GIVE");
  const [notes, setNotes] = useState(transaction?.notes || "");

  useEffect(() => {
    if (transaction) {
      setName(transaction.name || "");
      setMobile(transaction.mobile || "");
      setAmount(transaction.amount || "");
      setType(transaction.type || "GIVE");
      setNotes(transaction.notes || "");
    }
  }, [transaction]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !amount) return alert("Please fill required fields");
    onSave({
      id: transaction?.id,
      name,
      mobile,
      amount: parseFloat(amount),
      type,
      notes,
      date: transaction?.date || new Date().toISOString(),
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div style={modalStylesCustomer.overlay} onClick={onClose}>
      <div
        style={modalStylesCustomer.modal}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={modalStylesCustomer.title}>
          {transaction ? "Edit" : "New"} Transaction
        </h3>
        <form onSubmit={handleSubmit} style={modalStylesCustomer.form}>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            style={modalStylesCustomer.select}
          >
            <option value="GIVE">You Gave (Customer owes you)</option>
            <option value="GET">You Got (You owe supplier)</option>
          </select>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name *"
            style={modalStylesCustomer.input}
            required
          />
          <input
            type="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="Mobile Number (Optional)"
            style={modalStylesCustomer.input}
            pattern="[0-9]{10}"
            maxLength="10"
          />
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount *"
            style={modalStylesCustomer.input}
            required
            step="0.01"
          />
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes (Optional)"
            style={modalStylesCustomer.textarea}
          />
          <div style={modalStylesCustomer.actions}>
            <button
              type="button"
              onClick={onClose}
              style={modalStylesCustomer.cancelBtn}
            >
              Cancel
            </button>
            <button type="submit" style={modalStylesCustomer.saveBtn}>
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- REPORT DOWNLOAD MODAL ---
function ReportDownloadModal({ isOpen, onClose, transactions }) {
  const [timeRange, setTimeRange] = useState("all");

  const getFilteredTransactions = () => {
    const now = new Date();
    const start = new Date();

    switch (timeRange) {
      case "day":
        start.setDate(now.getDate() - 1);
        break;
      case "week":
        start.setDate(now.getDate() - 7);
        break;
      case "month":
        start.setMonth(now.getMonth() - 1);
        break;
      case "6month":
        start.setMonth(now.getMonth() - 6);
        break;
      case "year":
        start.setFullYear(now.getFullYear() - 1);
        break;
      case "all":
      default:
        return transactions;
    }

    return transactions.filter((tx) => new Date(tx.date) >= start);
  };

  const handleDownload = (format) => {
    const filteredData = getFilteredTransactions();

    if (filteredData.length === 0) {
      alert("No transactions found for the selected time range");
      return;
    }

    const timeRangeLabels = {
      day: "Last 24 Hours",
      week: "Last 7 Days",
      month: "Last Month",
      "6month": "Last 6 Months",
      year: "Last Year",
      all: "All Time",
    };

    if (format === "csv") {
      const csv = generateCSVReport(filteredData, timeRangeLabels[timeRange]);
      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Transaction_Report_${timeRange}_${
        new Date().toISOString().split("T")[0]
      }.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } else if (format === "excel") {
      const html = generateExcelReport(
        filteredData,
        timeRangeLabels[timeRange]
      );
      const blob = new Blob([html], { type: "application/vnd.ms-excel" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Transaction_Report_${timeRange}_${
        new Date().toISOString().split("T")[0]
      }.xls`;
      a.click();
      window.URL.revokeObjectURL(url);
    }

    onClose();
  };

  if (!isOpen) return null;

  const filteredCount = getFilteredTransactions().length;

  return (
    <div style={reportDownloadModalStyles.overlay} onClick={onClose}>
      <div
        style={reportDownloadModalStyles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={reportDownloadModalStyles.header}>
          <h3>Download Transaction Report</h3>
          <button onClick={onClose} style={reportDownloadModalStyles.closeBtn}>
            <X size={20} />
          </button>
        </div>

        <div style={reportDownloadModalStyles.body}>
          <label style={reportDownloadModalStyles.label}>
            Select Time Range:
          </label>
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            style={reportDownloadModalStyles.select}
          >
            <option value="day">Last 24 Hours</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last Month</option>
            <option value="6month">Last 6 Months</option>
            <option value="year">Last Year</option>
            <option value="all">All Time</option>
          </select>

          <p style={reportDownloadModalStyles.info}>
            {filteredCount} transaction(s) found in this range
          </p>

          <div style={reportDownloadModalStyles.buttonGroup}>
            <button
              onClick={() => handleDownload("csv")}
              style={reportDownloadModalStyles.downloadBtn}
              disabled={filteredCount === 0}
            >
              <Download size={18} style={{ marginRight: "8px" }} />
              Download CSV
            </button>
            <button
              onClick={() => handleDownload("excel")}
              style={{
                ...reportDownloadModalStyles.downloadBtn,
                background: "#10b981",
              }}
              disabled={filteredCount === 0}
            >
              <Download size={18} style={{ marginRight: "8px" }} />
              Download Excel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- CUSTOMERS COMPONENT ---
function Customers({
  customerTransactions,
  addCustomerCredit,
  updateCustomerCredit,
}) {
  const [currentTab, setCurrentTab] = useState("customers");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchBy, setSearchBy] = useState("name");
  const [sortKey, setSortKey] = useState("latest");
  const [filterBy, setFilterBy] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  const groupedTransactions = useMemo(() => {
    const groups = {};
    customerTransactions.forEach((tx) => {
      if (!groups[tx.name]) {
        groups[tx.name] = {
          name: tx.name,
          transactions: [],
          balance: 0,
        };
      }
      groups[tx.name].transactions.push(tx);
      groups[tx.name].balance += tx.type === "GIVE" ? tx.amount : -tx.amount;
    });
    return Object.values(groups).map((g) => ({
      ...g,
      latestDate: Math.max(
        ...g.transactions.map((t) => new Date(t.date).getTime())
      ),
    }));
  }, [customerTransactions]);

  const filteredAndSortedGroups = useMemo(() => {
    let list = groupedTransactions.filter((group) => {
      const isCustomer = group.balance >= 0;

      if (currentTab === "customers" && !isCustomer) return false;
      if (currentTab === "suppliers" && isCustomer) return false;

      if (searchTerm) {
        if (searchBy === "name") {
          if (!group.name.toLowerCase().includes(searchTerm.toLowerCase()))
            return false;
        } else if (searchBy === "mobile") {
          const hasMobile = group.transactions.some(
            (tx) => tx.mobile && tx.mobile.includes(searchTerm)
          );
          if (!hasMobile) return false;
        }
      }

      if (filterBy === "pending" && Math.abs(group.balance) === 0) return false;
      if (filterBy === "settled" && Math.abs(group.balance) !== 0) return false;

      return true;
    });

    list.sort((a, b) => {
      if (sortKey === "name") return a.name.localeCompare(b.name);
      if (sortKey === "amount")
        return Math.abs(b.balance) - Math.abs(a.balance);
      return b.latestDate - a.latestDate;
    });
    return list;
  }, [
    groupedTransactions,
    currentTab,
    searchTerm,
    searchBy,
    sortKey,
    filterBy,
  ]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const results = parseCSVData(event.target.result);
        results.forEach((res) => addCustomerCredit(res));
        alert(`✅ Imported ${results.length} records successfully!`);
        e.target.value = "";
      } catch (err) {
        alert("❌ Error parsing CSV. Please check format.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div style={pageStyles.container}>
      <div style={pageStyles.tabBar}>
        <button
          onClick={() => setCurrentTab("customers")}
          style={{
            ...pageStyles.tabBtn,
            ...(currentTab === "customers" ? pageStyles.tabBtnActive : {}),
          }}
        >
          Customers
        </button>
        <button
          onClick={() => setCurrentTab("suppliers")}
          style={{
            ...pageStyles.tabBtn,
            ...(currentTab === "suppliers" ? pageStyles.tabBtnActive : {}),
          }}
        >
          Suppliers
        </button>
      </div>

      <div style={pageStyles.controlsBar}>
        <div style={pageStyles.searchContainer}>
          <select
            style={pageStyles.searchTypeSelect}
            value={searchBy}
            onChange={(e) => setSearchBy(e.target.value)}
          >
            <option value="name">Search by Name</option>
            <option value="mobile">Search by Mobile</option>
          </select>
          <div style={pageStyles.searchBox}>
            {searchBy === "mobile" ? (
              <Phone size={18} color="#9ca3af" />
            ) : (
              <Search size={18} color="#9ca3af" />
            )}
            <input
              style={pageStyles.searchInput}
              placeholder={
                searchBy === "name" ? "Search name..." : "Search mobile..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              type={searchBy === "mobile" ? "tel" : "text"}
            />
          </div>
        </div>
        <div style={pageStyles.filterGroup}>
          <select
            style={pageStyles.selectSort}
            value={filterBy}
            onChange={(e) => setFilterBy(e.target.value)}
          >
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="settled">Settled</option>
          </select>

          <select
            style={pageStyles.selectSort}
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value)}
          >
            <option value="latest">Sort: Latest</option>
            <option value="amount">Sort: Amount</option>
            <option value="name">Sort: Name</option>
          </select>
        </div>
      </div>

      <div style={pageStyles.listContainer}>
        {filteredAndSortedGroups.length > 0 ? (
          filteredAndSortedGroups.map((group) => {
            const mobile = group.transactions[0]?.mobile;
            return (
              <div key={group.name} style={pageStyles.listItem}>
                <div style={pageStyles.avatarPlaceholder}>{group.name[0]}</div>
                <div style={pageStyles.details}>
                  <p style={pageStyles.customerName}>{group.name}</p>
                  {mobile && (
                    <p style={pageStyles.mobileNumber}>
                      <Phone size={12} style={{ marginRight: "4px" }} />
                      {mobile}
                    </p>
                  )}
                  <p style={pageStyles.lastActive}>
                    {formatDateTime(new Date(group.latestDate).toISOString())}
                  </p>
                </div>
                <div style={pageStyles.balanceInfo}>
                  <p
                    style={{
                      ...pageStyles.balanceAmount,
                      color: group.balance >= 0 ? "#ef4444" : "#10b981",
                    }}
                  >
                    {formatCurrency(group.balance)}
                  </p>
                  <p style={pageStyles.balanceStatus}>
                    {group.balance >= 0 ? "GET" : "GIVE"}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <div style={pageStyles.noData}>No records found</div>
        )}
      </div>

      <div style={pageStyles.footerContainer}>
        <div style={pageStyles.footerLeft}>
          <button onClick={downloadSampleCSV} style={pageStyles.sampleBtn}>
            <Download size={18} style={{ marginRight: "8px" }} />
            Sample CSV
          </button>
          <label style={pageStyles.bulkUploadBtn}>
            <Upload size={18} style={{ marginRight: "8px" }} />
            Bulk Upload
            <input
              type="file"
              accept=".csv"
              style={{ display: "none" }}
              onChange={handleFileUpload}
            />
          </label>
        </div>
        <div style={pageStyles.footerRight}>
          <button
            onClick={() => setIsReportModalOpen(true)}
            style={{
              ...pageStyles.viewReportBtn,
              opacity: customerTransactions.length === 0 ? 0.5 : 1,
              cursor:
                customerTransactions.length === 0 ? "not-allowed" : "pointer",
            }}
            disabled={customerTransactions.length === 0}
          >
            <Calendar size={18} style={{ marginRight: "8px" }} />
            Download Report
          </button>
          <button
            onClick={() => {
              setEditingTransaction(null);
              setIsModalOpen(true);
            }}
            style={pageStyles.addCustomerBtn}
          >
            <Plus size={18} style={{ marginRight: "8px" }} />
            Add Transaction
          </button>
        </div>
      </div>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        transaction={editingTransaction}
        onSave={(data) => {
          addCustomerCredit(data);
          setIsModalOpen(false);
          setEditingTransaction(null);
        }}
      />

      <ReportDownloadModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        transactions={customerTransactions}
      />
    </div>
  );
}

// --- PLACEHOLDER COMPONENTS ---
function Overview() {
  return (
    <div style={placeholderStyles.container}>
      <h2 style={placeholderStyles.title}>Overview Page</h2>
      <p style={placeholderStyles.text}>
        Dashboard analytics and summary will appear here
      </p>
    </div>
  );
}

function Expenses() {
  return (
    <div style={placeholderStyles.container}>
      <h2 style={placeholderStyles.title}>Expenses Page</h2>
      <p style={placeholderStyles.text}>Track and manage your expenses here</p>
    </div>
  );
}

function WalletPage() {
  return (
    <div style={placeholderStyles.container}>
      <h2 style={placeholderStyles.title}>Wallet Page</h2>
      <p style={placeholderStyles.text}>View and manage your wallet balance</p>
    </div>
  );
}

function Summary() {
  return (
    <div style={placeholderStyles.container}>
      <h2 style={placeholderStyles.title}>Summary Page</h2>
      <p style={placeholderStyles.text}>Financial summary and reports</p>
    </div>
  );
}

function Accounts() {
  return (
    <div style={placeholderStyles.container}>
      <h2 style={placeholderStyles.title}>Accounts Page</h2>
      <p style={placeholderStyles.text}>Manage your account settings</p>
    </div>
  );
}

function SettingsPage() {
  return (
    <div style={placeholderStyles.container}>
      <h2 style={placeholderStyles.title}>Settings Page</h2>
      <p style={placeholderStyles.text}>
        Application preferences and configuration
      </p>
    </div>
  );
}

// --- ACCOUNT MODAL ---
function AccountModal({ user, updateUser, onClose }) {
  const [formData, setFormData] = useState(user);
  const [isEditing, setIsEditing] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateUser(formData);
    setIsEditing(false);
  };

  return (
    <div style={accountModalStyles.backdrop}>
      <div style={accountModalStyles.modal}>
        <div style={accountModalStyles.header}>
          <h3>{isEditing ? "Edit Profile" : "Account Details"}</h3>
          <button onClick={onClose} style={accountModalStyles.closeBtn}>
            <X size={20} />
          </button>
        </div>

        <div style={accountModalStyles.body}>
          <div style={accountModalStyles.avatarSection}>
            <img
              src={formData.avatarUrl}
              alt="User Avatar"
              style={accountModalStyles.largeAvatar}
            />
            <p style={accountModalStyles.profileNameText}>{formData.name}</p>
          </div>

          {!isEditing ? (
            <div style={accountModalStyles.detailGrid}>
              <p style={accountModalStyles.label}>Name:</p>
              <p style={accountModalStyles.value}>{user.name}</p>
              <p style={accountModalStyles.label}>Email:</p>
              <p style={accountModalStyles.value}>{user.email}</p>
              <p style={accountModalStyles.label}>Username:</p>
              <p style={accountModalStyles.value}>{user.username}</p>
            </div>
          ) : (
            <form onSubmit={handleSave} style={accountModalStyles.form}>
              <label style={accountModalStyles.label}>Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                style={accountModalStyles.input}
              />

              <label style={accountModalStyles.label}>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                style={accountModalStyles.input}
              />

              <label style={accountModalStyles.label}>Username</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                style={accountModalStyles.input}
              />

              <div style={accountModalStyles.buttonGroup}>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  style={accountModalStyles.cancelBtn}
                >
                  Cancel
                </button>
                <button type="submit" style={accountModalStyles.saveBtn}>
                  Save Changes
                </button>
              </div>
            </form>
          )}
        </div>

        {!isEditing && (
          <div style={accountModalStyles.footer}>
            <button
              onClick={() => setIsEditing(true)}
              style={accountModalStyles.editProfileBtn}
            >
              <Edit2 size={16} style={{ marginRight: "8px" }} /> Edit Profile
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// --- SIDEBAR BUTTON ---
function SidebarBtn({ label, icon, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        ...sidebarStyles.menuBtn,
        ...(active ? sidebarStyles.menuBtnActive : {}),
      }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

// --- MAIN DASHBOARD ---
export default function ExpenseDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  const [user, setUser] = usePersistedState(
    LOCAL_STORAGE_KEY_USER,
    INITIAL_USER
  );
  const [financialData, setFinancialData] = usePersistedState(
    LOCAL_STORAGE_KEY_FINANCE,
    {
      expenses: INITIAL_EXPENSES,
      walletBalance: INITIAL_WALLET_BALANCE,
    }
  );
  const [customerData, setCustomerData] = usePersistedState(
    LOCAL_STORAGE_KEY_CUSTOMERS,
    INITIAL_CUSTOMER_DATA
  );

  const addExpense = useCallback(
    (newExpense) => {
      setFinancialData((prev) => {
        const amount = parseFloat(newExpense.amount) || 0;
        return {
          ...prev,
          expenses: [{ ...newExpense, id: Date.now() }, ...prev.expenses],
          walletBalance: prev.walletBalance - amount,
        };
      });
    },
    [setFinancialData]
  );

  const deleteExpense = useCallback(
    (id) => {
      setFinancialData((prev) => {
        const expenseToDelete = prev.expenses.find((exp) => exp.id === id);
        const refundAmount = expenseToDelete
          ? parseFloat(expenseToDelete.amount) || 0
          : 0;

        return {
          ...prev,
          expenses: prev.expenses.filter((exp) => exp.id !== id),
          walletBalance: prev.walletBalance + refundAmount,
        };
      });
    },
    [setFinancialData]
  );

  const updateUser = useCallback(
    (newUserData) => {
      setUser(newUserData);
    },
    [setUser]
  );

  const updateWalletBalance = useCallback(
    (newBalance) => {
      setFinancialData((prev) => ({ ...prev, walletBalance: newBalance }));
    },
    [setFinancialData]
  );

  const addCustomerCredit = useCallback(
    (newTransaction) => {
      setCustomerData((prev) => ({
        ...prev,
        transactions: [
          {
            ...newTransaction,
            id: newTransaction.id || Date.now(),
            date: newTransaction.date || new Date().toISOString(),
          },
          ...prev.transactions,
        ].sort((a, b) => new Date(b.date) - new Date(a.date)),
      }));
    },
    [setCustomerData]
  );

  const updateCustomerCredit = useCallback(
    (updatedTransaction) => {
      setCustomerData((prev) => ({
        ...prev,
        transactions: prev.transactions
          .map((tx) =>
            tx.id === updatedTransaction.id ? updatedTransaction : tx
          )
          .sort((a, b) => new Date(b.date) - new Date(a.date)),
      }));
    },
    [setCustomerData]
  );

  const renderDashboard = () => {
    const globalProps = {
      allExpenses: financialData.expenses,
      walletBalance: financialData.walletBalance,
      user: user,
      customerTransactions: customerData.transactions,
      addExpense: addExpense,
      deleteExpense: deleteExpense,
      updateUser: updateUser,
      updateWalletBalance: updateWalletBalance,
      addCustomerCredit: addCustomerCredit,
      updateCustomerCredit: updateCustomerCredit,
    };

    switch (activeTab) {
      case "overview":
        return <Overview {...globalProps} />;
      case "expenses":
        return <Expenses {...globalProps} />;
      case "wallet":
        return <WalletPage {...globalProps} />;
      case "summary":
        return <Summary {...globalProps} />;
      case "customers":
        return <Customers {...globalProps} />;
      case "accounts":
        return <Accounts {...globalProps} />;
      case "settings":
        return <SettingsPage {...globalProps} />;
      default:
        return <Overview {...globalProps} />;
    }
  };

  return (
    <div style={dashboardStyles.container}>
      <div style={dashboardStyles.sidebar}>
        <h2 style={dashboardStyles.title}>
          <Home size={20} style={{ marginRight: "8px" }} />
          Expense Tracker
        </h2>

        <div
          style={{
            ...dashboardStyles.profileBox,
            ...(isAccountModalOpen ? dashboardStyles.profileBoxActive : {}),
          }}
          onClick={() => setIsAccountModalOpen(true)}
        >
          <img
            src={user.avatarUrl}
            alt="User Avatar"
            style={dashboardStyles.avatar}
          />
          <div style={dashboardStyles.profileText}>
            <p style={dashboardStyles.profileName}>{user.name}</p>
            <p style={dashboardStyles.profileUsername}>View Account</p>
          </div>
          <Edit2 size={16} style={{ marginLeft: "auto", opacity: 0.7 }} />
        </div>

        <nav style={dashboardStyles.menu}>
          <SidebarBtn
            label="Overview"
            icon={<PieChart size={20} />}
            active={activeTab === "overview"}
            onClick={() => setActiveTab("overview")}
          />
          <SidebarBtn
            label="Expenses"
            icon={<IndianRupee size={20} />}
            active={activeTab === "expenses"}
            onClick={() => setActiveTab("expenses")}
          />
          <SidebarBtn
            label="Wallet"
            icon={<Wallet size={20} />}
            active={activeTab === "wallet"}
            onClick={() => setActiveTab("wallet")}
          />
          <SidebarBtn
            label="Summary"
            icon={<FileText size={20} />}
            active={activeTab === "summary"}
            onClick={() => setActiveTab("summary")}
          />

          <div style={dashboardStyles.divider}></div>

          <SidebarBtn
            label="Customers"
            icon={<Users size={20} />}
            active={activeTab === "customers"}
            onClick={() => setActiveTab("customers")}
          />

          <div style={dashboardStyles.divider}></div>

          <SidebarBtn
            label="Accounts"
            icon={<User size={20} />}
            active={activeTab === "accounts"}
            onClick={() => setActiveTab("accounts")}
          />
          <SidebarBtn
            label="Settings"
            icon={<Settings size={20} />}
            active={activeTab === "settings"}
            onClick={() => setActiveTab("settings")}
          />

          <div style={dashboardStyles.divider}></div>

          <SidebarBtn
            label="Logout"
            icon={<LogOut size={20} />}
            active={false}
            onClick={() => {
              localStorage.clear();
              alert("Logged out!");
              window.location.reload();
            }}
          />
        </nav>
      </div>

      <div style={dashboardStyles.content}>
        <header style={dashboardStyles.contentHeader}>
          <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
          <p style={{ color: "#6b7280", fontSize: "14px" }}>
            Manage your financial life with ease.
          </p>
        </header>
        {renderDashboard()}
      </div>

      {isAccountModalOpen && (
        <AccountModal
          user={user}
          updateUser={updateUser}
          onClose={() => setIsAccountModalOpen(false)}
        />
      )}
    </div>
  );
}

// --- STYLES ---
const dashboardStyles = {
  container: {
    display: "flex",
    height: "100vh",
    background: "#f4f7fa",
    fontFamily: "Inter, sans-serif",
  },
  sidebar: {
    width: "260px",
    background: "#1e293b",
    padding: "24px 20px",
    color: "#f3f4f6",
    boxShadow: "2px 0 10px rgba(0,0,0,0.15)",
    display: "flex",
    flexDirection: "column",
  },
  title: {
    fontSize: "20px",
    fontWeight: "800",
    marginBottom: "30px",
    borderBottom: "1px solid rgba(255,255,255,0.1)",
    paddingBottom: "15px",
    display: "flex",
    alignItems: "center",
    color: "#93c5fd",
  },
  profileBox: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    marginBottom: "30px",
    padding: "12px",
    borderRadius: "10px",
    background: "rgba(255,255,255,0.08)",
    cursor: "pointer",
    border: "2px solid transparent",
    transition: "0.2s",
  },
  profileBoxActive: {
    border: "2px solid #3b82f6",
  },
  avatar: {
    width: "50px",
    height: "50px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "3px solid #3b82f6",
  },
  profileText: {
    lineHeight: 1.3,
  },
  profileName: {
    fontSize: "16px",
    fontWeight: "600",
    margin: 0,
    color: "white",
  },
  profileUsername: {
    fontSize: "12px",
    opacity: 0.8,
    margin: 0,
    color: "#93c5fd",
  },
  menu: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    flexGrow: 1,
  },
  divider: {
    height: "1px",
    background: "rgba(255,255,255,0.2)",
    margin: "15px 0",
  },
  content: {
    flex: 1,
    padding: "30px",
    overflowY: "auto",
    background: "#f4f7fa",
  },
  contentHeader: {
    marginBottom: "30px",
    paddingBottom: "15px",
    borderBottom: "1px solid #e5e7eb",
    color: "#1f2937",
  },
};

const sidebarStyles = {
  menuBtn: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 15px",
    borderRadius: "8px",
    background: "transparent",
    color: "#f3f4f6",
    border: "none",
    cursor: "pointer",
    fontSize: "15px",
    transition: "0.25s",
    textAlign: "left",
  },
  menuBtnActive: {
    background: "#3b82f6",
    color: "white",
    fontWeight: "600",
    boxShadow: "0 2px 4px rgba(59,130,246,0.3)",
  },
};

const placeholderStyles = {
  container: {
    padding: "60px 20px",
    textAlign: "center",
    background: "white",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#1f2937",
    marginBottom: "10px",
  },
  text: {
    fontSize: "16px",
    color: "#6b7280",
  },
};

const pageStyles = {
  container: {
    padding: "20px",
    background: "#ffffff",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  },
  tabBar: {
    display: "flex",
    marginBottom: "20px",
    borderBottom: "2px solid #e5e7eb",
  },
  tabBtn: {
    padding: "10px 20px",
    border: "none",
    background: "transparent",
    fontSize: "16px",
    fontWeight: 600,
    color: "#6b7280",
    cursor: "pointer",
    borderBottom: "3px solid transparent",
    transition: "border-color 0.2s, color 0.2s",
  },
  tabBtnActive: {
    color: "#1e3a8a",
    borderBottomColor: "#1e3a8a",
  },
  controlsBar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    marginBottom: "20px",
    flexWrap: "wrap",
  },
  searchContainer: {
    display: "flex",
    gap: "10px",
    flexGrow: 1,
    maxWidth: "600px",
  },
  searchTypeSelect: {
    padding: "10px 15px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    background: "white",
    color: "#4b5563",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "14px",
    minWidth: "170px",
  },
  searchBox: {
    flexGrow: 1,
    display: "flex",
    alignItems: "center",
    padding: "8px 12px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    background: "#f9fafb",
  },
  searchInput: {
    border: "none",
    outline: "none",
    flexGrow: 1,
    marginLeft: "8px",
    background: "transparent",
    fontSize: "15px",
  },
  filterGroup: {
    display: "flex",
    gap: "10px",
  },
  selectSort: {
    padding: "10px 15px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    background: "white",
    color: "#4b5563",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "15px",
  },
  listContainer: {
    minHeight: "200px",
    maxHeight: "400px",
    overflowY: "auto",
    marginBottom: "20px",
    border: "1px solid #e5e7eb",
    borderRadius: "8px",
  },
  listItem: {
    display: "flex",
    alignItems: "center",
    padding: "15px",
    borderBottom: "1px solid #f3f4f6",
    cursor: "pointer",
    transition: "background-color 0.2s",
  },
  avatarPlaceholder: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    background: "#dbeafe",
    color: "#1e3a8a",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontWeight: 700,
    fontSize: "18px",
    marginRight: "15px",
    minWidth: "40px",
  },
  details: {
    flex: 1.5,
  },
  customerName: {
    margin: 0,
    fontSize: "16px",
    fontWeight: 700,
    color: "#1f2937",
  },
  mobileNumber: {
    margin: "2px 0",
    fontSize: "13px",
    color: "#6b7280",
    display: "flex",
    alignItems: "center",
  },
  lastActive: {
    margin: 0,
    fontSize: "12px",
    color: "#9ca3af",
    marginTop: "3px",
  },
  balanceInfo: {
    flex: 1,
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    textAlign: "right",
  },
  balanceAmount: {
    margin: 0,
    fontSize: "18px",
    fontWeight: 800,
    minWidth: "100px",
  },
  balanceStatus: {
    fontSize: "12px",
    color: "#6b7280",
    marginLeft: "10px",
    width: "50px",
  },
  noData: {
    textAlign: "center",
    color: "#9ca3af",
    padding: "40px",
  },
  footerContainer: {
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
    flexWrap: "wrap",
  },
  footerLeft: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },
  footerRight: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },
  sampleBtn: {
    padding: "12px 20px",
    background: "white",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    color: "#4b5563",
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    transition: "background 0.2s",
  },
  bulkUploadBtn: {
    padding: "12px 20px",
    background: "white",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    color: "#4b5563",
    fontWeight: 600,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    transition: "background 0.2s",
  },
  viewReportBtn: {
    padding: "12px 20px",
    background: "#8b5cf6",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    transition: "background 0.2s",
  },
  addCustomerBtn: {
    padding: "12px 25px",
    background: "#3b82f6",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    transition: "background 0.2s",
  },
};

const modalStylesCustomer = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2000,
  },
  modal: {
    background: "white",
    padding: "30px",
    borderRadius: "12px",
    width: "400px",
    maxWidth: "90%",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)",
  },
  title: {
    fontSize: "22px",
    fontWeight: 700,
    marginBottom: "20px",
    color: "#1f2937",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  input: {
    padding: "10px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    fontSize: "15px",
  },
  select: {
    padding: "10px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    fontSize: "15px",
    background: "#f9fafb",
    fontWeight: 600,
    cursor: "pointer",
  },
  textarea: {
    padding: "10px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    fontSize: "15px",
    resize: "vertical",
    minHeight: "80px",
    fontFamily: "inherit",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "10px",
  },
  saveBtn: {
    padding: "10px 20px",
    background: "#10b981",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s",
  },
  cancelBtn: {
    padding: "10px 20px",
    background: "#e5e7eb",
    color: "#4b5563",
    border: "none",
    borderRadius: "8px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.2s",
  },
};

const reportDownloadModalStyles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 3000,
  },
  modal: {
    background: "white",
    borderRadius: "16px",
    width: "450px",
    maxWidth: "90%",
    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.3)",
    overflow: "hidden",
  },
  header: {
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    padding: "20px 30px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    color: "white",
  },
  closeBtn: {
    background: "rgba(255,255,255,0.2)",
    border: "none",
    cursor: "pointer",
    color: "white",
    borderRadius: "50%",
    width: "36px",
    height: "36px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    padding: "30px",
  },
  label: {
    display: "block",
    fontSize: "14px",
    fontWeight: 600,
    color: "#374151",
    marginBottom: "8px",
  },
  select: {
    width: "100%",
    padding: "12px",
    border: "1px solid #d1d5db",
    borderRadius: "8px",
    fontSize: "15px",
    cursor: "pointer",
    marginBottom: "20px",
    fontWeight: 500,
  },
  info: {
    padding: "12px",
    background: "#f3f4f6",
    borderRadius: "8px",
    color: "#4b5563",
    fontSize: "14px",
    marginBottom: "20px",
    textAlign: "center",
    fontWeight: 600,
  },
  buttonGroup: {
    display: "flex",
    gap: "10px",
  },
  downloadBtn: {
    flex: 1,
    padding: "12px 20px",
    background: "#3b82f6",
    color: "white",
    border: "none",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background 0.2s",
  },
};

const accountModalStyles = {
  backdrop: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0, 0, 0, 0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modal: {
    background: "white",
    borderRadius: "12px",
    width: "450px",
    maxWidth: "90%",
    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 20px",
    borderBottom: "1px solid #eee",
    color: "#1f2937",
  },
  closeBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "#6b7280",
    transition: "color 0.2s",
  },
  body: {
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "15px",
  },
  avatarSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    marginBottom: "10px",
  },
  largeAvatar: {
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "4px solid #3b82f6",
  },
  profileNameText: {
    fontSize: "18px",
    fontWeight: "700",
    marginTop: "10px",
    color: "#1f2937",
  },
  detailGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 2fr",
    gap: "10px 15px",
    borderTop: "1px solid #f3f4f6",
    paddingTop: "20px",
  },
  label: {
    fontWeight: "600",
    color: "#4b5563",
    margin: 0,
  },
  value: {
    color: "#1f2937",
    margin: 0,
  },
  footer: {
    padding: "15px 20px",
    borderTop: "1px solid #eee",
    display: "flex",
    justifyContent: "flex-end",
  },
  editProfileBtn: {
    background: "#3b82f6",
    color: "white",
    padding: "10px 15px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    fontWeight: "600",
    transition: "background-color 0.2s",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    borderTop: "1px solid #f3f4f6",
    paddingTop: "20px",
  },
  input: {
    padding: "10px",
    border: "1px solid #ccc",
    borderRadius: "6px",
    fontSize: "15px",
  },
  buttonGroup: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "15px",
  },
  saveBtn: {
    background: "#10b981",
    color: "white",
    padding: "10px 15px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    fontWeight: "600",
    transition: "background-color 0.2s",
  },
  cancelBtn: {
    background: "#e5e7eb",
    color: "#374151",
    padding: "10px 15px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    fontWeight: "600",
    transition: "background-color 0.2s",
  },
};
