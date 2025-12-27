import React, { useState, useEffect, useMemo, useCallback } from "react";
import { PieChart, Wallet, IndianRupeeIcon, FileText, User, Settings, LogOut, X, Edit2, Home, IndianRupee, Users } from "lucide-react"; 

// Import all page components
import Overview from "./Overview.jsx"; 
import Expenses from "./Expenses.jsx";
import WalletPage from "./WalletPage.jsx";
import Summary from "./Summary.jsx";
import Customers from "./Customers.jsx";
import Accounts from "./Accounts.jsx";
import SettingsPage from "./SettingsPage.jsx";

// --- INITIAL EMPTY USER (Will be populated on first login) ---
const INITIAL_USER = null;

// --- Initial Data (No dummy data) ---
const INITIAL_EXPENSES = [];
const INITIAL_WALLET_BALANCE = 0; 
const INITIAL_CUSTOMER_DATA = {
    transactions: [], 
};

// --- Local Storage Keys ---
const LOCAL_STORAGE_KEY_FINANCE = 'expense_dashboard_data_v5_finance'; 
const LOCAL_STORAGE_KEY_CUSTOMERS = 'expense_dashboard_data_v5_customers'; 
const LOCAL_STORAGE_KEY_USER = 'user_profile_v5';

// --- DATA PERSISTENCE HOOK ---
const usePersistedState = (key, initialState) => {
    const [state, setState] = useState(() => {
        try {
            const storedValue = localStorage.getItem(key);
            if (storedValue) {
                const parsedValue = JSON.parse(storedValue);
                return parsedValue || initialState; 
            }
            return initialState;
        } catch (error) {
            console.error("Error reading localStorage key \"" + key + "\": ", error);
            return initialState;             
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(state));
        } catch (error) {
            console.error("Error writing localStorage key \"" + key + "\": ", error);
        }
    }, [key, state]);

    return [state, setState];
};

// -----------------------------------------------------------
// --- CORE DASHBOARD COMPONENT ---
// -----------------------------------------------------------

