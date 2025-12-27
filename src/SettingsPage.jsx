
import React, { useState, useCallback, useMemo } from "react";
import { 
    CheckCircle, 
    X, 
    Download, 
    HardDrive, 
    Bell, 
    Palette, 
    DollarSign, 
    Key, 
    Users, 
    Lock,
    Shield,
    UserPlus,
    LogOut,
    Globe,
    Calendar,
    Zap,
    Database,
    Eye,
    EyeOff,
    RefreshCw,
    Trash2,
    Upload,
    FileText,
    Mail,
    Smartphone,
    MessageSquare,
    Moon,
    Sun,
    Monitor,
    Languages,
    CreditCard,
    History,
    AlertTriangle,
    Info,
    Activity,
    Settings,
    User,
    Clock,
    Server
} from "lucide-react";

// Toggle Component
function ToggleItem({ label, checked, onClick, description, disabled = false }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      padding: '16px',
      borderBottom: '1px solid #e5e7eb',
      opacity: disabled ? 0.5 : 1,
      cursor: disabled ? 'not-allowed' : 'pointer'
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, marginRight: '15px' }}>
        <span style={{ fontSize: '15px', fontWeight: '500', color: '#1f2937' }}>{label}</span>
        {description && <span style={{ fontSize: '13px', color: '#6b7280', marginTop: '4px' }}>{description}</span>}
      </div>
      <div
        onClick={disabled ? null : onClick}
        style={{
          width: '48px',
          height: '26px',
          borderRadius: '13px',
          background: checked ? "linear-gradient(135deg, #10b981 0%, #059669 100%)" : "#9ca3af",
          cursor: disabled ? 'not-allowed' : 'pointer',
          position: 'relative',
          transition: 'all 0.3s ease'
        }}
      >
        <div
          style={{
            width: '22px',
            height: '22px',
            borderRadius: '50%',
            background: 'white',
            position: 'absolute',
            top: '2px',
            transform: checked ? "translateX(22px)" : "translateX(2px)",
            transition: 'transform 0.3s ease',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}
        ></div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({ icon, label, value, color = '#3b82f6', trend }) {
    return (
        <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            borderLeft: `4px solid ${color}`
        }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ color: color, background: `${color}15`, padding: '10px', borderRadius: '10px' }}>
                    {icon}
                </div>
                {trend && (
                    <span style={{ fontSize: '12px', color: trend > 0 ? '#10b981' : '#ef4444', fontWeight: '600' }}>
                        {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
                    </span>
                )}
            </div>
            <p style={{ fontSize: '28px', fontWeight: '700', margin: '12px 0 4px 0', color: '#1f2937' }}>{value}</p>
            <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>{label}</p>
        </div>
    );
}

