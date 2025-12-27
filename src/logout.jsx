import React, { useState } from 'react';
import { LogOut, X, CheckCircle } from 'lucide-react';

// Reusable Sidebar Button Component (Assumed structure)
function SidebarBtn({ label, icon, active, onClick }) {
    return (
        <button
            style={{
                ...styles.sidebarBtn,
                ...(active ? styles.sidebarBtnActive : {}),
            }}
            onClick={onClick}
        >
            {icon}
            <span style={{ marginLeft: '10px' }}>{label}</span>
        </button>
    );
}

// Custom Notification Component (for brief feedback after action)
function Notification({ message, type }) {
    return (
        <div style={{ ...styles.notificationBox, background: type === 'error' ? '#fef2f2' : '#dcfce7' }}>
            {type === 'error' ? (
                <X size={20} color="#ef4444" />
            ) : (
                <CheckCircle size={20} color="#10b981" />
            )}
            <p style={{ color: type === 'error' ? '#ef4444' : '#10b981', margin: 0, fontWeight: 600 }}>
                {message}
            </p>
        </div>
    );
}


export default function DashboardSidebar() {
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [notification, setNotification] = useState(null);

    // --- Core Logout Logic ---
    const handleLogout = () => {
        // 1. Clear sensitive local data
        localStorage.clear();

        // 2. Show confirmation notification
        setNotification({ message: "Successfully logged out and data cleared.", type: 'success' });

        // 3. Close modal and perform navigation/reload after a short delay
        setShowLogoutModal(false);
        setTimeout(() => {
            window.location.reload(); 
        }, 1500); // Give time for the user to see the notification
    };


    return (
        <div style={styles.sidebarContainer}>
            
            {/* Mock Sidebar Content */}
            <div style={styles.sidebarHeader}>
                <h3 style={{margin: 0}}>Finance Dashboard</h3>
            </div>
            
            <div style={styles.navSection}>
                <SidebarBtn label="Dashboard" icon={<span>🏠</span>} active={true} onClick={() => {}} />
                <SidebarBtn label="Expenses" icon={<span>💸</span>} active={false} onClick={() => {}} />
                <SidebarBtn label="Settings" icon={<span>⚙️</span>} active={false} onClick={() => {}} />
            </div>

            {/* --- Logout Button (Implementation Target) --- */}
            <div style={styles.logoutSection}>
                <SidebarBtn 
                    label="Logout" 
                    icon={<LogOut size={20} />} 
                    active={false} 
                    onClick={() => setShowLogoutModal(true)} // Open the modal
                />
            </div>
            {/* ------------------------------------------- */}

            {/* Confirmation Notification Renderer */}
            {notification && <Notification message={notification.message} type={notification.type} />}

            {/* --- LOGOUT CONFIRMATION MODAL --- */}
            {showLogoutModal && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modalContent}>
                        <h3 style={styles.modalTitle}>Confirm Logout</h3>
                        <p style={styles.modalText}>
                            Are you sure you want to log out? This action will clear all local settings and stored user data.
                        </p>

                        <div style={styles.modalActions}>
                            <button 
                                onClick={handleLogout} 
                                style={{ ...styles.modalActionBtn, background: '#ef4444' }} // Red confirm button
                            >
                                <LogOut size={16} style={{marginRight: 5}} /> Confirm & Logout
                            </button>
                            <button 
                                onClick={() => setShowLogoutModal(false)} 
                                style={{ ...styles.modalActionBtn, background: '#9ca3af' }}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// --- STYLES ---
const styles = {
    sidebarContainer: {
        width: '240px',
        height: '100vh',
        background: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px',
        boxShadow: '2px 0 10px rgba(0,0,0,0.05)',
        fontFamily: 'Arial, sans-serif',
    },
    sidebarHeader: {
        marginBottom: '30px',
        paddingBottom: '15px',
        borderBottom: '1px solid #f3f4f6',
        color: '#1f2937'
    },
    navSection: {
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
    },
    logoutSection: {
        marginTop: '20px',
        paddingTop: '15px',
        borderTop: '1px solid #f3f4f6',
    },
    sidebarBtn: {
        width: '100%',
        padding: '12px 15px',
        textAlign: 'left',
        borderRadius: '8px',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontSize: '16px',
        fontWeight: '600',
        color: '#4b5563',
        display: 'flex',
        alignItems: 'center',
        transition: 'background-color 0.2s, color 0.2s',
    },
    sidebarBtnActive: {
        background: '#e0f2f1', // Light teal/green for active
        color: '#047857', // Dark green text
    },

    // Modal Styles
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
        zIndex: 10000,
    },
    modalContent: {
        background: '#fff',
        padding: '30px',
        borderRadius: '12px',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.3)',
        width: '350px',
        textAlign: 'center',
    },
    modalTitle: {
        fontSize: '24px',
        fontWeight: '700',
        color: '#1f2937',
        marginBottom: '15px',
    },
    modalText: {
        fontSize: '16px',
        color: '#6b7280',
        marginBottom: '25px',
    },
    modalActions: {
        display: 'flex',
        justifyContent: 'space-between',
        gap: '10px',
    },
    modalActionBtn: {
        flexGrow: 1,
        padding: '12px 15px',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        fontWeight: '600',
        cursor: 'pointer',
        fontSize: '15px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background-color 0.2s',
    },

    // Notification Styles
    notificationBox: {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '15px 20px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        zIndex: 20000,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        transition: 'opacity 0.3s',
    },
};