export default function ExpenseDashboard() {
    const [activeTab, setActiveTab] = useState("overview");
    const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
    const [showLoginModal, setShowLoginModal] = useState(false);

    // State Management
    const [user, setUser] = usePersistedState(LOCAL_STORAGE_KEY_USER, INITIAL_USER); 
    const [financialData, setFinancialData] = usePersistedState(LOCAL_STORAGE_KEY_FINANCE, {
        expenses: INITIAL_EXPENSES,
        walletBalance: INITIAL_WALLET_BALANCE,
    });
    const [customerData, setCustomerData] = usePersistedState(LOCAL_STORAGE_KEY_CUSTOMERS, INITIAL_CUSTOMER_DATA);

    // Check if user needs to login on mount
    useEffect(() => {
        if (!user) {
            setShowLoginModal(true);
        }
    }, [user]);

    // --- 1. CORE DATA HANDLERS (Expense/Wallet) ---
    const addExpense = useCallback((newExpense) => {
        setFinancialData(prev => {
            const amount = parseFloat(newExpense.amount) || 0;
            return {
                ...prev,
                expenses: [{ ...newExpense, id: Date.now() }, ...prev.expenses], 
                walletBalance: prev.walletBalance - amount,
            };
        });
    }, [setFinancialData]);

    const deleteExpense = useCallback((id) => {
        setFinancialData(prev => {
            const expenseToDelete = prev.expenses.find(exp => exp.id === id);
            const refundAmount = expenseToDelete ? parseFloat(expenseToDelete.amount) || 0 : 0;

            return {
                ...prev,
                expenses: prev.expenses.filter(exp => exp.id !== id),
                walletBalance: prev.walletBalance + refundAmount,
            };
        });
    }, [setFinancialData]);
    
    const updateUser = useCallback((newUserData) => {
        setUser(newUserData);
    }, [setUser]);

    const updateWalletBalance = useCallback((newBalance) => {
        setFinancialData(prev => ({ ...prev, walletBalance: newBalance }));
    }, [setFinancialData]);
    
    // --- 2. CUSTOMER DATA HANDLERS ---
    const addCustomerCredit = useCallback((newTransaction) => {
        setCustomerData(prev => ({
            ...prev,
            transactions: [{ 
                ...newTransaction, 
                id: Date.now(),
                date: new Date().toISOString(),
            }, ...prev.transactions].sort((a, b) => new Date(b.date) - new Date(a.date)),
        }));
    }, [setCustomerData]);

    const updateCustomerCredit = useCallback((updatedTransaction) => {
        setCustomerData(prev => ({
            ...prev,
            transactions: prev.transactions.map(tx => 
                tx.id === updatedTransaction.id ? updatedTransaction : tx
            ).sort((a, b) => new Date(b.date) - new Date(a.date)),
        }));
    }, [setCustomerData]);

    // --- 3. TIME FILTERING & SPENDING TREND LOGIC ---
    const getFilterDate = useCallback((range) => {
      const now = new Date();
      const start = new Date(now);
      start.setHours(0, 0, 0, 0); 
      
      switch (range) {
          case "week": start.setDate(now.getDate() - 7); break;
          case "month": start.setMonth(now.getMonth() - 1); break;
          case "3month": start.setMonth(now.getMonth() - 3); break;
          case "6month": start.setMonth(now.getMonth() - 6); break;
          case "year": start.setFullYear(now.getFullYear() - 1); break;
          case "all": return new Date(0); 
          default: return start;
      }
      return start;
    }, []);

    const filterExpensesByRange = useCallback((range) => {
        const startDate = getFilterDate(range);
        return financialData.expenses
            .filter(exp => new Date(exp.date) >= startDate)
            .sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [financialData.expenses, getFilterDate]);

    const monthlySpendingTrend = useMemo(() => {
        return [];
    }, [financialData.expenses]);

    // --- 4. RENDERING LOGIC ---
    const renderDashboard = () => {
        if (!user) {
            return (
                <div style={styles.welcomeScreen}>
                    <h2>Welcome to Expense Tracker! 👋</h2>
                    <p>Please login to access your dashboard.</p>
                    <button onClick={() => setShowLoginModal(true)} style={styles.loginPromptBtn}>
                        Login / Sign Up
                    </button>
                </div>
            );
        }

        const globalProps = {
            // Data
            allExpenses: financialData.expenses,
            walletBalance: financialData.walletBalance,
            user: user,
            monthlySpendingTrend: monthlySpendingTrend, 
            customerTransactions: customerData.transactions, 
            // Handlers
            addExpense: addExpense,
            deleteExpense: deleteExpense,
            updateUser: updateUser,
            updateWalletBalance: updateWalletBalance,
            addCustomerCredit: addCustomerCredit, 
            updateCustomerCredit: updateCustomerCredit, 
            // Filtering Utility
            filterExpensesByRange: filterExpensesByRange, 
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

    const handleLogout = () => {
        if (window.confirm("Are you sure you want to logout? All your data will be cleared.")) {
            localStorage.clear();
            setUser(null);
            setFinancialData({ expenses: [], walletBalance: 0 });
            setCustomerData({ transactions: [] });
            setActiveTab("overview");
            setShowLoginModal(true);
        }
    };

    return (
        <div style={styles.container}>
            {/* Sidebar */}
            <div style={styles.sidebar}>
                <h2 style={styles.title}>
                    <Home size={20} style={{ marginRight: '8px' }} /> 
                    Expense Tracker
                </h2>
                
                {/* Profile Box - Only show if logged in */}
                {user ? (
                    <div 
                        style={{ ...styles.profileBox, ...(isAccountModalOpen ? styles.profileBoxActive : {}) }} 
                        onClick={() => setIsAccountModalOpen(true)}
                    >
                        <img src={user.avatarUrl} alt="User Avatar" style={styles.avatar} />
                        <div style={styles.profileText}>
                            <p style={styles.profileName}>{user.name}</p>
                            <p style={styles.profileUsername}>View Account</p>
                        </div>
                        <Edit2 size={16} style={{ marginLeft: 'auto', opacity: 0.7 }} />
                    </div>
                ) : (
                    <div style={styles.loginPrompt} onClick={() => setShowLoginModal(true)}>
                        <User size={24} color="#93c5fd" />
                        <p>Click to Login</p>
                    </div>
                )}
                
                <nav style={styles.menu}>
                    {/* Dashboard Tabs */}
                    <SidebarBtn label="Overview" icon={<PieChart size={20} />} active={activeTab === "overview"} onClick={() => setActiveTab("overview")} disabled={!user} />
                    <SidebarBtn label="Expenses" icon={<IndianRupee size={20} />} active={activeTab === "expenses"} onClick={() => setActiveTab("expenses")} disabled={!user} />
                    <SidebarBtn label="Wallet" icon={<Wallet size={20} />} active={activeTab === "wallet"} onClick={() => setActiveTab("wallet")} disabled={!user} />
                    <SidebarBtn label="Summary" icon={<FileText size={20} />} active={activeTab === "summary"} onClick={() => setActiveTab("summary")} disabled={!user} />
                    
                    <div style={styles.divider}></div>

                    {/* Customers Tab */}
                    <SidebarBtn label="Customers" icon={<Users size={20} />} active={activeTab === "customers"} onClick={() => setActiveTab("customers")} disabled={!user} /> 

                    <div style={styles.divider}></div>

                    {/* Settings Tabs */}
                    <SidebarBtn label="Accounts" icon={<User size={20} />} active={activeTab === "accounts"} onClick={() => setActiveTab("accounts")} disabled={!user} />
                    <SidebarBtn label="Settings" icon={<Settings size={20} />} active={activeTab === "settings"} onClick={() => setActiveTab("settings")} disabled={!user} />

                    <div style={styles.divider}></div>

                    {/* Logout Button */}
                    <SidebarBtn 
                        label={user ? "Logout" : "Login"} 
                        icon={user ? <LogOut size={20} /> : <User size={20} />} 
                        active={false} 
                        onClick={user ? handleLogout : () => setShowLoginModal(true)} 
                    />
                </nav>
            </div>

            {/* Main Content */}
            <div style={styles.content}>
                {user && (
                    <header style={styles.contentHeader}>
                        <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Dashboard</h1>
                        <p style={{ color: '#6b7280' }}>Welcome back, {user.name}! Manage your financial life with ease.</p>
                    </header>
                )}
                {renderDashboard()}
            </div>
            
            {/* Account Modal */}
            {isAccountModalOpen && user && (
                <AccountModal 
                    user={user} 
                    updateUser={updateUser} 
                    onClose={() => setIsAccountModalOpen(false)} 
                />
            )}

            {/* Login Modal */}
            {showLoginModal && !user && (
                <LoginModal 
                    onLogin={(userData) => {
                        setUser(userData);
                        setShowLoginModal(false);
                    }} 
                    onClose={() => setShowLoginModal(false)} 
                />
            )}
        </div>
    );
}

// -----------------------------------------------------------
// --- SHARED HELPER COMPONENTS ---
// -----------------------------------------------------------

// ---------------- Sidebar Button Component ----------------
function SidebarBtn({ label, icon, active, onClick, disabled }) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            style={{
                ...sidebarStyles.menuBtn,
                ...(active ? sidebarStyles.menuBtnActive : {}),
                ...(disabled ? sidebarStyles.menuBtnDisabled : {}),
            }}
        >
            {icon}
            <span>{label}</span>
        </button>
    );
}

// ---------------- Login Modal Component ----------------
function LoginModal({ onLogin, onClose }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        username: "",
        phone: "",
    });

    const [isSignUp, setIsSignUp] = useState(true);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (isSignUp) {
            // Sign Up - Create new user
            const newUser = {
                ...formData,
                avatarUrl: `https://i.pravatar.cc/150?u=${formData.email}`,
                createdAt: new Date().toISOString(),
            };
            onLogin(newUser);
        } else {
            // Login - Just use email/username
            const existingUser = {
                name: formData.name || formData.username,
                email: formData.email,
                username: formData.username || formData.email.split('@')[0],
                phone: formData.phone || "",
                avatarUrl: `https://i.pravatar.cc/150?u=${formData.email}`,
            };
            onLogin(existingUser);
        }
    };

    return (
        <div style={modalStyles.backdrop}>
            <div style={modalStyles.modal}>
                <div style={modalStyles.header}>
                    <h3>{isSignUp ? '🚀 Create Account' : '👋 Welcome Back'}</h3>
                    <button onClick={onClose} style={modalStyles.closeBtn}>
                        <X size={20} />
                    </button>
                </div>

                <div style={modalStyles.body}>
                    <form onSubmit={handleSubmit} style={modalStyles.form}>
                        {isSignUp && (
                            <>
                                <label style={modalStyles.label}>Full Name *</label>
                                <input 
                                    type="text" 
                                    name="name" 
                                    value={formData.name} 
                                    onChange={handleChange} 
                                    style={modalStyles.input}
                                    placeholder="Enter your full name"
                                    required 
                                />
                            </>
                        )}

                        <label style={modalStyles.label}>Email Address *</label>
                        <input 
                            type="email" 
                            name="email" 
                            value={formData.email} 
                            onChange={handleChange} 
                            style={modalStyles.input}
                            placeholder="your.email@example.com"
                            required 
                        />

                        <label style={modalStyles.label}>Username *</label>
                        <input 
                            type="text" 
                            name="username" 
                            value={formData.username} 
                            onChange={handleChange} 
                            style={modalStyles.input}
                            placeholder="Choose a username"
                            required 
                        />

                        {isSignUp && (
                            <>
                                <label style={modalStyles.label}>Phone Number (Optional)</label>
                                <input 
                                    type="tel" 
                                    name="phone" 
                                    value={formData.phone} 
                                    onChange={handleChange} 
                                    style={modalStyles.input}
                                    placeholder="+91 98765 43210"
                                />
                            </>
                        )}

                        <button type="submit" style={modalStyles.submitBtn}>
                            {isSignUp ? 'Create Account' : 'Login'}
                        </button>

                        <div style={modalStyles.toggleAuth}>
                            <p style={modalStyles.toggleText}>
                                {isSignUp ? 'Already have an account?' : "Don't have an account?"}
                                <button 
                                    type="button" 
                                    onClick={() => setIsSignUp(!isSignUp)} 
                                    style={modalStyles.toggleBtn}
                                >
                                    {isSignUp ? 'Login' : 'Sign Up'}
                                </button>
                            </p>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

// ---------------- Account Modal Component ----------------
function AccountModal({ user, updateUser, onClose }) {
    const [formData, setFormData] = useState(user);
    const [isEditing, setIsEditing] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = (e) => {
        e.preventDefault();
        updateUser(formData);
        setIsEditing(false);
    };

    return (
        <div style={modalStyles.backdrop}>
            <div style={modalStyles.modal}>
                <div style={modalStyles.header}>
                    <h3>{isEditing ? 'Edit Profile' : 'Account Details'}</h3>
                    <button onClick={onClose} style={modalStyles.closeBtn}>
                        <X size={20} />
                    </button>
                </div>

                <div style={modalStyles.body}>
                    <div style={modalStyles.avatarSection}>
                        <img src={formData.avatarUrl} alt="User Avatar" style={modalStyles.largeAvatar} />
                        <p style={modalStyles.profileNameText}>{formData.name}</p>
                    </div>

                    {!isEditing ? (
                        <div style={modalStyles.detailGrid}>
                            <p style={modalStyles.label}>Name:</p>
                            <p style={modalStyles.value}>{user.name}</p>
                            <p style={modalStyles.label}>Email:</p>
                            <p style={modalStyles.value}>{user.email}</p>
                            <p style={modalStyles.label}>Username:</p>
                            <p style={modalStyles.value}>{user.username}</p>
                            {user.phone && (
                                <>
                                    <p style={modalStyles.label}>Phone:</p>
                                    <p style={modalStyles.value}>{user.phone}</p>
                                </>
                            )}
                        </div>
                    ) : (
                        <form onSubmit={handleSave} style={modalStyles.form}>
                            <label style={modalStyles.label}>Name</label>
                            <input type="text" name="name" value={formData.name} onChange={handleChange} style={modalStyles.input} required />

                            <label style={modalStyles.label}>Email</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} style={modalStyles.input} required />

                            <label style={modalStyles.label}>Username</label>
                            <input type="text" name="username" value={formData.username} onChange={handleChange} style={modalStyles.input} required />

                            <label style={modalStyles.label}>Phone</label>
                            <input type="tel" name="phone" value={formData.phone || ""} onChange={handleChange} style={modalStyles.input} />
                            
                            <div style={modalStyles.buttonGroup}>
                                <button type="button" onClick={() => setIsEditing(false)} style={modalStyles.cancelBtn}>
                                    Cancel
                                </button>
                                <button type="submit" style={modalStyles.saveBtn}>
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    )}
                </div>

                {!isEditing && (
                    <div style={modalStyles.footer}>
                        <button onClick={() => setIsEditing(true)} style={modalStyles.editProfileBtn}>
                            <Edit2 size={16} style={{ marginRight: '8px' }} /> Edit Profile
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

// -----------------------------------------------------------
// --- STYLES ---
// -----------------------------------------------------------
const styles = {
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
        boxShadow: '2px 0 10px rgba(0,0,0,0.15)',
        display: 'flex',
        flexDirection: 'column',
    },
    title: {
        fontSize: "20px",
        fontWeight: "800",
        marginBottom: "30px",
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        paddingBottom: '15px',
        display: 'flex',
        alignItems: 'center',
        color: '#93c5fd', 
    },
    profileBox: {
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        marginBottom: '30px',
        padding: '12px',
        borderRadius: '10px',
        background: 'rgba(255,255,255,0.08)',
        cursor: 'pointer',
        border: '2px solid transparent',
        transition: '0.2s',
    },
    profileBoxActive: { 
        border: '2px solid #3b82f6',
    },
    loginPrompt: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        marginBottom: '30px',
        padding: '20px 12px',
        borderRadius: '10px',
        background: 'rgba(59, 130, 246, 0.1)',
        cursor: 'pointer',
        border: '2px dashed rgba(147, 197, 253, 0.5)',
        transition: '0.2s',
        textAlign: 'center',
    },
    avatar: {
        width: '50px',
        height: '50px',
        borderRadius: '50%',
        objectFit: 'cover',
        border: '3px solid #3b82f6', 
    },
    profileText: {
        lineHeight: 1.3,
    },
    profileName: {
        fontSize: '16px',
        fontWeight: '600',
        margin: 0,
        color: 'white',
    },
    profileUsername: {
        fontSize: '12px',
        opacity: 0.8,
        margin: 0,
        color: '#93c5fd',
    },
    menu: {
        display: "flex",
        flexDirection: "column",
        gap: "6px", 
        flexGrow: 1,
    },
    divider: {
        height: '1px',
        background: 'rgba(255,255,255,0.2)',
        margin: '15px 0',
    },
    content: {
        flex: 1,
        padding: "30px", 
        overflowY: "auto",
        background: '#ffffff',
    },
    contentHeader: {
        marginBottom: '30px',
        paddingBottom: '15px',
        borderBottom: '1px solid #e5e7eb',
        color: '#1f2937'
    },
    welcomeScreen: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '80vh',
        textAlign: 'center',
        color: '#1f2937',
    },
    loginPromptBtn: {
        marginTop: 20,
        padding: '14px 32px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        border: 'none',
        borderRadius: 10,
        cursor: 'pointer',
        fontWeight: 700,
        fontSize: 16,
        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
        transition: 'transform 0.2s',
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
        textAlign: 'left',
    },
    menuBtnActive: {
        background: "#3b82f6", 
        color: "white",
        fontWeight: "600",
        boxShadow: '0 2px 4px rgba(59,130,246,0.3)',
    },
    menuBtnDisabled: {
        opacity: 0.4,
        cursor: 'not-allowed',
    },
};

const modalStyles = {
    backdrop: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
        backdropFilter: 'blur(4px)',
    },
    modal: {
        background: 'white',
        borderRadius: '16px',
        width: '480px',
        maxWidth: '90vw',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 24px',
        borderBottom: '2px solid #f3f4f6',
        color: '#1f2937',
    },
    closeBtn: {
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        color: '#6b7280',
        transition: 'color 0.2s',
        padding: 8,
        display: 'flex',
        alignItems: 'center',
    },
    body: {
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
    },
    avatarSection: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        marginBottom: '15px',
    },
    largeAvatar: {
        width: '100px',
        height: '100px',
        borderRadius: '50%',
        objectFit: 'cover',
        border: '4px solid #3b82f6',
    },
    profileNameText: {
        fontSize: '20px',
        fontWeight: '700',
        marginTop: '12px',
        color: '#1f2937',
    },
    detailGrid: {
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gap: '12px 20px',
        borderTop: '2px solid #f3f4f6',
        paddingTop: '20px',
    },
    label: {
        fontWeight: '600',
        color: '#4b5563',
        margin: 0,
        fontSize: 14,
    },
    value: {
        color: '#1f2937',
        margin: 0,
        fontSize: 15,
    },
    footer: {
        padding: '16px 24px',
        borderTop: '2px solid #f3f4f6',
        display: 'flex',
        justifyContent: 'flex-end',
    },
    editProfileBtn: {
        background: '#3b82f6', 
        color: 'white',
        padding: '12px 20px',
        borderRadius: '10px',
        border: 'none',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        fontWeight: '600',
        transition: 'background-color 0.2s',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
    },
    input: {
        padding: '12px 14px',
        border: '2px solid #e5e7eb',
        borderRadius: '10px',
        fontSize: '15px',
        fontFamily: 'inherit',
        transition: 'border 0.2s',
    },
    buttonGroup: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '12px',
        marginTop: '15px',
    },
    saveBtn: {
        background: '#10b981',
        color: 'white',
        padding: '12px 24px',
        borderRadius: '10px',
        border: 'none',
        cursor: 'pointer',
        fontWeight: '700',
        transition: 'background-color 0.2s',
    },
    cancelBtn: {
        background: '#f3f4f6',
        color: '#374151',
        padding: '12px 24px',
        borderRadius: '10px',
        border: 'none',
        cursor: 'pointer',
        fontWeight: '600',
        transition: 'background-color 0.2s',
    },
    submitBtn: {
        marginTop: '10px',
        width: '100%',
        padding: '14px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        border: 'none',
        borderRadius: '10px',
        cursor: 'pointer',
        fontWeight: '700',
        fontSize: '16px',
        transition: 'transform 0.2s, box-shadow 0.2s',
        boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
    },
    toggleAuth: {
        marginTop: '15px',
        textAlign: 'center',
    },
    toggleText: {
        color: '#6b7280',
        fontSize: '14px',
        margin: 0,
    },
    toggleBtn: {
        background: 'none',
        border: 'none',
        color: '#3b82f6',
        cursor: 'pointer',
        fontWeight: '700',
        marginLeft: '8px',
        fontSize: '14px',
        textDecoration: 'underline',
    },
}