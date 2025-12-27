import React, { useState, useCallback, useMemo, useEffect } from "react";
import {
  CheckCircle,
  X,
  LogOut,
  Shield,
  Link as LinkIcon,
  Smartphone,
  Monitor,
  User,
  Mail,
  Phone,
  Clock,
  Key,
  Bell,
  Activity,
  AlertCircle,
  Download,
  Trash2,
  Eye,
  EyeOff,
  MapPin,
  Globe,
  Calendar,
  TrendingUp,
  Award,
  Lock,
  Unlock,
  RefreshCw,
  Database,
  Zap,
} from "lucide-react";

/* ==========================
   ADVANCED ACCOUNTS PAGE - Full Dashboard Integration
========================== */
export default function Accounts({ user, updateUser, allExpenses, walletBalance, customerTransactions }) {
  
  /* ==========================
     USER REGISTRATION DATE
  ========================== */
  const [userRegistrationDate, setUserRegistrationDate] = useState(() => {
    const stored = localStorage.getItem('user_registration_date');
    return stored || new Date().toISOString();
  });

  useEffect(() => {
    if (!localStorage.getItem('user_registration_date')) {
      const regDate = new Date().toISOString();
      localStorage.setItem('user_registration_date', regDate);
      setUserRegistrationDate(regDate);
    }
  }, []);

  /* ==========================
     SECURITY STATES
  ========================== */
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    old: false,
    new: false,
    confirm: false,
  });

  const [twoFA, setTwoFA] = useState(() => {
    const stored = localStorage.getItem('user_2fa_settings');
    return stored ? JSON.parse(stored) : {
      enabled: false,
      method: null,
      enabledAt: null,
      backupCodes: [],
    };
  });

  const [passwordLastChanged, setPasswordLastChanged] = useState(() => {
    return localStorage.getItem('password_last_changed') || "Never";
  });

  /* ==========================
     LINKED ACCOUNTS
  ========================== */
  const [linkedAccounts, setLinkedAccounts] = useState(() => {
    const stored = localStorage.getItem('user_linked_accounts');
    return stored ? JSON.parse(stored) : [];
  });

  /* ==========================
     ACTIVE SESSIONS
  ========================== */
  const [sessions, setSessions] = useState(() => {
    const stored = localStorage.getItem('user_active_sessions');
    if (stored) return JSON.parse(stored);
    
    return [{
      id: Date.now(),
      device: getBrowserInfo(),
      location: "Current Location",
      ip: "Your IP",
      lastActive: "Active now",
      current: true,
      loginTime: new Date().toISOString(),
    }];
  });

  /* ==========================
     ACTIVITY LOGS
  ========================== */
  const [activityLogs, setActivityLogs] = useState(() => {
    const stored = localStorage.getItem('user_activity_logs');
    return stored ? JSON.parse(stored) : [{
      id: Date.now(),
      type: "ACCOUNT",
      action: "LOGIN",
      description: "Account accessed",
      device: "Web",
      time: new Date().toISOString(),
    }];
  });

  /* ==========================
     UI STATES
  ========================== */
  const [modal, setModal] = useState(null);
  const [notification, setNotification] = useState(null);
  const [editProfile, setEditProfile] = useState(false);
  const [logFilter, setLogFilter] = useState("ALL");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [securityScore, setSecurityScore] = useState(0);
  const [backupCodes, setBackupCodes] = useState([]);

  /* ==========================
     ACCOUNT STATISTICS
  ========================== */
  const accountStats = useMemo(() => {
    const totalExpenses = allExpenses?.length || 0;
    const totalSpent = allExpenses?.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0) || 0;
    const totalCustomers = new Set(customerTransactions?.map(t => t.customerId) || []).size;
    const accountCreated = new Date(userRegistrationDate);
    const accountAge = Math.floor((Date.now() - accountCreated.getTime()) / (1000 * 60 * 60 * 24));
    
    // Calculate average spending
    const avgSpending = totalExpenses > 0 ? (totalSpent / totalExpenses).toFixed(2) : 0;
    
    // Calculate activity level
    const recentActivity = activityLogs.filter(log => {
      const logDate = new Date(log.time);
      const daysSince = (Date.now() - logDate.getTime()) / (1000 * 60 * 60 * 24);
      return daysSince <= 7;
    }).length;

    // Calculate last login
    const lastLogin = activityLogs.find(log => log.action === "LOGIN");
    
    // Calculate total logins
    const totalLogins = activityLogs.filter(log => log.action === "LOGIN").length;

    return {
      totalExpenses,
      totalSpent,
      totalCustomers,
      accountAge,
      walletBalance: walletBalance || 0,
      avgSpending,
      recentActivity,
      accountCreated: accountCreated.toLocaleDateString(),
      lastLogin: lastLogin ? lastLogin.time : new Date().toISOString(),
      totalLogins,
    };
  }, [allExpenses, customerTransactions, walletBalance, activityLogs, userRegistrationDate]);

  /* ==========================
     CALCULATE SECURITY SCORE
  ========================== */
  useEffect(() => {
    let score = 0;
    
    // Base score
    score += 20;
    
    // Password changed recently (within 90 days)
    if (passwordLastChanged !== "Never" && passwordLastChanged !== "Just now") {
      score += 20;
    }
    
    // 2FA enabled
    if (twoFA.enabled) {
      score += 30;
    }
    
    // Linked accounts (shows account diversity)
    score += Math.min(linkedAccounts.length * 10, 20);
    
    // Active session management (fewer sessions = better)
    if (sessions.length === 1) {
      score += 10;
    }
    
    setSecurityScore(Math.min(score, 100));
  }, [twoFA.enabled, linkedAccounts.length, sessions.length, passwordLastChanged]);

  /* ==========================
     HELPERS
  ========================== */
  function getBrowserInfo() {
    const ua = navigator.userAgent;
    let browser = "Unknown Browser";
    
    if (ua.includes("Chrome")) browser = "Chrome";
    else if (ua.includes("Safari")) browser = "Safari";
    else if (ua.includes("Firefox")) browser = "Firefox";
    else if (ua.includes("Edge")) browser = "Edge";
    
    const os = ua.includes("Windows") ? "Windows" : 
               ua.includes("Mac") ? "macOS" : 
               ua.includes("Linux") ? "Linux" : "Unknown OS";
    
    return `${browser} · ${os}`;
  }

  const notify = useCallback((message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  }, []);

  const logActivity = useCallback((log) => {
    const newLog = { 
      id: Date.now(), 
      time: new Date().toISOString(), 
      device: getBrowserInfo(), 
      ...log 
    };
    setActivityLogs((prev) => {
      const updated = [newLog, ...prev].slice(0, 100);
      localStorage.setItem('user_activity_logs', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const passwordStrength = (password) => {
    if (password.length < 8) return { level: "Weak", color: "#ef4444", score: 25 };
    if (/[A-Z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password)) 
      return { level: "Strong", color: "#10b981", score: 100 };
    if (/[A-Z]/.test(password) || /\d/.test(password)) 
      return { level: "Medium", color: "#f59e0b", score: 60 };
    return { level: "Weak", color: "#ef4444", score: 25 };
  };

  const filteredLogs = useMemo(() => {
    if (logFilter === "ALL") return activityLogs;
    return activityLogs.filter(log => log.type === logFilter);
  }, [activityLogs, logFilter]);

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const generateBackupCodes = () => {
    const codes = [];
    for (let i = 0; i < 8; i++) {
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      codes.push(`${code.slice(0, 4)}-${code.slice(4, 8)}`);
    }
    return codes;
  };

  /* ==========================
     ACTIONS
  ========================== */

  const updatePassword = (e) => {
    e.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return notify("Passwords do not match", "error");
    }
    if (passwordForm.newPassword.length < 8) {
      return notify("Password must be at least 8 characters", "error");
    }

    const timestamp = new Date().toISOString();
    setPasswordLastChanged("Just now");
    localStorage.setItem('password_last_changed', timestamp);

    logActivity({
      type: "SECURITY",
      action: "PASSWORD_CHANGED",
      description: "Password updated successfully",
    });

    setSessions(prev => {
      const updated = prev.filter(s => s.current);
      localStorage.setItem('user_active_sessions', JSON.stringify(updated));
      return updated;
    });

    setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
    setModal(null);
    notify("✅ Password changed. Other sessions logged out.");
  };

  const handleProfileUpdate = (e) => {
    e.preventDefault();

    // Save updated user data
    if (updateUser) {
      updateUser(user);
    }

    setEditProfile(false);
    logActivity({
      type: "PROFILE",
      action: "UPDATE",
      description: "Profile information updated",
    });
    notify("✅ Profile updated successfully!");
  };

  const handleLinkAccount = (provider) => {
    const newAccount = {
      id: Date.now(),
      provider,
      status: "CONNECTED",
      linkedAt: new Date().toISOString(),
      lastUsed: new Date().toISOString(),
      color: provider === "Google" ? "#ef4444" : 
             provider === "Apple" ? "#6b7280" : 
             provider === "Microsoft" ? "#0ea5e9" : "#8b5cf6",
    };

    setLinkedAccounts(prev => {
      const updated = [...prev, newAccount];
      localStorage.setItem('user_linked_accounts', JSON.stringify(updated));
      return updated;
    });

    logActivity({
      type: "ACCOUNT",
      action: "LINK",
      description: `Linked ${provider} Account`,
    });

    setModal(null);
    notify(`✅ ${provider} account linked successfully!`);
  };

  const handleUnlinkAccount = (id) => {
    const account = linkedAccounts.find(a => a.id === id);
    
    setLinkedAccounts(prev => {
      const updated = prev.filter(acc => acc.id !== id);
      localStorage.setItem('user_linked_accounts', JSON.stringify(updated));
      return updated;
    });

    logActivity({
      type: "ACCOUNT",
      action: "UNLINK",
      description: `Unlinked ${account?.provider} account`,
    });

    notify("Account unlinked successfully");
  };

  const enable2FA = (method) => {
    const codes = generateBackupCodes();
    const settings = {
      enabled: true,
      method,
      enabledAt: new Date().toISOString(),
      backupCodes: codes,
    };

    setTwoFA(settings);
    setBackupCodes(codes);
    localStorage.setItem('user_2fa_settings', JSON.stringify(settings));

    logActivity({
      type: "SECURITY",
      action: "2FA_ENABLED",
      description: `Two-factor authentication enabled via ${method}`,
    });

    setModal("backup-codes");
    notify("✅ Two-Factor Authentication enabled!");
  };

  const disable2FA = () => {
    const settings = {
      enabled: false,
      method: null,
      enabledAt: null,
      backupCodes: [],
    };

    setTwoFA(settings);
    localStorage.setItem('user_2fa_settings', JSON.stringify(settings));

    logActivity({
      type: "SECURITY",
      action: "2FA_DISABLED",
      description: "Two-factor authentication disabled",
    });

    setModal(null);
    notify("⚠️ Two-Factor Authentication disabled", "error");
  };

  const logoutSession = (id) => {
    const session = sessions.find(s => s.id === id);
    
    setSessions(prev => {
      const updated = prev.filter(s => s.id !== id);
      localStorage.setItem('user_active_sessions', JSON.stringify(updated));
      return updated;
    });

    logActivity({
      type: "SECURITY",
      action: "SESSION_LOGOUT",
      description: `Terminated session: ${session?.device}`,
    });

    notify("Session logged out");
  };

  const logoutAllSessions = () => {
    const count = sessions.length - 1;
    
    setSessions(prev => {
      const updated = prev.filter(s => s.current);
      localStorage.setItem('user_active_sessions', JSON.stringify(updated));
      return updated;
    });

    logActivity({
      type: "SECURITY",
      action: "ALL_SESSIONS_LOGOUT",
      description: `Terminated ${count} session(s)`,
    });

    notify(`✅ ${count} session(s) logged out`);
  };

  const downloadAccountData = () => {
    const data = {
      user,
      accountStats,
      linkedAccounts,
      activityLogs: activityLogs.slice(0, 50),
      twoFA: { ...twoFA, backupCodes: undefined },
      sessions,
      securityScore,
      exportDate: new Date().toISOString(),
      exportVersion: "1.0",
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `account-data-${user?.username}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    logActivity({
      type: "ACCOUNT",
      action: "DATA_EXPORT",
      description: "Account data exported",
    });

    notify("✅ Account data downloaded!");
  };

  const deleteAccount = () => {
    if (confirmDelete) {
      logActivity({
        type: "ACCOUNT",
        action: "DELETE",
        description: "Account permanently deleted",
      });
      
      setTimeout(() => {
        localStorage.clear();
        alert("🗑️ Account deleted. All data has been cleared.");
        window.location.reload();
      }, 1000);
    }
  };

  const downloadBackupCodes = () => {
    const codes = backupCodes.length > 0 ? backupCodes : twoFA.backupCodes;
    const text = `Two-Factor Authentication Backup Codes\n` +
                 `Generated: ${new Date().toLocaleString()}\n` +
                 `Account: ${user?.email}\n\n` +
                 `Keep these codes safe. Each can be used once.\n\n` +
                 codes.map((code, i) => `${i + 1}. ${code}`).join('\n');
    
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `2fa-backup-codes-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    notify("✅ Backup codes downloaded");
  };

  /* ==========================
     RENDER
  ========================== */
  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Account Management</h1>
          <p style={styles.subtitle}>
            <Globe size={16} style={{display: 'inline', marginRight: 8}} />
            Manage security, privacy & settings for <strong>{user?.name}</strong>
          </p>
        </div>
        <button onClick={downloadAccountData} style={styles.downloadBtn}>
          <Download size={18} /> Export Data
        </button>
      </div>

      {/* Notification */}
      {notification && (
        <div style={{
          ...styles.notification,
          background: notification.type === "error" ? "#fee2e2" : "#dcfce7",
          borderLeft: `4px solid ${notification.type === "error" ? "#dc2626" : "#16a34a"}`
        }}>
          {notification.type === "error" ? <X size={20} color="#dc2626" /> : <CheckCircle size={20} color="#16a34a" />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Account Statistics */}
      <div style={styles.statsGrid}>
        <StatCard 
          icon={<TrendingUp size={24} />} 
          label="Total Spent" 
          value={`₹${accountStats.totalSpent.toLocaleString()}`}
          gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
        />
        <StatCard 
          icon={<Activity size={24} />} 
          label="Total Expenses" 
          value={accountStats.totalExpenses}
          gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
        />
        <StatCard 
          icon={<User size={24} />} 
          label="Customers" 
          value={accountStats.totalCustomers}
          gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
        />
        <StatCard 
          icon={<Shield size={24} />} 
          label="Security Score" 
          value={`${securityScore}%`}
          gradient={securityScore >= 80 ? "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)" : 
                    securityScore >= 50 ? "linear-gradient(135deg, #fa709a 0%, #fee140 100%)" :
                    "linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)"}
        />
      </div>

      {/* Additional Stats Row */}
      <div style={styles.additionalStats}>
        <AdditionalStatCard 
          icon={<Database size={20} />}
          label="Wallet Balance"
          value={`₹${accountStats.walletBalance.toLocaleString()}`}
          color="#10b981"
        />
        <AdditionalStatCard 
          icon={<Bell size={20} />}
          label="Recent Activity (7 days)"
          value={accountStats.recentActivity}
          color="#f59e0b"
        />
        <AdditionalStatCard 
          icon={<TrendingUp size={20} />}
          label="Average Spending"
          value={`₹${accountStats.avgSpending}`}
          color="#3b82f6"
        />
        <AdditionalStatCard 
          icon={<Clock size={20} />}
          label="Account Age"
          value={`${accountStats.accountAge} days`}
          color="#8b5cf6"
        />
      </div>

      {/* Main Grid */}
      <div style={styles.mainGrid}>
        {/* LEFT COLUMN */}
        <div style={styles.leftColumn}>
          
          {/* Profile Card */}
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <h2 style={styles.cardTitle}>
                <User size={20} style={{marginRight: 8}} />
                Profile Information
              </h2>
              <button onClick={() => setEditProfile(true)} style={styles.editBtn}>
                <RefreshCw size={14} style={{marginRight: 6}} />
                Edit
              </button>
            </div>

            <div style={styles.profileSection}>
              <img src={user?.avatarUrl} alt="Avatar" style={styles.largeAvatar} />
              <div style={styles.profileInfo}>
                <h3 style={styles.profileName}>{user?.name}</h3>
                <p style={styles.profileUsername}>@{user?.username}</p>
                <div style={styles.profileBadges}>
                  <span style={styles.badge}>
                    <Award size={12} /> Member
                  </span>
                  <span style={{...styles.badge, background: '#dcfce7', color: '#10b981'}}>
                    <CheckCircle size={12} /> Verified
                  </span>
                </div>
              </div>
            </div>

            <div style={styles.infoGroup}>
              <InfoItem icon={<Mail size={18} color="#ef4444" />} label="Email" value={user?.email} verified />
              <InfoItem icon={<Phone size={18} color="#10b981" />} label="Phone" value={user?.phone || "Not provided"} />
              <InfoItem icon={<Calendar size={18} color="#8b5cf6" />} label="Member Since" value={accountStats.accountCreated} />
              <InfoItem icon={<Activity size={18} color="#3b82f6" />} label="Total Logins" value={accountStats.totalLogins} />
              <InfoItem icon={<Clock size={18} color="#f59e0b" />} label="Last Login" value={formatTime(accountStats.lastLogin)} />
              <InfoItem icon={<TrendingUp size={18} color="#10b981" />} label="Avg Spending" value={`₹${accountStats.avgSpending}`} />
            </div>
          </section>

          {/* Security Overview */}
          <section style={styles.card}>
            <h2 style={styles.cardTitle}>
              <Shield size={20} style={{marginRight: 8}} />
              Security Overview
            </h2>

            <div style={styles.securityScore}>
              <div style={styles.scoreCircle}>
                <svg width="100" height="100">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="8" />
                  <circle 
                    cx="50" cy="50" r="40" 
                    fill="none" 
                    stroke={securityScore >= 80 ? "#10b981" : securityScore >= 50 ? "#f59e0b" : "#ef4444"}
                    strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 40 * securityScore / 100} ${2 * Math.PI * 40}`}
                    strokeLinecap="round"
                    transform="rotate(-90 50 50)"
                  />
                </svg>
                <div style={styles.scoreText}>
                  <span style={styles.scoreValue}>{securityScore}</span>
                  <span style={styles.scoreLabel}>Score</span>
                </div>
              </div>
              <div style={styles.scoreInfo}>
                <p style={styles.scoreTitle}>
                  {securityScore >= 80 ? "🛡️ Excellent Security" : 
                   securityScore >= 50 ? "⚠️ Good Security" : 
                   "🔓 Needs Improvement"}
                </p>
                <p style={styles.scoreTip}>
                  {securityScore >= 80 ? "Your account is well protected!" : 
                   securityScore >= 50 ? "Enable 2FA for better security" : 
                   "Please strengthen your security"}
                </p>
              </div>
            </div>

            <div style={styles.securityItems}>
              <SecurityItem 
                icon={<Key size={20} color="#3b82f6" />}
                label="Password"
                status={`Changed ${passwordLastChanged}`}
                action="Change"
                onClick={() => setModal("password")}
                secured={passwordLastChanged !== "Never"}
              />
              <SecurityItem 
                icon={<Shield size={20} color={twoFA.enabled ? "#10b981" : "#f59e0b"} />}
                label="Two-Factor Auth"
                status={twoFA.enabled ? `Active (${twoFA.method})` : 'Not enabled'}
                action={twoFA.enabled ? "Manage" : "Enable"}
                onClick={() => twoFA.enabled ? setModal("manage-2fa") : setModal("2fa")}
                secured={twoFA.enabled}
              />
            </div>
          </section>

          {/* Linked Accounts */}
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <h2 style={styles.cardTitle}>
                <LinkIcon size={20} style={{marginRight: 8}} />
                Linked Accounts ({linkedAccounts.length})
              </h2>
              <button onClick={() => setModal("link")} style={styles.addBtn}>
                <Zap size={14} style={{marginRight: 6}} />
                Link New
              </button>
            </div>

            {linkedAccounts.length > 0 ? (
              <div style={styles.linkedList}>
                {linkedAccounts.map((account) => (
                  <LinkedAccountCard 
                    key={account.id}
                    account={account}
                    onUnlink={() => handleUnlinkAccount(account.id)}
                    formatTime={formatTime}
                  />
                ))}
              </div>
            ) : (
              <div style={styles.emptyState}>
                <Unlock size={48} color="#d1d5db" />
                <p>No linked accounts</p>
                <button onClick={() => setModal("link")} style={styles.linkNowBtn}>
                  Link Account Now
                </button>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <div style={styles.rightColumn}>
          
          {/* Active Sessions */}
          <section style={styles.card}>
            <div style={styles.cardHeader}>
              <h2 style={styles.cardTitle}>
                <Monitor size={20} style={{marginRight: 8}} />
                Active Sessions ({sessions.length})
              </h2>
              {sessions.length > 1 && (
                <button onClick={logoutAllSessions} style={styles.dangerBtnSmall}>
                  <LogOut size={14} /> Logout All
                </button>
              )}
            </div>

            <div style={styles.sessionList}>
              {sessions.map((session) => (
                <SessionCard 
                  key={session.id}
                  session={session}
                  onLogout={() => logoutSession(session.id)}
                  formatTime={formatTime}
                />
              ))}
            </div>
          </section>

          {/* Activity Log */}
          <section style={styles.card}>
            <h2 style={styles.cardTitle}>
              <Bell size={20} style={{marginRight: 8}} />
              Recent Activity
            </h2>

            <div style={styles.logFilterBar}>
              {['ALL', 'SECURITY', 'PROFILE', 'ACCOUNT'].map(type => (
                <button
                  key={type}
                  onClick={() => setLogFilter(type)}
                  style={{
                    ...styles.logFilterBtn,
                    ...(logFilter === type ? styles.logFilterBtnActive : {})
                  }}
                >
                  {type}
                </button>
              ))}
            </div>

            <div style={styles.activityLogList}>
              {filteredLogs.slice(0, 12).map((log) => (
                <ActivityItem key={log.id} log={log} formatTime={formatTime} />
              ))}
              {filteredLogs.length === 0 && (
                <div style={styles.emptyState}>
                  <Database size={48} color="#d1d5db" />
                  <p>No activities found</p>
                </div>
              )}
            </div>
          </section>

          {/* Danger Zone */}
          <section style={{...styles.card, ...styles.dangerZone}}>
            <h2 style={{...styles.cardTitle, color: '#dc2626'}}>
              <AlertCircle size={20} style={{marginRight: 8}} />
              Danger Zone
            </h2>
            <p style={styles.dangerText}>
              Irreversible actions. Please proceed with extreme caution.
            </p>

            <div style={styles.dangerActions}>
              <button 
                onClick={() => setConfirmDelete(!confirmDelete)} 
                style={confirmDelete ? styles.dangerBtnActive : styles.dangerBtn}
              >
                <Trash2 size={18} />
                {confirmDelete ? "⚠️ Click Again to Confirm" : "Delete Account"}
              </button>
              {confirmDelete && (
                <button onClick={deleteAccount} style={styles.confirmDeleteBtn}>
                  <AlertCircle size={18} />
                  Yes, Permanently Delete My Account
                </button>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* MODALS */}
      {renderModals()}
    </div>
  );

  /* ==========================
     MODAL RENDERER
  ========================== */
  function renderModals() {
    return (
      <>
        {/* Password Modal */}
        {modal === "password" && (
          <Modal onClose={() => setModal(null)}>
            <form onSubmit={updatePassword}>
              <h3 style={styles.modalTitle}>🔐 Change Password</h3>
              <p style={styles.modalText}>Enter your current password and choose a new secure password.</p>

              <PasswordInput
                placeholder="Current password"
                value={passwordForm.oldPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                show={showPasswords.old}
                onToggle={() => setShowPasswords({...showPasswords, old: !showPasswords.old})}
              />

              <PasswordInput
                placeholder="New password (min 8 chars)"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                show={showPasswords.new}
                onToggle={() => setShowPasswords({...showPasswords, new: !showPasswords.new})}
              />

              {passwordForm.newPassword && (
                <PasswordStrengthBar password={passwordForm.newPassword} />
              )}

              <PasswordInput
                placeholder="Confirm new password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                show={showPasswords.confirm}
                onToggle={() => setShowPasswords({...showPasswords, confirm: !showPasswords.confirm})}
              />

              <div style={styles.modalActions}>
                <button type="button" onClick={() => setModal(null)} style={styles.cancelBtn}>
                  Cancel
                </button>
                <button type="submit" style={styles.saveBtn}>
                  Update Password
                </button>
              </div>
            </form>
          </Modal>
        )}

        {/* 2FA Enable Modal */}
        {modal === "2fa" && (
          <Modal onClose={() => setModal(null)}>
            <h3 style={styles.modalTitle}>🔒 Enable Two-Factor Authentication</h3>
            <p style={styles.modalText}>Add an extra layer of security to your account</p>

            <div style={styles.twoFAOptions}>
              <OptionCard
                icon={<Shield size={24} color="#10b981" />}
                title="Authenticator App"
                description="Use Google Authenticator, Authy, or similar apps"
                onClick={() => enable2FA("Authenticator App")}
              />
              <OptionCard
                icon={<Phone size={24} color="#3b82f6" />}
                title="SMS Verification"
                description="Receive verification codes via text message"
                onClick={() => enable2FA("SMS")}
              />
              <OptionCard
                icon={<Mail size={24} color="#f59e0b" />}
                title="Email Verification"
                description="Receive codes via your email address"
                onClick={() => enable2FA("Email")}
              />
            </div>
          </Modal>
        )}

        {/* 2FA Manage Modal */}
        {modal === "manage-2fa" && (
          <Modal onClose={() => setModal(null)}>
            <h3 style={styles.modalTitle}>⚙️ Manage Two-Factor Authentication</h3>
            <p style={styles.modalText}>
              Current method: <strong>{twoFA.method}</strong><br />
              Enabled on: {formatTime(twoFA.enabledAt)}
            </p>

            <div style={styles.manage2FAOptions}>
              <button 
                onClick={() => setModal("backup-codes")} 
                style={styles.manage2FABtn}
              >
                <Download size={18} />
                View Backup Codes
              </button>
              <button 
                onClick={() => setModal("disable2fa")} 
                style={{...styles.manage2FABtn, background: '#fee2e2', color: '#dc2626'}}
              >
                <Lock size={18} />
                Disable 2FA
              </button>
            </div>
          </Modal>
        )}

        {/* Backup Codes Modal */}
        {modal === "backup-codes" && (
          <Modal onClose={() => setModal(null)}>
            <h3 style={styles.modalTitle}>🔑 Backup Codes</h3>
            <p style={styles.modalText}>
              Save these codes in a secure place. Each code can only be used once.
            </p>

            <div style={styles.backupCodesGrid}>
              {(backupCodes.length > 0 ? backupCodes : twoFA.backupCodes).map((code, i) => (
                <div key={i} style={styles.backupCode}>
                  <span style={styles.codeNumber}>{i + 1}</span>
                  <code style={styles.codeText}>{code}</code>
                </div>
              ))}
            </div>

            <button onClick={downloadBackupCodes} style={styles.downloadCodesBtn}>
              <Download size={18} />
              Download Codes
            </button>
            
            <button onClick={() => setModal(null)} style={styles.closeBtn}>
              Close
            </button>
          </Modal>
        )}

        {/* Disable 2FA Confirmation */}
        {modal === "disable2fa" && (
          <Modal onClose={() => setModal(null)}>
            <h3 style={styles.modalTitle}>⚠️ Disable Two-Factor Authentication</h3>
            <p style={styles.modalText}>
              Are you sure? This will make your account less secure.
            </p>

            <div style={styles.modalActions}>
              <button onClick={() => setModal("manage-2fa")} style={styles.cancelBtn}>
                Cancel
              </button>
              <button onClick={disable2FA} style={styles.dangerBtn}>
                Disable 2FA
              </button>
            </div>
          </Modal>
        )}

        {/* Link Account Modal */}
        {modal === "link" && (
          <Modal onClose={() => setModal(null)}>
            <h3 style={styles.modalTitle}>🔗 Link External Account</h3>
            <p style={styles.modalText}>Connect external accounts for easier sign-in</p>

            <div style={styles.twoFAOptions}>
              <OptionCard
                icon={<LinkIcon size={24} color="#ef4444" />}
                title="Google"
                description="Link your Google account"
                onClick={() => handleLinkAccount("Google")}
              />
              <OptionCard
                icon={<LinkIcon size={24} color="#6b7280" />}
                title="Apple"
                description="Link your Apple ID"
                onClick={() => handleLinkAccount("Apple")}
              />
              <OptionCard
                icon={<LinkIcon size={24} color="#0ea5e9" />}
                title="Microsoft"
                description="Link your Microsoft account"
                onClick={() => handleLinkAccount("Microsoft")}
              />
              <OptionCard
                icon={<LinkIcon size={24} color="#8b5cf6" />}
                title="GitHub"
                description="Link your GitHub account"
                onClick={() => handleLinkAccount("GitHub")}
              />
            </div>
          </Modal>
        )}

        {/* Edit Profile Modal */}
        {editProfile && (
          <Modal onClose={() => setEditProfile(false)}>
            <form onSubmit={handleProfileUpdate}>
              <h3 style={styles.modalTitle}>✏️ Edit Profile</h3>
              <p style={styles.modalText}>Update your personal information</p>

              <input
                type="text"
                placeholder="Full Name"
                value={user?.name}
                onChange={(e) => updateUser({...user, name: e.target.value})}
                style={styles.modalInput}
                required
              />
              <input
                type="text"
                placeholder="Username"
                value={user?.username}
                onChange={(e) => updateUser({...user, username: e.target.value})}
                style={styles.modalInput}
                required
              />
              <input
                type="email"
                placeholder="Email Address"
                value={user?.email}
                onChange={(e) => updateUser({...user, email: e.target.value})}
                style={styles.modalInput}
                required
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={user?.phone || ""}
                onChange={(e) => updateUser({...user, phone: e.target.value})}
                style={styles.modalInput}
              />

              <div style={styles.modalActions}>
                <button type="button" onClick={() => setEditProfile(false)} style={styles.cancelBtn}>
                  Cancel
                </button>
                <button type="submit" style={styles.saveBtn}>
                  Save Changes
                </button>
              </div>
            </form>
          </Modal>
        )}
      </>
    );
  }
}

/* ==========================
   REUSABLE COMPONENTS
========================== */

// Modal Wrapper
function Modal({ children, onClose }) {
  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

// Stat Card
function StatCard({ icon, label, value, gradient }) {
  return (
    <div style={{...styles.statCard, background: gradient}}>
      <div style={styles.statIcon}>{icon}</div>
      <div>
        <p style={styles.statLabel}>{label}</p>
        <p style={styles.statValue}>{value}</p>
      </div>
    </div>
  );
}

// Additional Stat Card
function AdditionalStatCard({ icon, label, value, color }) {
  return (
    <div style={styles.additionalStatCard}>
      <div style={{...styles.additionalStatIcon, color}}>
        {icon}
      </div>
      <div>
        <p style={styles.additionalStatLabel}>{label}</p>
        <p style={styles.additionalStatValue}>{value}</p>
      </div>
    </div>
  );
}

// Info Item
function InfoItem({ icon, label, value, verified }) {
  return (
    <div style={styles.infoItem}>
      <div style={styles.infoIcon}>{icon}</div>
      <div style={styles.infoContent}>
        <p style={styles.infoLabel}>{label}</p>
        <p style={styles.infoValue}>
          {value}
          {verified && <span style={styles.verifiedBadge}>✓</span>}
        </p>
      </div>
    </div>
  );
}

// Security Item
function SecurityItem({ icon, label, status, action, onClick, secured }) {
  return (
    <div style={styles.securityItem}>
      <div style={styles.securityIcon}>{icon}</div>
      <div style={styles.securityDetails}>
        <p style={styles.securityLabel}>{label}</p>
        <p style={styles.securityStatus}>
          {secured ? <Lock size={12} color="#10b981" /> : <Unlock size={12} color="#f59e0b" />}
          {' '}{status}
        </p>
      </div>
      <button onClick={onClick} style={styles.actionBtn}>
        {action}
      </button>
    </div>
  );
}

// Linked Account Card
function LinkedAccountCard({ account, onUnlink, formatTime }) {
  return (
    <div style={{...styles.linkedAccount, borderLeftColor: account.color}}>
      <LinkIcon size={18} color={account.color} />
      <div style={styles.linkedDetails}>
        <p style={styles.linkedProvider}>{account.provider}</p>
        <p style={styles.linkedMeta}>
          <Clock size={12} /> Linked {formatTime(account.linkedAt)}
        </p>
      </div>
      <button onClick={onUnlink} style={styles.unlinkBtn}>
        Unlink
      </button>
    </div>
  );
}

// Session Card
function SessionCard({ session, onLogout, formatTime }) {
  return (
    <div style={styles.session}>
      <div style={styles.sessionIcon}>
        {session.device.includes("Android") || session.device.includes("iOS") ? 
          <Smartphone size={22} color="#10b981" /> : 
          <Monitor size={22} color="#3b82f6" />
        }
      </div>
      <div style={styles.sessionDetails}>
        <p style={styles.sessionDevice}>
          {session.device}
          {session.current && <span style={styles.currentTag}>Current</span>}
        </p>
        <p style={styles.sessionMeta}>
          <MapPin size={12} /> {session.location} · {formatTime(session.loginTime)}
        </p>
      </div>
      {!session.current && (
        <button onClick={onLogout} style={styles.logoutBtn}>
          <LogOut size={14} />
        </button>
      )}
    </div>
  );
}

// Activity Item
function ActivityItem({ log, formatTime }) {
  const getActivityIcon = (type) => {
    switch(type) {
      case 'SECURITY': return <Shield size={16} color="#ef4444" />;
      case 'PROFILE': return <User size={16} color="#3b82f6" />;
      case 'ACCOUNT': return <Key size={16} color="#f59e0b" />;
      default: return <Bell size={16} color="#6b7280" />;
    }
  };

  return (
    <div style={styles.activity}>
      <div style={styles.activityIcon}>{getActivityIcon(log.type)}</div>
      <div style={styles.activityDetails}>
        <p style={styles.activityAction}>
          <strong>[{log.type}]</strong> {log.description}
        </p>
        <p style={styles.activityMeta}>
          <Clock size={12} /> {formatTime(log.time)} · {log.device}
        </p>
      </div>
    </div>
  );
}

// Option Card
function OptionCard({ icon, title, description, onClick }) {
  return (
    <button onClick={onClick} style={styles.optionBtn}>
      <div style={styles.optionIcon}>{icon}</div>
      <div style={styles.optionContent}>
        <p style={styles.optionTitle}>{title}</p>
        <p style={styles.optionDesc}>{description}</p>
      </div>
    </button>
  );
}

// Password Input
function PasswordInput({ placeholder, value, onChange, show, onToggle }) {
  return (
    <div style={styles.inputGroup}>
      <input
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={styles.modalInput}
        required
      />
      <button type="button" onClick={onToggle} style={styles.eyeBtn}>
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

// Password Strength Bar
function PasswordStrengthBar({ password }) {
  const strength = React.useMemo(() => {
    if (password.length < 8) return { level: "Weak", color: "#ef4444", score: 25 };
    if (/[A-Z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password)) 
      return { level: "Strong", color: "#10b981", score: 100 };
    if (/[A-Z]/.test(password) || /\d/.test(password)) 
      return { level: "Medium", color: "#f59e0b", score: 60 };
    return { level: "Weak", color: "#ef4444", score: 25 };
  }, [password]);

  return (
    <div style={styles.strengthContainer}>
      <div style={styles.strengthBar}>
        <div style={{
          ...styles.strengthFill,
          width: `${strength.score}%`,
          background: strength.color
        }} />
      </div>
      <p style={styles.strengthText}>
        Strength: <span style={{color: strength.color, fontWeight: 700}}>{strength.level}</span>
      </p>
    </div>
  );
}

/* ==========================
   STYLES - JavaScript Object Format
========================== */
const styles = {
  container: { 
    padding: 0, 
    fontFamily: "'Inter', -apple-system, sans-serif", 
    background: '#ffffff', 
    minHeight: '100vh',
    color: '#1f2937',
  },
  
  // Header
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
    paddingBottom: 20,
    borderBottom: '2px solid #f3f4f6',
  },
  title: { 
    fontSize: 32, 
    fontWeight: 800, 
    color: "#1f2937", 
    margin: 0,
    letterSpacing: '-0.5px',
  },
  subtitle: { 
    color: "#6b7280", 
    marginTop: 8, 
    fontSize: 15,
    display: 'flex',
    alignItems: 'center',
  },
  downloadBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '12px 18px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 14,
    transition: 'transform 0.2s, box-shadow 0.2s',
    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
  },
  
  // Notification
  notification: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '14px 18px',
    borderRadius: 10,
    marginBottom: 20,
    fontWeight: 500,
    fontSize: 14,
  },
  
  // Stats Grid
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 20,
    marginBottom: 30,
  },
  statCard: {
    padding: 24,
    borderRadius: 16,
    display: 'flex',
    alignItems: 'center',
    gap: 18,
    color: 'white',
    boxShadow: '0 8px 20px rgba(0,0,0,0.12)',
    transition: 'transform 0.2s',
  },
  statIcon: {
    background: 'rgba(255,255,255,0.25)',
    padding: 14,
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(10px)',
  },
  statLabel: {
    fontSize: 13,
    opacity: 0.95,
    margin: 0,
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  statValue: {
    fontSize: 26,
    fontWeight: 800,
    margin: '6px 0 0 0',
    letterSpacing: '-0.5px',
  },
  
  // Additional Stats
  additionalStats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 15,
    marginBottom: 30,
  },
  additionalStatCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '18px 20px',
    background: 'white',
    borderRadius: 12,
    border: '2px solid #f3f4f6',
    transition: 'all 0.2s',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
  },
  additionalStatIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    background: 'rgba(0,0,0,0.04)',
    borderRadius: 10,
  },
  additionalStatLabel: {
    fontSize: 12,
    color: '#6b7280',
    margin: 0,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
  },
  additionalStatValue: {
    fontSize: 18,
    fontWeight: 700,
    margin: '4px 0 0 0',
    color: '#1f2937',
    letterSpacing: '-0.3px',
  },
  
  // Layout
  mainGrid: { 
    display: 'grid', 
    gridTemplateColumns: '1.3fr 1fr', 
    gap: 25,
  },
  leftColumn: { 
    display: 'flex', 
    flexDirection: 'column', 
    gap: 20,
  },
  rightColumn: { 
    display: 'flex', 
    flexDirection: 'column', 
    gap: 20,
  },
  
  // Card
  card: {
    background: "#fff",
    padding: 28,
    borderRadius: 16,
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    border: '1px solid #f3f4f6',
    transition: 'box-shadow 0.2s',
  },
  cardHeader: { 
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 22,
  },
  cardTitle: { 
    fontSize: 19, 
    fontWeight: 700, 
    margin: 0, 
    color: '#1f2937',
    display: 'flex',
    alignItems: 'center',
  },
  
  // Buttons
  editBtn: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 14px',
    background: '#f3f4f6',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 13,
    transition: 'all 0.2s',
  },
  addBtn: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 14px',
    background: '#f3f4f6',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 13,
    transition: 'all 0.2s',
  },
  dangerBtnSmall: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 14px',
    background: '#fee2e2',
    color: '#dc2626',
    border: '1px solid #fecaca',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 13,
    transition: 'all 0.2s',
  },
  
  // Profile Section
  profileSection: {
    display: 'flex',
    alignItems: 'center',
    gap: 22,
    padding: 24,
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: 14,
    marginBottom: 22,
    boxShadow: '0 6px 20px rgba(102, 126, 234, 0.25)',
  },
  largeAvatar: {
    width: 85,
    height: 85,
    borderRadius: '50%',
    objectFit: 'cover',
    border: '4px solid rgba(255,255,255,0.9)',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  },
  profileInfo: {
    color: 'white',
    flex: 1,
  },
  profileName: {
    fontSize: 24,
    fontWeight: 800,
    margin: 0,
    letterSpacing: '-0.5px',
  },
  profileUsername: {
    fontSize: 15,
    opacity: 0.9,
    margin: '6px 0 10px 0',
    fontWeight: 500,
  },
  profileBadges: {
    display: 'flex',
    gap: 8,
    marginTop: 10,
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    background: 'rgba(255,255,255,0.25)',
    padding: '4px 10px',
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 600,
    backdropFilter: 'blur(10px)',
  },
  
  // Info Group
  infoGroup: { 
    display: 'flex', 
    flexDirection: 'column', 
    gap: 0,
  },
  infoItem: { 
    display: 'flex', 
    alignItems: 'center', 
    gap: 14,
    padding: '14px 0',
    borderBottom: '1px solid #f3f4f6',
  },
  infoIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#6b7280',
    margin: 0,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: 600,
  },
  infoValue: {
    fontSize: 15,
    color: '#1f2937',
    margin: '4px 0 0 0',
    fontWeight: 500,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  verifiedBadge: {
    background: '#dcfce7',
    color: '#10b981',
    padding: '2px 8px',
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 700,
  },
  
  // Security Score
  securityScore: {
    display: 'flex',
    gap: 24,
    alignItems: 'center',
    padding: 20,
    background: 'linear-gradient(135deg, #f9fafb 0%, #ffffff 100%)',
    borderRadius: 12,
    marginBottom: 20,
    border: '2px solid #f3f4f6',
  },
  scoreCircle: {
    position: 'relative',
    width: 100,
    height: 100,
  },
  scoreText: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    textAlign: 'center',
  },
  scoreValue: {
    display: 'block',
    fontSize: 28,
    fontWeight: 800,
    color: '#1f2937',
    lineHeight: 1,
  },
  scoreLabel: {
    display: 'block',
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
    fontWeight: 600,
  },
  scoreInfo: {
    flex: 1,
  },
  scoreTitle: {
    fontSize: 18,
    fontWeight: 700,
    margin: 0,
    color: '#1f2937',
  },
  scoreTip: {
    fontSize: 14,
    color: '#6b7280',
    margin: '6px 0 0 0',
    lineHeight: 1.5,
  },
  
  // Security Items
  securityItems: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
  },
  securityItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    padding: '16px 0',
    borderBottom: '1px solid #f3f4f6',
  },
  securityIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityDetails: {
    flex: 1,
  },
  securityLabel: {
    fontSize: 15,
    fontWeight: 600,
    margin: 0,
    color: '#1f2937',
  },
  securityStatus: {
    fontSize: 13,
    color: '#6b7280',
    margin: '4px 0 0 0',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
  actionBtn: {
    padding: '8px 16px',
    background: '#f3f4f6',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 13,
    transition: 'all 0.2s',
  },
  
  // Linked Accounts
  linkedList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  linkedAccount: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 12,
    background: '#f9fafb',
    borderLeft: '4px solid',
    transition: 'all 0.2s',
  },
  linkedDetails: {
    flex: 1,
  },
  linkedProvider: {
    fontSize: 15,
    fontWeight: 600,
    margin: 0,
    color: '#1f2937',
  },
  linkedMeta: {
    fontSize: 12,
    color: '#6b7280',
    margin: '4px 0 0 0',
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  unlinkBtn: {
    padding: '6px 14px',
    background: 'none',
    color: '#ef4444',
    border: '1px solid #fecaca',
    borderRadius: 6,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 13,
    transition: 'all 0.2s',
  },
  
  // Sessions
  sessionList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  session: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    background: '#f9fafb',
    borderRadius: 12,
    border: '1px solid #f3f4f6',
  },
  sessionIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    background: 'white',
    borderRadius: 10,
  },
  sessionDetails: {
    flex: 1,
  },
  sessionDevice: {
    fontSize: 15,
    fontWeight: 600,
    margin: 0,
    color: '#1f2937',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  sessionMeta: {
    fontSize: 12,
    color: '#6b7280',
    margin: '4px 0 0 0',
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  currentTag: {
    background: '#fef3c7',
    color: '#f59e0b',
    padding: '3px 8px',
    borderRadius: 6,
    fontSize: 11,
    fontWeight: 700,
  },
  logoutBtn: {
    padding: 8,
    background: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  },
  
  // Activity Log
  logFilterBar: {
    display: 'flex',
    gap: 8,
    marginBottom: 16,
    flexWrap: 'wrap',
  },
  logFilterBtn: {
    padding: '8px 16px',
    background: '#f3f4f6',
    color: '#6b7280',
    border: '1px solid #e5e7eb',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 13,
    transition: 'all 0.2s',
  },
  logFilterBtnActive: {
    background: '#1f2937',
    color: 'white',
    border: '1px solid #1f2937',
  },
  activityLogList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
    maxHeight: 500,
    overflowY: 'auto',
  },
  activity: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 14,
    padding: '14px 0',
    borderBottom: '1px solid #f3f4f6',
    transition: 'background 0.2s',
  },
  activityIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    background: '#f9fafb',
    borderRadius: 8,
    marginTop: 2,
  },
  activityDetails: {
    flex: 1,
  },
  activityAction: {
    fontSize: 14,
    margin: 0,
    color: '#1f2937',
    lineHeight: 1.5,
  },
  activityMeta: {
    fontSize: 12,
    color: '#6b7280',
    margin: '4px 0 0 0',
    display: 'flex',
    alignItems: 'center',
    gap: 4,
  },
  
  // Empty State
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    textAlign: 'center',
    color: '#9ca3af',
  },
  linkNowBtn: {
    marginTop: 12,
    padding: '10px 20px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 14,
    transition: 'all 0.2s',
  },
  
  // Danger Zone
  dangerZone: {
    border: '2px solid #fee2e2',
    background: '#fffbfb',
  },
  dangerText: {
    color: '#6b7280',
    fontSize: 14,
    margin: '12px 0 20px 0',
    lineHeight: 1.5,
  },
  dangerActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  dangerBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: '12px 20px',
    background: '#fee2e2',
    color: '#dc2626',
    border: '2px solid #fecaca',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: 15,
    transition: 'all 0.2s',
  },
  dangerBtnActive: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: '12px 20px',
    background: '#dc2626',
    color: 'white',
    border: '2px solid #dc2626',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: 15,
    transition: 'all 0.2s',
  },
  confirmDeleteBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: '14px 20px',
    background: '#991b1b',
    color: 'white',
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: 15,
    transition: 'all 0.2s',
  },
  
  // Modal
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: 20,
    backdropFilter: 'blur(4px)',
  },
  modal: {
    background: 'white',
    padding: 32,
    borderRadius: 16,
    maxWidth: 500,
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 800,
    margin: '0 0 12px 0',
    color: '#1f2937',
  },
  modalText: {
    color: '#6b7280',
    fontSize: 14,
    margin: '0 0 24px 0',
    lineHeight: 1.6,
  },
  modalInput: {
    width: '100%',
    padding: '12px 16px',
    border: '2px solid #e5e7eb',
    borderRadius: 10,
    fontSize: 15,
    marginBottom: 16,
    transition: 'all 0.2s',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  inputGroup: {
    position: 'relative',
    marginBottom: 16,
  },
  eyeBtn: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    color: '#9ca3af',
    cursor: 'pointer',
    padding: 4,
    display: 'flex',
    alignItems: 'center',
    transition: 'color 0.2s',
  },
  modalActions: {
    display: 'flex',
    gap: 12,
    marginTop: 24,
  },
  cancelBtn: {
    flex: 1,
    padding: '12px 20px',
    background: '#f3f4f6',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 15,
    transition: 'all 0.2s',
  },
  saveBtn: {
    flex: 1,
    padding: '12px 20px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 15,
    transition: 'all 0.2s',
  },
  
  // Password Strength
  strengthContainer: {
    marginBottom: 16,
  },
  strengthBar: {
    height: 6,
    background: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  strengthFill: {
    height: '100%',
    transition: 'all 0.3s',
    borderRadius: 3,
  },
  strengthText: {
    fontSize: 13,
    color: '#6b7280',
    margin: 0,
  },
  
  // 2FA Options
  twoFAOptions: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  optionBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    background: '#f9fafb',
    border: '2px solid #e5e7eb',
    borderRadius: 12,
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 0.2s',
    width: '100%',
  },
  optionIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    background: 'white',
    borderRadius: 10,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: 700,
    margin: '0 0 4px 0',
    color: '#1f2937',
  },
  optionDesc: {
    fontSize: 13,
    color: '#6b7280',
    margin: 0,
    lineHeight: 1.4,
  },
  
  // Manage 2FA
  manage2FAOptions: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  manage2FABtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: '14px 20px',
    background: '#f3f4f6',
    color: '#374151',
    border: '2px solid #e5e7eb',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 15,
    transition: 'all 0.2s',
  },
  
  // Backup Codes
  backupCodesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 12,
    marginBottom: 24,
  },
  backupCode: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    background: '#f9fafb',
    border: '2px solid #e5e7eb',
    borderRadius: 8,
  },
  codeNumber: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 24,
    height: 24,
    background: '#667eea',
    color: 'white',
    borderRadius: 6,
    fontSize: 12,
    fontWeight: 700,
  },
  codeText: {
    fontFamily: "'Courier New', monospace",
    fontSize: 14,
    fontWeight: 600,
    color: '#1f2937',
    letterSpacing: '1px',
  },
  downloadCodesBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
    padding: '12px 20px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 15,
    marginBottom: 12,
    transition: 'all 0.2s',
  },
  closeBtn: {
    width: '100%',
    padding: '12px 20px',
    background: '#f3f4f6',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: 10,
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 15,
    transition: 'all 0.2s',
  },
};