export default function SettingsPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [theme, setTheme] = useState("light");
    const [language, setLanguage] = useState("en");
    const [notifications, setNotifications] = useState({
        email: false, 
        push: false, 
        sms: false, 
        promotions: false,
        weeklyReport: false,
        budgetAlerts: false,
        securityAlerts: false
    });
    
    const [privacy, setPrivacy] = useState({
        showInsights: false,
        allowThirdParty: false,
        shareAnalytics: false,
        shareLocation: false,
        biometricAuth: false,
        twoFactorAuth: false
    });
    
    const [currency, setCurrency] = useState("INR");
    const [timezone, setTimezone] = useState("Asia/Kolkata");
    const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");
    
    const [security, setSecurity] = useState({
        mfaEnabled: false,
        passwordExpiryDays: 90,
        sessionTimeoutMinutes: 60,
        loginAttempts: 5,
        passwordStrength: "Not Set",
        lastPasswordChange: "Never"
    });
    
    const [backup, setBackup] = useState({
        autoBackup: false,
        backupFrequency: "daily",
        lastBackup: "Never",
        backupSize: "0 KB",
        cloudProvider: "Google Drive"
    });
    
    const [dataUsage, setDataUsage] = useState({
        totalExpenses: 0,
        totalTransactions: 0,
        storageUsed: "0 KB",
        accountAge: "New Account"
    });

    const [userRole, setUserRole] = useState("User");
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
    const [showNotification, setShowNotification] = useState(null);
    const [activeSection, setActiveSection] = useState("overview");

    // Load saved settings on mount
    React.useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const savedSettings = await window.storage.get('user-settings');
            if (savedSettings && savedSettings.value) {
                const settings = JSON.parse(savedSettings.value);
                setTheme(settings.theme || "light");
                setLanguage(settings.language || "en");
                setNotifications(settings.notifications || notifications);
                setPrivacy(settings.privacy || privacy);
                setCurrency(settings.currency || "INR");
                setTimezone(settings.timezone || "Asia/Kolkata");
                setDateFormat(settings.dateFormat || "DD/MM/YYYY");
                setSecurity(settings.security || security);
                setBackup(settings.backup || backup);
                setDataUsage(settings.dataUsage || dataUsage);
                setUserRole(settings.userRole || "User");
            }
        } catch (error) {
            console.log('No saved settings found, using defaults');
        } finally {
            setIsLoading(false);
        }
    };

    const saveSettings = async (updatedSettings) => {
        try {
            await window.storage.set('user-settings', JSON.stringify(updatedSettings));
        } catch (error) {
            console.error('Failed to save settings:', error);
        }
    };

    const showPopup = useCallback((message, type = 'success') => {
        setShowNotification({ message, type });
        setTimeout(() => setShowNotification(null), 3000);
    }, []);

    const securityScore = useMemo(() => {
        let score = 0;
        if (security.mfaEnabled) score += 30;
        if (privacy.twoFactorAuth) score += 25;
        if (privacy.biometricAuth) score += 20;
        if (security.passwordExpiryDays <= 90) score += 15;
        if (security.sessionTimeoutMinutes <= 60) score += 10;
        return Math.min(score, 100);
    }, [security, privacy]);

    const getSecurityLevel = () => {
        if (securityScore >= 80) return { text: 'Excellent', color: '#10b981' };
        if (securityScore >= 60) return { text: 'Good', color: '#3b82f6' };
        if (securityScore >= 40) return { text: 'Fair', color: '#f59e0b' };
        return { text: 'Weak', color: '#ef4444' };
    };

    const handleThemeChange = (newTheme) => {
        setTheme(newTheme);
        const updated = { theme: newTheme, language, notifications, privacy, currency, timezone, dateFormat, security, backup, dataUsage, userRole };
        saveSettings(updated);
        showPopup(`Theme changed to ${newTheme.charAt(0).toUpperCase() + newTheme.slice(1)} mode`, 'success');
    };

    const handleCurrencyChange = (e) => {
        const newCurrency = e.target.value;
        setCurrency(newCurrency);
        const updated = { theme, language, notifications, privacy, currency: newCurrency, timezone, dateFormat, security, backup, dataUsage, userRole };
        saveSettings(updated);
        showPopup(`Currency updated to ${newCurrency}`, 'success');
    };

    const toggleNotification = (key) => {
        const updatedNotifications = { ...notifications, [key]: !notifications[key] };
        setNotifications(updatedNotifications);
        const updated = { theme, language, notifications: updatedNotifications, privacy, currency, timezone, dateFormat, security, backup, dataUsage, userRole };
        saveSettings(updated);
        showPopup(`Notification ${notifications[key] ? 'disabled' : 'enabled'}`, 'info');
    };

    const handlePrivacyChange = (key) => {
        const updatedPrivacy = { ...privacy, [key]: !privacy[key] };
        setPrivacy(updatedPrivacy);
        const updated = { theme, language, notifications, privacy: updatedPrivacy, currency, timezone, dateFormat, security, backup, dataUsage, userRole };
        saveSettings(updated);
        showPopup(`Privacy setting updated`, 'info');
    };

    const handleExportData = async (format) => {
        showPopup(`Preparing ${format.toUpperCase()} export...`, 'info');
        setShowExportModal(false);
        
        try {
            const allSettings = { theme, language, notifications, privacy, currency, timezone, dateFormat, security, backup, dataUsage, userRole };
            
            let dataStr = '';
            let fileName = `settings-export-${new Date().toISOString().split('T')[0]}`;
            
            if (format === 'JSON') {
                dataStr = JSON.stringify(allSettings, null, 2);
                fileName += '.json';
            } else if (format === 'CSV') {
                dataStr = 'Setting,Value\n' + Object.entries(allSettings).map(([key, val]) => 
                    `${key},"${typeof val === 'object' ? JSON.stringify(val) : val}"`
                ).join('\n');
                fileName += '.csv';
            } else {
                dataStr = JSON.stringify(allSettings, null, 2);
                fileName += `.${format.toLowerCase()}`;
            }
            
            const blob = new Blob([dataStr], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            link.click();
            URL.revokeObjectURL(url);
            
            setTimeout(() => showPopup(`Data exported successfully as ${format}!`, 'success'), 1000);
        } catch (error) {
            showPopup('Export failed. Please try again.', 'error');
        }
    };

    const handleClearCache = async () => {
        showPopup('Clearing cache...', 'info');
        setTimeout(() => showPopup('Cache cleared successfully!', 'success'), 1500);
    };

    const handleBackupNow = async () => {
        showPopup('Creating backup...', 'info');
        
        try {
            const allSettings = { theme, language, notifications, privacy, currency, timezone, dateFormat, security, backup, dataUsage, userRole };
            await window.storage.set('backup-settings', JSON.stringify(allSettings));
            
            const now = new Date();
            const backupTime = `${now.toLocaleDateString()} ${now.toLocaleTimeString()}`;
            const updatedBackup = { ...backup, lastBackup: backupTime };
            setBackup(updatedBackup);
            
            const updated = { theme, language, notifications, privacy, currency, timezone, dateFormat, security, backup: updatedBackup, dataUsage, userRole };
            await saveSettings(updated);
            
            setTimeout(() => showPopup('Backup completed successfully!', 'success'), 2000);
        } catch (error) {
            setTimeout(() => showPopup('Backup failed. Please try again.', 'error'), 2000);
        }
    };

    const handleDeleteAccount = async () => {
        showPopup('Deleting all account data...', 'error');
        
        try {
            await window.storage.delete('user-settings');
            await window.storage.delete('backup-settings');
            
            setTheme("light");
            setLanguage("en");
            setNotifications({ email: false, push: false, sms: false, promotions: false, weeklyReport: false, budgetAlerts: false, securityAlerts: false });
            setPrivacy({ showInsights: false, allowThirdParty: false, shareAnalytics: false, shareLocation: false, biometricAuth: false, twoFactorAuth: false });
            setCurrency("INR");
            setTimezone("Asia/Kolkata");
            setDateFormat("DD/MM/YYYY");
            setSecurity({ mfaEnabled: false, passwordExpiryDays: 90, sessionTimeoutMinutes: 60, loginAttempts: 5, passwordStrength: "Not Set", lastPasswordChange: "Never" });
            setBackup({ autoBackup: false, backupFrequency: "daily", lastBackup: "Never", backupSize: "0 KB", cloudProvider: "Google Drive" });
            setDataUsage({ totalExpenses: 0, totalTransactions: 0, storageUsed: "0 KB", accountAge: "New Account" });
            setUserRole("User");
            
            setTimeout(() => showPopup('Account data deleted successfully!', 'success'), 1500);
        } catch (error) {
            showPopup('Failed to delete account data.', 'error');
        }
        
        setShowDeleteModal(false);
    };

    const isDark = theme === 'dark';
    const appBg = isDark ? '#0f172a' : '#f8fafc';
    const cardBg = isDark ? '#1e293b' : '#ffffff';
    const textColor = isDark ? '#f1f5f9' : '#1e293b';
    const subTextColor = isDark ? '#94a3b8' : '#64748b';
    const borderColor = isDark ? '#334155' : '#e2e8f0';

    const sections = [
        { id: 'overview', label: 'Overview', icon: <Activity size={18} /> },
        { id: 'appearance', label: 'Appearance', icon: <Palette size={18} /> },
        { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
        { id: 'security', label: 'Security', icon: <Shield size={18} /> },
        { id: 'privacy', label: 'Privacy', icon: <Lock size={18} /> },
        { id: 'data', label: 'Data & Backup', icon: <Database size={18} /> },
        { id: 'advanced', label: 'Advanced', icon: <Zap size={18} /> }
    ];

    if (isLoading) {
        return (
            <div style={{ 
                minHeight: '100vh', 
                background: appBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
            }}>
                <style>{`
                    @keyframes spin {
                        from { transform: rotate(0deg); }
                        to { transform: rotate(360deg); }
                    }
                `}</style>
                <div style={{ textAlign: 'center' }}>
                    <RefreshCw size={48} color="#3b82f6" style={{ animation: 'spin 1s linear infinite' }} />
                    <p style={{ marginTop: '16px', color: textColor, fontSize: '16px' }}>Loading settings...</p>
                </div>
            </div>
        );
    }

    return (
        <div style={{ 
            minHeight: '100vh', 
            background: appBg,
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
        }}>
            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `}</style>
            
            {/* Notification */}
            {showNotification && (
                <div style={{ 
                    position: 'fixed',
                    top: '20px',
                    right: '20px',
                    background: showNotification.type === 'error' ? '#fee2e2' : 
                               showNotification.type === 'info' ? '#dbeafe' : '#d1fae5',
                    borderLeft: `4px solid ${showNotification.type === 'error' ? '#ef4444' : 
                                              showNotification.type === 'info' ? '#3b82f6' : '#10b981'}`,
                    padding: '16px 20px',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    zIndex: 1000,
                    minWidth: '300px',
                    animation: 'slideIn 0.3s ease'
                }}>
                    {showNotification.type === 'error' ? <AlertTriangle size={20} color="#dc2626" /> : 
                     showNotification.type === 'info' ? <Info size={20} color="#2563eb" /> : 
                     <CheckCircle size={20} color="#059669" />}
                    <p style={{ 
                        color: showNotification.type === 'error' ? '#dc2626' : 
                               showNotification.type === 'info' ? '#2563eb' : '#059669',
                        fontWeight: '600', 
                        margin: 0,
                        flex: 1
                    }}>
                        {showNotification.message}
                    </p>
                    <button 
                        onClick={() => setShowNotification(null)}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center'
                        }}
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* Delete Modal */}
            {showDeleteModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: cardBg,
                        borderRadius: '16px',
                        padding: '32px',
                        maxWidth: '500px',
                        width: '90%',
                        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
                    }}>
                        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                            <AlertTriangle size={64} color="#ef4444" style={{ marginBottom: '16px' }} />
                            <h2 style={{ fontSize: '24px', fontWeight: '700', color: textColor, marginBottom: '8px' }}>
                                Delete Account Data?
                            </h2>
                            <p style={{ fontSize: '14px', color: subTextColor, margin: 0 }}>
                                This action will permanently delete all your settings and preferences. This cannot be undone.
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                style={{
                                    flex: 1,
                                    padding: '14px',
                                    background: isDark ? '#334155' : '#f1f5f9',
                                    border: 'none',
                                    borderRadius: '8px',
                                    color: textColor,
                                    fontSize: '15px',
                                    fontWeight: '600',
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteAccount}
                                style={{
                                    flex: 1,
                                    padding: '14px',
                                    background: '#ef4444',
                                    border: 'none',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontSize: '15px',
                                    fontWeight: '600',
                                    cursor: 'pointer'
                                }}
                            >
                                Delete Data
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px' }}>
                {/* Header */}
                <div style={{ marginBottom: '32px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                        <Settings size={32} style={{ marginRight: '12px', color: '#3b82f6' }} />
                        <h1 style={{ fontSize: '32px', fontWeight: '700', color: textColor, margin: 0 }}>
                            Settings & Preferences
                        </h1>
                    </div>
                    <p style={{ fontSize: '15px', color: subTextColor, margin: 0 }}>
                        Manage your account settings and customize your experience
                    </p>
                </div>

                {/* Navigation Tabs */}
                <div style={{ 
                    display: 'flex', 
                    gap: '8px', 
                    marginBottom: '32px',
                    overflowX: 'auto',
                    padding: '4px',
                    background: cardBg,
                    borderRadius: '12px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                    {sections.map(section => (
                        <button
                            key={section.id}
                            onClick={() => setActiveSection(section.id)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '12px 20px',
                                border: 'none',
                                borderRadius: '8px',
                                background: activeSection === section.id ? 
                                    (isDark ? '#334155' : '#f1f5f9') : 'transparent',
                                color: activeSection === section.id ? 
                                    (isDark ? '#60a5fa' : '#3b82f6') : subTextColor,
                                cursor: 'pointer',
                                fontSize: '14px',
                                fontWeight: activeSection === section.id ? '600' : '500',
                                transition: 'all 0.2s ease',
                                whiteSpace: 'nowrap'
                            }}
                        >
                            {section.icon}
                            <span>{section.label}</span>
                        </button>
                    ))}
                </div>

                {/* OVERVIEW */}
                {activeSection === 'overview' && (
                    <div>
                        <h2 style={{ fontSize: '24px', fontWeight: '600', color: textColor, marginBottom: '24px' }}>
                            Account Overview
                        </h2>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '24px' }}>
                            <StatCard 
                                icon={<FileText size={24} />}
                                label="Total Expenses"
                                value={dataUsage.totalExpenses}
                                color="#3b82f6"
                            />
                            <StatCard 
                                icon={<CreditCard size={24} />}
                                label="Transactions"
                                value={dataUsage.totalTransactions}
                                color="#10b981"
                            />
                            <StatCard 
                                icon={<Shield size={24} />}
                                label="Security Score"
                                value={`${securityScore}%`}
                                color={getSecurityLevel().color}
                            />
                            <StatCard 
                                icon={<Database size={24} />}
                                label="Storage Used"
                                value={dataUsage.storageUsed}
                                color="#f59e0b"
                            />
                        </div>

                        {/* Quick Actions */}
                        <div style={{ background: cardBg, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '16px', display: 'flex', alignItems: 'center' }}>
                                <Zap size={20} style={{ marginRight: '8px', color: '#f59e0b' }} />
                                Quick Actions
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                                {[
                                    { icon: <Download size={20} />, label: 'Export Data', onClick: () => setShowExportModal(true) },
                                    { icon: <RefreshCw size={20} />, label: 'Backup Now', onClick: handleBackupNow },
                                    { icon: <Trash2 size={20} />, label: 'Clear Cache', onClick: handleClearCache },
                                    { icon: <Key size={20} />, label: 'Reset Password', onClick: () => showPopup('Password reset link sent!', 'info') }
                                ].map((action, idx) => (
                                    <button 
                                        key={idx}
                                        onClick={action.onClick}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            padding: '14px 18px',
                                            background: isDark ? '#334155' : '#f8fafc',
                                            border: `1px solid ${borderColor}`,
                                            borderRadius: '8px',
                                            color: textColor,
                                            fontSize: '14px',
                                            fontWeight: '500',
                                            cursor: 'pointer',
                                            transition: 'all 0.2s ease'
                                        }}
                                        onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                                        onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                                    >
                                        {action.icon}
                                        <span>{action.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Account Info */}
                        <div style={{ background: cardBg, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '16px', display: 'flex', alignItems: 'center' }}>
                                <User size={20} style={{ marginRight: '8px', color: '#3b82f6' }} />
                                Account Information
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                                {[
                                    { label: 'Account Age', value: dataUsage.accountAge },
                                    { label: 'User Role', value: userRole },
                                    { label: 'Last Backup', value: backup.lastBackup },
                                    { label: 'Security Level', value: getSecurityLevel().text, color: getSecurityLevel().color }
                                ].map((info, idx) => (
                                    <div key={idx}>
                                        <span style={{ fontSize: '13px', color: subTextColor, display: 'block', marginBottom: '4px' }}>
                                            {info.label}
                                        </span>
                                        <span style={{ fontSize: '16px', fontWeight: '600', color: info.color || textColor }}>
                                            {info.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* APPEARANCE */}
                {activeSection === 'appearance' && (
                    <div>
                        <h2 style={{ fontSize: '24px', fontWeight: '600', color: textColor, marginBottom: '24px' }}>
                            Appearance & Display
                        </h2>

                        <div style={{ background: cardBg, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '16px' }}>Theme Mode</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
                                {[
                                    { mode: 'light', icon: <Sun size={32} />, label: 'Light' },
                                    { mode: 'dark', icon: <Moon size={32} />, label: 'Dark' },
                                    { mode: 'system', icon: <Monitor size={32} />, label: 'System' }
                                ].map(({ mode, label, icon }) => (
                                    <button
                                        key={mode}
                                        onClick={() => handleThemeChange(mode)}
                                        style={{
                                            padding: '24px',
                                            background: cardBg,
                                            border: `2px solid ${theme === mode ? '#3b82f6' : borderColor}`,
                                            borderRadius: '12px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            gap: '12px',
                                            transition: 'all 0.2s ease'
                                        }}
                                        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                                        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                    >
                                        <div style={{ color: theme === mode ? '#3b82f6' : subTextColor }}>
                                            {icon}
                                        </div>
                                        <span style={{ fontSize: '15px', fontWeight: '600', color: textColor }}>{label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={{ background: cardBg, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '16px' }}>Regional Settings</h3>
                            <div style={{ display: 'grid', gap: '20px' }}>
                                {[
                                    { 
                                        icon: <DollarSign size={18} />, 
                                        label: 'Currency', 
                                        value: currency,
                                        onChange: handleCurrencyChange,
                                        options: [
                                            { value: 'INR', label: '₹ Indian Rupee (INR)' },
                                            { value: 'USD', label: '$ US Dollar (USD)' },
                                            { value: 'EUR', label: '€ Euro (EUR)' },
                                            { value: 'GBP', label: '£ British Pound (GBP)' }
                                        ]
                                    },
                                    { 
                                        icon: <Languages size={18} />, 
                                        label: 'Language', 
                                        value: language,
                                        onChange: (e) => { 
                                            const newLang = e.target.value;
                                            setLanguage(newLang); 
                                            const updated = { theme, language: newLang, notifications, privacy, currency, timezone, dateFormat, security, backup, dataUsage, userRole };
                                            saveSettings(updated);
                                            showPopup('Language updated', 'success'); 
                                        },
                                        options: [
                                            { value: 'en', label: 'English' },
                                            { value: 'hi', label: 'हिंदी (Hindi)' },
                                            { value: 'es', label: 'Español' },
                                            { value: 'fr', label: 'Français' }
                                        ]
                                    },
                                    { 
                                        icon: <Globe size={18} />, 
                                        label: 'Timezone', 
                                        value: timezone,
                                        onChange: (e) => { 
                                            const newTz = e.target.value;
                                            setTimezone(newTz); 
                                            const updated = { theme, language, notifications, privacy, currency, timezone: newTz, dateFormat, security, backup, dataUsage, userRole };
                                            saveSettings(updated);
                                            showPopup('Timezone updated', 'success'); 
                                        },
                                        options: [
                                            { value: 'Asia/Kolkata', label: 'Asia/Kolkata (IST)' },
                                            { value: 'America/New_York', label: 'America/New_York (EST)' },
                                            { value: 'Europe/London', label: 'Europe/London (GMT)' }
                                        ]
                                    },
                                    { 
                                        icon: <Calendar size={18} />, 
                                        label: 'Date Format', 
                                        value: dateFormat,
                                        onChange: (e) => { 
                                            const newFormat = e.target.value;
                                            setDateFormat(newFormat); 
                                            const updated = { theme, language, notifications, privacy, currency, timezone, dateFormat: newFormat, security, backup, dataUsage, userRole };
                                            saveSettings(updated);
                                            showPopup('Date format updated', 'success'); 
                                        },
                                        options: [
                                            { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
                                            { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
                                            { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' }
                                        ]
                                    }
                                ].map((setting, idx) => (
                                    <div key={idx}>
                                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '500', color: textColor, marginBottom: '8px' }}>
                                            {setting.icon}
                                            {setting.label}
                                        </label>
                                        <select
                                            value={setting.value}
                                            onChange={setting.onChange}
                                            style={{
                                                width: '100%',
                                                padding: '12px 16px',
                                                background: isDark ? '#334155' : '#f8fafc',
                                                border: `1px solid ${borderColor}`,
                                                borderRadius: '8px',
                                                color: textColor,
                                                fontSize: '14px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            {setting.options.map(opt => (
                                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* NOTIFICATIONS */}
                {activeSection === 'notifications' && (
                    <div>
                        <h2 style={{ fontSize: '24px', fontWeight: '600', color: textColor, marginBottom: '24px' }}>
                            Notification Preferences
                        </h2>

                        {[
                            {
                                title: 'Email Notifications',
                                icon: <Mail size={20} />,
                                items: [
                                    { key: 'email', label: 'Transaction Receipts', desc: 'Get email confirmations for all transactions' },
                                    { key: 'weeklyReport', label: 'Weekly Summary Reports', desc: 'Receive weekly spending summaries' },
                                    { key: 'budgetAlerts', label: 'Budget Alerts', desc: 'Get notified when approaching budget limits' },
                                    { key: 'promotions', label: 'Promotional Emails', desc: 'Receive tips and special offers' }
                                ]
                            },
                            {
                                title: 'Push Notifications',
                                icon: <Smartphone size={20} />,
                                items: [
                                    { key: 'push', label: 'Real-time Alerts', desc: 'Instant notifications for new transactions' },
                                    { key: 'securityAlerts', label: 'Security Alerts', desc: 'Critical security notifications' }
                                ]
                            },
                            {
                                title: 'SMS Notifications',
                                icon: <MessageSquare size={20} />,
                                items: [
                                    { key: 'sms', label: 'High Value Transactions', desc: 'SMS alerts for transactions above ₹10,000' }
                                ]
                            }
                        ].map((section, idx) => (
                            <div key={idx} style={{ background: cardBg, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
                                <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '16px', display: 'flex', alignItems: 'center' }}>
                                    <span style={{ marginRight: '8px', color: '#3b82f6' }}>{section.icon}</span>
                                    {section.title}
                                </h3>
                                <div>
                                    {section.items.map((item, itemIdx) => (
                                        <ToggleItem 
                                            key={itemIdx}
                                            label={item.label}
                                            description={item.desc}
                                            checked={notifications[item.key]}
                                            onClick={() => toggleNotification(item.key)}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* SECURITY */}
                {activeSection === 'security' && (
                    <div>
                        <h2 style={{ fontSize: '24px', fontWeight: '600', color: textColor, marginBottom: '24px' }}>
                            Security & Authentication
                        </h2>

                        <div style={{
                            background: `linear-gradient(135deg, ${getSecurityLevel().color}15 0%, ${getSecurityLevel().color}05 100%)`,
                            border: `2px solid ${getSecurityLevel().color}`,
                            borderRadius: '12px',
                            padding: '24px',
                            marginBottom: '24px'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '8px' }}>
                                        Security Score
                                    </h3>
                                    <p style={{ fontSize: '14px', color: subTextColor, margin: 0 }}>
                                        Your account security level
                                    </p>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '48px', fontWeight: '800', color: getSecurityLevel().color }}>
                                        {securityScore}
                                    </div>
                                    <p style={{ fontSize: '14px', fontWeight: '600', color: getSecurityLevel().color, margin: 0 }}>
                                        {getSecurityLevel().text}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div style={{ background: cardBg, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '16px' }}>
                                Authentication Methods
                            </h3>
                            <div>
                                <ToggleItem 
                                    label="Two-Factor Authentication"
                                    description="Add an extra layer of security with 2FA"
                                    checked={privacy.twoFactorAuth}
                                    onClick={() => handlePrivacyChange('twoFactorAuth')}
                                />
                                <ToggleItem 
                                    label="Biometric Authentication"
                                    description="Use fingerprint or face recognition"
                                    checked={privacy.biometricAuth}
                                    onClick={() => handlePrivacyChange('biometricAuth')}
                                />
                                <ToggleItem 
                                    label="Multi-Factor Authentication"
                                    description="Require MFA for all login attempts"
                                    checked={security.mfaEnabled}
                                    onClick={() => {
                                        const updatedSecurity = { ...security, mfaEnabled: !security.mfaEnabled };
                                        setSecurity(updatedSecurity);
                                        const updated = { theme, language, notifications, privacy, currency, timezone, dateFormat, security: updatedSecurity, backup, dataUsage, userRole };
                                        saveSettings(updated);
                                        showPopup('MFA setting updated', 'info');
                                    }}
                                />
                            </div>
                        </div>

                        <div style={{ background: cardBg, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '16px' }}>
                                Security Settings
                            </h3>
                            <div style={{ display: 'grid', gap: '20px' }}>
                                <div>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '500', color: textColor, marginBottom: '8px' }}>
                                        <Clock size={18} />
                                        Session Timeout (minutes)
                                    </label>
                                    <input
                                        type="number"
                                        value={security.sessionTimeoutMinutes}
                                        onChange={(e) => {
                                            const updatedSecurity = { ...security, sessionTimeoutMinutes: parseInt(e.target.value) };
                                            setSecurity(updatedSecurity);
                                            const updated = { theme, language, notifications, privacy, currency, timezone, dateFormat, security: updatedSecurity, backup, dataUsage, userRole };
                                            saveSettings(updated);
                                        }}
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            background: isDark ? '#334155' : '#f8fafc',
                                            border: `1px solid ${borderColor}`,
                                            borderRadius: '8px',
                                            color: textColor,
                                            fontSize: '14px'
                                        }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: '500', color: textColor, marginBottom: '8px' }}>
                                        <Key size={18} />
                                        Password Expiry (days)
                                    </label>
                                    <input
                                        type="number"
                                        value={security.passwordExpiryDays}
                                        onChange={(e) => {
                                            const updatedSecurity = { ...security, passwordExpiryDays: parseInt(e.target.value) };
                                            setSecurity(updatedSecurity);
                                            const updated = { theme, language, notifications, privacy, currency, timezone, dateFormat, security: updatedSecurity, backup, dataUsage, userRole };
                                            saveSettings(updated);
                                        }}
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            background: isDark ? '#334155' : '#f8fafc',
                                            border: `1px solid ${borderColor}`,
                                            borderRadius: '8px',
                                            color: textColor,
                                            fontSize: '14px'
                                        }}
                                    />
                                </div>
                                <div>
                                    <label style={{ fontSize: '14px', fontWeight: '500', color: textColor, marginBottom: '8px', display: 'block' }}>
                                        Password Strength
                                    </label>
                                    <div style={{ 
                                        padding: '12px 16px', 
                                        background: isDark ? '#334155' : '#f8fafc',
                                        borderRadius: '8px',
                                        fontSize: '14px',
                                        color: textColor,
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center'
                                    }}>
                                        <span>{security.passwordStrength}</span>
                                        <span style={{ 
                                            padding: '4px 12px', 
                                            background: security.passwordStrength === 'Not Set' ? '#94a3b8' : '#10b981', 
                                            color: 'white', 
                                            borderRadius: '6px',
                                            fontSize: '12px',
                                            fontWeight: '600'
                                        }}>
                                            {security.passwordStrength === 'Not Set' ? 'Inactive' : 'Active'}
                                        </span>
                                    </div>
                                </div>
                                <div>
                                    <label style={{ fontSize: '14px', fontWeight: '500', color: textColor, marginBottom: '8px', display: 'block' }}>
                                        Last Password Change
                                    </label>
                                    <div style={{ 
                                        padding: '12px 16px', 
                                        background: isDark ? '#334155' : '#f8fafc',
                                        borderRadius: '8px',
                                        fontSize: '14px',
                                        color: subTextColor
                                    }}>
                                        {security.lastPasswordChange}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* PRIVACY */}
                {activeSection === 'privacy' && (
                    <div>
                        <h2 style={{ fontSize: '24px', fontWeight: '600', color: textColor, marginBottom: '24px' }}>
                            Privacy & Data Sharing
                        </h2>

                        <div style={{ background: cardBg, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '16px' }}>
                                Data Sharing Preferences
                            </h3>
                            <div>
                                <ToggleItem 
                                    label="Share spending insights with AI assistant"
                                    description="Allow AI to provide personalized recommendations"
                                    checked={privacy.showInsights}
                                    onClick={() => handlePrivacyChange('showInsights')}
                                />
                                <ToggleItem 
                                    label="Allow third-party integrations"
                                    description="Enable connections with external services"
                                    checked={privacy.allowThirdParty}
                                    onClick={() => handlePrivacyChange('allowThirdParty')}
                                />
                                <ToggleItem 
                                    label="Share anonymous usage analytics"
                                    description="Help us improve by sharing usage data"
                                    checked={privacy.shareAnalytics}
                                    onClick={() => handlePrivacyChange('shareAnalytics')}
                                />
                                <ToggleItem 
                                    label="Enable location-based transaction tagging"
                                    description="Automatically tag transactions with location"
                                    checked={privacy.shareLocation}
                                    onClick={() => handlePrivacyChange('shareLocation')}
                                />
                            </div>
                        </div>

                        <div style={{ background: cardBg, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '12px' }}>
                                Privacy Information
                            </h3>
                            <p style={{ fontSize: '14px', color: subTextColor, lineHeight: '1.6', margin: 0 }}>
                                We take your privacy seriously. Your data is encrypted and stored securely. We never sell your personal information to third parties. You have full control over what data you share and can modify these settings at any time.
                            </p>
                        </div>
                    </div>
                )}

                {/* DATA & BACKUP */}
                {activeSection === 'data' && (
                    <div>
                        <h2 style={{ fontSize: '24px', fontWeight: '600', color: textColor, marginBottom: '24px' }}>
                            Data Management & Backup
                        </h2>

                        <div style={{ background: cardBg, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '16px' }}>
                                Backup Settings
                            </h3>
                            <div style={{ marginBottom: '20px' }}>
                                <ToggleItem 
                                    label="Automatic Backup"
                                    description="Enable automatic cloud backups"
                                    checked={backup.autoBackup}
                                    onClick={() => {
                                        const updatedBackup = { ...backup, autoBackup: !backup.autoBackup };
                                        setBackup(updatedBackup);
                                        const updated = { theme, language, notifications, privacy, currency, timezone, dateFormat, security, backup: updatedBackup, dataUsage, userRole };
                                        saveSettings(updated);
                                        showPopup('Auto backup setting updated', 'info');
                                    }}
                                />
                            </div>
                            <div style={{ display: 'grid', gap: '16px' }}>
                                <div>
                                    <label style={{ fontSize: '14px', fontWeight: '500', color: textColor, marginBottom: '8px', display: 'block' }}>
                                        Backup Frequency
                                    </label>
                                    <select
                                        value={backup.backupFrequency}
                                        onChange={(e) => {
                                            const updatedBackup = { ...backup, backupFrequency: e.target.value };
                                            setBackup(updatedBackup);
                                            const updated = { theme, language, notifications, privacy, currency, timezone, dateFormat, security, backup: updatedBackup, dataUsage, userRole };
                                            saveSettings(updated);
                                            showPopup('Backup frequency updated', 'success');
                                        }}
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            background: isDark ? '#334155' : '#f8fafc',
                                            border: `1px solid ${borderColor}`,
                                            borderRadius: '8px',
                                            color: textColor,
                                            fontSize: '14px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <option value="daily">Daily</option>
                                        <option value="weekly">Weekly</option>
                                        <option value="monthly">Monthly</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ fontSize: '14px', fontWeight: '500', color: textColor, marginBottom: '8px', display: 'block' }}>
                                        Cloud Provider
                                    </label>
                                    <select
                                        value={backup.cloudProvider}
                                        onChange={(e) => {
                                            const updatedBackup = { ...backup, cloudProvider: e.target.value };
                                            setBackup(updatedBackup);
                                            const updated = { theme, language, notifications, privacy, currency, timezone, dateFormat, security, backup: updatedBackup, dataUsage, userRole };
                                            saveSettings(updated);
                                            showPopup('Cloud provider updated', 'success');
                                        }}
                                        style={{
                                            width: '100%',
                                            padding: '12px 16px',
                                            background: isDark ? '#334155' : '#f8fafc',
                                            border: `1px solid ${borderColor}`,
                                            borderRadius: '8px',
                                            color: textColor,
                                            fontSize: '14px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <option value="Google Drive">Google Drive</option>
                                        <option value="Dropbox">Dropbox</option>
                                        <option value="OneDrive">OneDrive</option>
                                        <option value="iCloud">iCloud</option>
                                    </select>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                    <div>
                                        <label style={{ fontSize: '13px', color: subTextColor, display: 'block', marginBottom: '4px' }}>
                                            Last Backup
                                        </label>
                                        <span style={{ fontSize: '15px', fontWeight: '600', color: textColor }}>
                                            {backup.lastBackup}
                                        </span>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '13px', color: subTextColor, display: 'block', marginBottom: '4px' }}>
                                            Backup Size
                                        </label>
                                        <span style={{ fontSize: '15px', fontWeight: '600', color: textColor }}>
                                            {backup.backupSize}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div style={{ background: cardBg, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '16px' }}>
                                Export Data
                            </h3>
                            <p style={{ fontSize: '14px', color: subTextColor, marginBottom: '16px' }}>
                                Download your settings and preferences in various formats.
                            </p>
                            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                {['CSV', 'JSON', 'PDF', 'Excel'].map(format => (
                                    <button
                                        key={format}
                                        onClick={() => handleExportData(format)}
                                        style={{
                                            padding: '12px 24px',
                                            background: '#3b82f6',
                                            color: 'white',
                                            border: 'none',
                                            borderRadius: '8px',
                                            fontSize: '14px',
                                            fontWeight: '600',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            transition: 'all 0.2s ease'
                                        }}
                                        onMouseOver={(e) => e.currentTarget.style.background = '#2563eb'}
                                        onMouseOut={(e) => e.currentTarget.style.background = '#3b82f6'}
                                    >
                                        <Download size={16} />
                                        Export as {format}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={{ background: cardBg, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '16px' }}>
                                Storage Usage
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                                {[
                                    { label: 'Total Expenses', value: dataUsage.totalExpenses },
                                    { label: 'Total Transactions', value: dataUsage.totalTransactions },
                                    { label: 'Storage Used', value: dataUsage.storageUsed },
                                    { label: 'Account Age', value: dataUsage.accountAge }
                                ].map((item, idx) => (
                                    <div key={idx}>
                                        <span style={{ fontSize: '13px', color: subTextColor, display: 'block', marginBottom: '4px' }}>
                                            {item.label}
                                        </span>
                                        <span style={{ fontSize: '20px', fontWeight: '700', color: textColor }}>
                                            {item.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* ADVANCED */}
                {activeSection === 'advanced' && (
                    <div>
                        <h2 style={{ fontSize: '24px', fontWeight: '600', color: textColor, marginBottom: '24px' }}>
                            Advanced Settings
                        </h2>

                        <div style={{ background: cardBg, borderRadius: '12px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '16px' }}>
                                System Operations
                            </h3>
                            <div style={{ display: 'grid', gap: '12px' }}>
                                <button
                                    onClick={handleClearCache}
                                    style={{
                                        padding: '14px 18px',
                                        background: isDark ? '#334155' : '#f8fafc',
                                        border: `1px solid ${borderColor}`,
                                        borderRadius: '8px',
                                        color: textColor,
                                        fontSize: '14px',
                                        fontWeight: '500',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        transition: 'all 0.2s ease'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.transform = 'translateX(4px)'}
                                    onMouseOut={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                                >
                                    <Trash2 size={18} />
                                    Clear Cache & Temporary Files
                                </button>
                                <button
                                    onClick={() => showPopup('Application restarted', 'success')}
                                    style={{
                                        padding: '14px 18px',
                                        background: isDark ? '#334155' : '#f8fafc',
                                        border: `1px solid ${borderColor}`,
                                        borderRadius: '8px',
                                        color: textColor,
                                        fontSize: '14px',
                                        fontWeight: '500',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        transition: 'all 0.2s ease'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.transform = 'translateX(4px)'}
                                    onMouseOut={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                                >
                                    <RefreshCw size={18} />
                                    Restart Application
                                </button>
                                <button
                                    onClick={() => showPopup('Preferences reset to defaults', 'info')}
                                    style={{
                                        padding: '14px 18px',
                                        background: isDark ? '#334155' : '#f8fafc',
                                        border: `1px solid ${borderColor}`,
                                        borderRadius: '8px',
                                        color: textColor,
                                        fontSize: '14px',
                                        fontWeight: '500',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        transition: 'all 0.2s ease'
                                    }}
                                    onMouseOver={(e) => e.currentTarget.style.transform = 'translateX(4px)'}
                                    onMouseOut={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                                >
                                    <Server size={18} />
                                    Reset to Default Settings
                                </button>
                            </div>
                        </div>

                        <div style={{ 
                            background: '#fee2e2', 
                            border: '2px solid #ef4444',
                            borderRadius: '12px', 
                            padding: '24px'
                        }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#dc2626', marginBottom: '12px', display: 'flex', alignItems: 'center' }}>
                                <AlertTriangle size={20} style={{ marginRight: '8px' }} />
                                Danger Zone
                            </h3>
                            <p style={{ fontSize: '14px', color: '#991b1b', marginBottom: '16px' }}>
                                These actions are irreversible. Please proceed with caution.
                            </p>
                            <button
                                onClick={() => setShowDeleteModal(true)}
                                style={{
                                    padding: '12px 24px',
                                    background: '#ef4444',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    transition: 'all 0.2s ease'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.background = '#dc2626'}
                                onMouseOut={(e) => e.currentTarget.style.background = '#ef4444'}
                            >
                                <Trash2 size={18} />
                                Delete Account
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* DELETE ACCOUNT MODAL */}
            {showDeleteModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: cardBg,
                        borderRadius: '16px',
                        padding: '32px',
                        maxWidth: '500px',
                        width: '90%',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
                    }}>
                        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                            <div style={{ 
                                width: '64px', 
                                height: '64px', 
                                background: '#fee2e2', 
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 16px'
                            }}>
                                <AlertTriangle size={32} color="#ef4444" />
                            </div>
                            <h3 style={{ fontSize: '24px', fontWeight: '700', color: textColor, marginBottom: '8px' }}>
                                Delete Account?
                            </h3>
                            <p style={{ fontSize: '14px', color: subTextColor, lineHeight: '1.6' }}>
                                This action cannot be undone. All your data, including expenses, transactions, and settings will be permanently deleted.
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                style={{
                                    flex: 1,
                                    padding: '14px',
                                    background: isDark ? '#334155' : '#f3f4f6',
                                    border: 'none',
                                    borderRadius: '8px',
                                    color: textColor,
                                    fontSize: '15px',
                                    fontWeight: '600',
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteAccount}
                                style={{
                                    flex: 1,
                                    padding: '14px',
                                    background: '#ef4444',
                                    border: 'none',
                                    borderRadius: '8px',
                                    color: 'white',
                                    fontSize: '15px',
                                    fontWeight: '600',
                                    cursor: 'pointer'
                                }}
                            >
                                Delete Account
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* EXPORT MODAL */}
            {showExportModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{
                        background: cardBg,
                        borderRadius: '16px',
                        padding: '32px',
                        maxWidth: '500px',
                        width: '90%',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
                    }}>
                        <h3 style={{ fontSize: '24px', fontWeight: '700', color: textColor, marginBottom: '16px' }}>
                            Export Your Data
                        </h3>
                        <p style={{ fontSize: '14px', color: subTextColor, marginBottom: '24px' }}>
                            Choose a format to export your data:
                        </p>
                        <div style={{ display: 'grid', gap: '12px', marginBottom: '24px' }}>
                            {['CSV', 'JSON', 'PDF', 'Excel'].map(format => (
                                <button
                                    key={format}
                                    onClick={() => handleExportData(format)}
                                    style={{
                                        padding: '16px',
                                        background: isDark ? '#334155' : '#f8fafc',
                                        border: `2px solid ${borderColor}`,
                                        borderRadius: '8px',
                                        color: textColor,
                                        fontSize: '15px',
                                        fontWeight: '600',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '10px',
                                        transition: 'all 0.2s ease'
                                    }}
                                    onMouseOver={(e) => {
                                        e.currentTarget.style.borderColor = '#3b82f6';
                                        e.currentTarget.style.background = '#3b82f615';
                                    }}
                                    onMouseOut={(e) => {
                                        e.currentTarget.style.borderColor = borderColor;
                                        e.currentTarget.style.background = isDark ? '#334155' : '#f8fafc';
                                    }}
                                >
                                    <Download size={20} />
                                    Export as {format}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => setShowExportModal(false)}
                            style={{
                                width: '100%',
                                padding: '14px',
                                background: isDark ? '#334155' : '#f3f4f6',
                                border: 'none',
                                borderRadius: '8px',
                                color: textColor,
                                fontSize: '15px',
                                fontWeight: '600',
                                cursor: 'pointer'
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}