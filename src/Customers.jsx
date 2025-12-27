import React, { useState, useEffect, useMemo } from "react";
import { 
    PieChart, Wallet, FileText, User, Settings, LogOut, X, Edit2, TrendingUp, 
    Home, IndianRupee, Users, Plus, Search, ChevronRight, Upload, Download, 
    Share2, Phone, Eye, Trash2, Calendar, Filter, BarChart3, RefreshCw,
    CheckCircle, AlertCircle, FileDown, Mail, Bell
} from "lucide-react"; 

// --- STORAGE KEY ---
const STORAGE_KEY = 'customer_supplier_transactions';

// --- HELPER FUNCTIONS ---
const formatCurrency = (value) => {
    return `₹${Number(Math.abs(value)).toLocaleString('en-IN')}`;
};

const formatDateTime = (isoString) => {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return "N/A";
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-IN');
};

const formatFullDate = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString('en-IN', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// --- LOCAL STORAGE FUNCTIONS ---
const saveToLocalStorage = (data) => {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
};

const loadFromLocalStorage = () => {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
            const parsed = JSON.parse(data);
            // Filter transactions from last 1 year
            const oneYearAgo = new Date();
            oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
            return parsed.filter(tx => new Date(tx.date) >= oneYearAgo);
        }
        return [];
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        return [];
    }
};

// --- CSV PARSER UTILITY ---
const parseCSVData = (text) => {
    const lines = text.split("\n");
    return lines.slice(1)
        .filter(line => line.trim() !== "")
        .map(line => {
            const [name, mobile, amount, type, notes] = line.split(",").map(item => item?.trim());
            return {
                name,
                mobile: mobile || "",
                amount: parseFloat(amount),
                type: type?.toUpperCase() === "GET" ? "GET" : "GIVE",
                notes: notes || "",
                date: new Date().toISOString(),
                id: Date.now() + Math.random()
            };
        });
};

// Download Sample CSV
const downloadSampleCSV = () => {
    const sampleData = `Name,Mobile,Amount,Type,Notes
Rajesh Kumar,9876543210,5000,GIVE,Payment for goods
Priya Sharma,9123456789,3000,GET,Supplier payment
Amit Patel,9988776655,2500,GIVE,Product delivery
Sunita Verma,9876512345,4000,GET,Material purchase`;
    
    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_customer_upload.csv';
    a.click();
    window.URL.revokeObjectURL(url);
};

// PDF Generation Function
const generatePDF = (data, title, summary) => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(102, 126, 234);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont(undefined, 'bold');
    doc.text(title + ' Report', 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text(new Date().toLocaleDateString('en-IN', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    }), 105, 30, { align: 'center' });

    // Summary Section
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Financial Summary', 14, 55);
    
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(239, 68, 68);
    doc.text(`Total to Receive: ${formatCurrency(summary.totalGive)}`, 14, 65);
    doc.setTextColor(16, 185, 129);
    doc.text(`Total to Pay: ${formatCurrency(summary.totalGet)}`, 14, 72);
    doc.setTextColor(summary.netBalance >= 0 ? 239 : 16, summary.netBalance >= 0 ? 68 : 185, summary.netBalance >= 0 ? 68 : 129);
    doc.text(`Net Balance: ${formatCurrency(Math.abs(summary.netBalance))}`, 14, 79);

    // Table Header
    let yPos = 95;
    doc.setFillColor(243, 244, 246);
    doc.rect(14, yPos - 6, 182, 8, 'F');
    doc.setTextColor(55, 65, 81);
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text('Name', 16, yPos);
    doc.text('Mobile', 70, yPos);
    doc.text('Balance', 115, yPos);
    doc.text('Status', 150, yPos);
    doc.text('Last Transaction', 170, yPos);

    // Table Rows
    yPos += 10;
    doc.setFont(undefined, 'normal');
    data.forEach((item, index) => {
        if (yPos > 270) {
            doc.addPage();
            yPos = 20;
        }
        
        const mobile = item.transactions[0]?.mobile || "N/A";
        const balance = formatCurrency(Math.abs(item.balance));
        const status = item.balance >= 0 ? 'GET' : 'GIVE';
        const lastTx = formatDateTime(item.latestDate);

        doc.setTextColor(31, 41, 55);
        doc.text(item.name.substring(0, 20), 16, yPos);
        doc.text(mobile, 70, yPos);
        
        doc.setTextColor(item.balance >= 0 ? 239 : 16, item.balance >= 0 ? 68 : 185, item.balance >= 0 ? 68 : 129);
        doc.text(balance, 115, yPos);
        doc.text(status, 150, yPos);
        
        doc.setTextColor(107, 114, 128);
        doc.text(lastTx, 170, yPos);

        // Row separator
        doc.setDrawColor(229, 231, 235);
        doc.line(14, yPos + 2, 196, yPos + 2);
        yPos += 10;
    });

    // Footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(9);
        doc.setTextColor(156, 163, 175);
        doc.text(`Page ${i} of ${pageCount}`, 105, 285, { align: 'center' });
        doc.text('Generated by Customer Management System', 105, 290, { align: 'center' });
    }

    doc.save(`${title}_Report_${new Date().toISOString().split('T')[0]}.pdf`);
};

// --- TRANSACTION DETAIL MODAL ---
function TransactionDetailModal({ isOpen, onClose, group, onAddTransaction, onDeleteTransaction }) {
    const [showAddForm, setShowAddForm] = useState(false);

    if (!isOpen || !group) return null;

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 4000,
            padding: '20px'
        }} onClick={onClose}>
            <div style={{
                background: 'white',
                borderRadius: '16px',
                width: '90%',
                maxWidth: '700px',
                maxHeight: '90vh',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
            }} onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    padding: '25px',
                    color: 'white'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 800 }}>{group.name}</h2>
                            {group.transactions[0]?.mobile && (
                                <p style={{ margin: '5px 0 0', fontSize: '14px', opacity: 0.9, display: 'flex', alignItems: 'center' }}>
                                    <Phone size={14} style={{ marginRight: '6px' }} />
                                    {group.transactions[0].mobile}
                                </p>
                            )}
                        </div>
                        <button onClick={onClose} style={{
                            background: 'rgba(255,255,255,0.2)',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'white',
                            borderRadius: '50%',
                            width: '40px',
                            height: '40px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <X size={24} />
                        </button>
                    </div>
                    <div style={{ marginTop: '15px', display: 'flex', gap: '30px' }}>
                        <div>
                            <p style={{ margin: 0, fontSize: '12px', opacity: 0.8 }}>TOTAL BALANCE</p>
                            <p style={{ margin: '5px 0 0', fontSize: '28px', fontWeight: 900 }}>
                                {formatCurrency(group.balance)}
                            </p>
                        </div>
                        <div>
                            <p style={{ margin: 0, fontSize: '12px', opacity: 0.8 }}>STATUS</p>
                            <p style={{ 
                                margin: '5px 0 0', 
                                fontSize: '16px', 
                                fontWeight: 700,
                                padding: '4px 12px',
                                background: 'rgba(255,255,255,0.2)',
                                borderRadius: '12px',
                                display: 'inline-block'
                            }}>
                                {group.balance >= 0 ? 'TO RECEIVE' : 'TO PAY'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Transactions List */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#374151' }}>
                            Transaction History ({group.transactions.length})
                        </h3>
                        <button 
                            onClick={() => setShowAddForm(!showAddForm)}
                            style={{
                                padding: '8px 16px',
                                background: '#3b82f6',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                fontSize: '14px'
                            }}
                        >
                            <Plus size={16} style={{ marginRight: '6px' }} />
                            Add Transaction
                        </button>
                    </div>

                    {showAddForm && (
                        <div style={{
                            background: '#f9fafb',
                            padding: '20px',
                            borderRadius: '12px',
                            marginBottom: '20px',
                            border: '2px dashed #d1d5db'
                        }}>
                            <QuickTransactionForm 
                                customerName={group.name}
                                customerMobile={group.transactions[0]?.mobile}
                                onSave={(data) => {
                                    onAddTransaction(data);
                                    setShowAddForm(false);
                                }}
                                onCancel={() => setShowAddForm(false)}
                            />
                        </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {[...group.transactions].reverse().map((tx, idx) => (
                            <div key={tx.id} style={{
                                background: '#ffffff',
                                border: '1px solid #e5e7eb',
                                borderRadius: '12px',
                                padding: '15px',
                                transition: 'all 0.2s',
                                boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                                            <span style={{
                                                padding: '4px 10px',
                                                borderRadius: '8px',
                                                fontSize: '12px',
                                                fontWeight: 700,
                                                background: tx.type === 'GIVE' ? '#fee2e2' : '#d1fae5',
                                                color: tx.type === 'GIVE' ? '#991b1b' : '#065f46'
                                            }}>
                                                {tx.type === 'GIVE' ? 'YOU GAVE' : 'YOU GOT'}
                                            </span>
                                            <p style={{ margin: 0, fontSize: '13px', color: '#6b7280' }}>
                                                {formatFullDate(tx.date)}
                                            </p>
                                        </div>
                                        {tx.notes && (
                                            <p style={{ margin: '8px 0 0', fontSize: '14px', color: '#4b5563' }}>
                                                📝 {tx.notes}
                                            </p>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                        <p style={{ 
                                            margin: 0, 
                                            fontSize: '20px', 
                                            fontWeight: 800,
                                            color: tx.type === 'GIVE' ? '#ef4444' : '#10b981'
                                        }}>
                                            {formatCurrency(tx.amount)}
                                        </p>
                                        <button
                                            onClick={() => onDeleteTransaction(tx.id)}
                                            style={{
                                                background: 'transparent',
                                                border: 'none',
                                                cursor: 'pointer',
                                                color: '#ef4444',
                                                padding: '6px',
                                                borderRadius: '6px',
                                                transition: 'background 0.2s'
                                            }}
                                            onMouseEnter={(e) => e.target.style.background = '#fee2e2'}
                                            onMouseLeave={(e) => e.target.style.background = 'transparent'}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- QUICK TRANSACTION FORM ---
function QuickTransactionForm({ customerName, customerMobile, onSave, onCancel }) {
    const [amount, setAmount] = useState("");
    const [type, setType] = useState("GIVE");
    const [notes, setNotes] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!amount) return alert("Please enter amount");
        onSave({
            name: customerName,
            mobile: customerMobile || "",
            amount: parseFloat(amount),
            type,
            notes,
            date: new Date().toISOString(),
            id: Date.now() + Math.random()
        });
    };

    return (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <select 
                value={type} 
                onChange={(e) => setType(e.target.value)}
                style={{
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: 600,
                    background: 'white'
                }}
            >
                <option value="GIVE">You Gave (Customer owes you)</option>
                <option value="GET">You Got (You owe supplier)</option>
            </select>
            <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount *"
                style={{
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px'
                }}
                required
                step="0.01"
            />
            <textarea 
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes (optional)"
                style={{
                    padding: '10px',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '14px',
                    resize: 'vertical',
                    minHeight: '60px',
                    fontFamily: 'inherit'
                }}
            />
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button 
                    type="button" 
                    onClick={onCancel}
                    style={{
                        padding: '10px 20px',
                        background: '#e5e7eb',
                        color: '#4b5563',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}
                >
                    Cancel
                </button>
                <button 
                    type="submit"
                    style={{
                        padding: '10px 20px',
                        background: '#10b981',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}
                >
                    Save Transaction
                </button>
            </div>
        </form>
    );
}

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
        } else {
            setName("");
            setMobile("");
            setAmount("");
            setType("GIVE");
            setNotes("");
        }
    }, [transaction]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name || !amount) return alert("Please fill required fields");
        onSave({ 
            id: transaction?.id || Date.now() + Math.random(), 
            name, 
            mobile,
            amount: parseFloat(amount), 
            type, 
            notes,
            date: transaction?.date || new Date().toISOString()
        });
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 2000
        }} onClick={onClose}>
            <div style={{
                background: 'white',
                padding: '30px',
                borderRadius: '16px',
                width: '450px',
                maxWidth: '90%',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)'
            }} onClick={(e) => e.stopPropagation()}>
                <h3 style={{
                    fontSize: '24px',
                    fontWeight: 800,
                    marginBottom: '20px',
                    color: '#1f2937'
                }}>{transaction ? "Edit" : "New"} Transaction</h3>
                <form onSubmit={handleSubmit} style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '15px'
                }}>
                    <select value={type} onChange={(e) => setType(e.target.value)} style={{
                        padding: '12px',
                        border: '2px solid #e5e7eb',
                        borderRadius: '10px',
                        fontSize: '15px',
                        background: '#f9fafb',
                        fontWeight: 600,
                        cursor: 'pointer'
                    }}>
                        <option value="GIVE">You Gave (Customer owes you)</option>
                        <option value="GET">You Got (You owe supplier)</option>
                    </select>
                    <input 
                        type="text" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        placeholder="Name *" 
                        style={{
                            padding: '12px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '15px'
                        }}
                        required 
                    />
                    <input 
                        type="tel" 
                        value={mobile} 
                        onChange={(e) => setMobile(e.target.value)} 
                        placeholder="Mobile Number (Optional)" 
                        style={{
                            padding: '12px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '15px'
                        }}
                        pattern="[0-9]{10}"
                        maxLength="10"
                    />
                    <input 
                        type="number" 
                        value={amount} 
                        onChange={(e) => setAmount(e.target.value)} 
                        placeholder="Amount *" 
                        style={{
                            padding: '12px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '15px'
                        }}
                        required 
                        step="0.01"
                    />
                    <textarea 
                        value={notes} 
                        onChange={(e) => setNotes(e.target.value)} 
                        placeholder="Notes (Optional)" 
                        style={{
                            padding: '12px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            fontSize: '15px',
                            resize: 'vertical',
                            minHeight: '90px',
                            fontFamily: 'inherit'
                        }}
                    />
                    <div style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: '10px',
                        marginTop: '10px'
                    }}>
                        <button type="button" onClick={onClose} style={{
                            padding: '12px 24px',
                            background: '#e5e7eb',
                            color: '#4b5563',
                            border: 'none',
                            borderRadius: '10px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontSize: '15px'
                        }}>Cancel</button>
                        <button type="submit" style={{
                            padding: '12px 24px',
                            background: '#10b981',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontSize: '15px'
                        }}>Save Transaction</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// --- REPORT MODAL ---
function ReportModal({ isOpen, onClose, data, title }) {
    if (!isOpen) return null;

    const totalGive = data.reduce((sum, item) => sum + (item.balance >= 0 ? item.balance : 0), 0);
    const totalGet = data.reduce((sum, item) => sum + (item.balance < 0 ? Math.abs(item.balance) : 0), 0);
    const netBalance = totalGive - totalGet;

    const downloadCSV = () => {
        let csv = "Name,Mobile,Balance,Status,Last Transaction\n";
        data.forEach(item => {
            const mobile = item.transactions[0]?.mobile || "N/A";
            csv += `${item.name},${mobile},${formatCurrency(Math.abs(item.balance))},${item.balance >= 0 ? 'GET' : 'GIVE'},${formatDateTime(item.latestDate)}\n`;
        });
        csv += `\nSummary\n`;
        csv += `Total to Receive,${formatCurrency(totalGive)}\n`;
        csv += `Total to Pay,${formatCurrency(totalGet)}\n`;
        csv += `Net Balance,${formatCurrency(Math.abs(netBalance))}\n`;

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title}_Report_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const downloadPDF = () => {
        generatePDF(data, title, { totalGive, totalGet, netBalance });
    };

    const shareWhatsApp = () => {
        let message = `📊 *${title} Report*\n`;
        message += `📅 Date: ${new Date().toLocaleDateString('en-IN')}\n\n`;
        
        data.forEach(item => {
            const mobile = item.transactions[0]?.mobile || "N/A";
            const emoji = item.balance >= 0 ? '🔴' : '🟢';
            message += `${emoji} *${item.name}*\n`;
            if (mobile !== "N/A") message += `   📱 ${mobile}\n`;
            message += `   💰 ${formatCurrency(Math.abs(item.balance))} (${item.balance >= 0 ? 'GET' : 'GIVE'})\n`;
            message += `   📆 ${formatDateTime(item.latestDate)}\n\n`;
        });

        message += `\n📈 *Summary*\n`;
        message += `Total to Receive: ${formatCurrency(totalGive)}\n`;
        message += `Total to Pay: ${formatCurrency(totalGet)}\n`;
        message += `Net Balance: ${formatCurrency(Math.abs(netBalance))}\n`;

        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    };

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 3000,
            padding: '20px'
        }} onClick={onClose}>
            <div style={{
                background: 'white',
                borderRadius: '20px',
                width: '90%',
                maxWidth: '1000px',
                maxHeight: '90vh',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
            }} onClick={(e) => e.stopPropagation()}>
                <div style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    padding: '25px 35px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <div>
                        <h2 style={{
                            margin: 0,
                            fontSize: '28px',
                            fontWeight: 900,
                            color: 'white'
                        }}>{title} Report</h2>
                        <p style={{ margin: '5px 0 0', color: 'rgba(255,255,255,0.9)', fontSize: '14px' }}>
                            Generated on {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                    </div>
                    <button onClick={onClose} style={{
                        background: 'rgba(255,255,255,0.2)',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'white',
                        borderRadius: '50%',
                        width: '42px',
                        height: '42px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'background 0.2s'
                    }}>
                        <X size={28} />
                    </button>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '20px',
                    padding: '25px 35px',
                    background: '#f9fafb',
                    borderBottom: '1px solid #e5e7eb'
                }}>
                    <div style={{ textAlign: 'center' }}>
                        <p style={{
                            margin: 0,
                            fontSize: '12px',
                            color: '#6b7280',
                            textTransform: 'uppercase',
                            fontWeight: 700,
                            letterSpacing: '1px'
                        }}>Total to Receive</p>
                        <p style={{
                            margin: '10px 0 0',
                            fontSize: '32px',
                            fontWeight: 900,
                            color: '#ef4444'
                        }}>
                            {formatCurrency(totalGive)}
                        </p>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <p style={{
                            margin: 0,
                            fontSize: '12px',
                            color: '#6b7280',
                            textTransform: 'uppercase',
                            fontWeight: 700,
                            letterSpacing: '1px'
                        }}>Total to Pay</p>
                        <p style={{
                            margin: '10px 0 0',
                            fontSize: '32px',
                            fontWeight: 900,
                            color: '#10b981'
                        }}>
                            {formatCurrency(totalGet)}
                        </p>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <p style={{
                            margin: 0,
                            fontSize: '12px',
                            color: '#6b7280',
                            textTransform: 'uppercase',
                            fontWeight: 700,
                            letterSpacing: '1px'
                        }}>Net Balance</p>
                        <p style={{
                            margin: '10px 0 0',
                            fontSize: '32px',
                            fontWeight: 900,
                            color: netBalance >= 0 ? '#ef4444' : '#10b981'
                        }}>
                            {formatCurrency(Math.abs(netBalance))}
                        </p>
                    </div>
                </div>

                <div style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '25px 35px'
                }}>
                    <table style={{
                        width: '100%',
                        borderCollapse: 'collapse'
                    }}>
                        <thead>
                            <tr style={{
                                background: '#f3f4f6',
                                position: 'sticky',
                                top: 0,
                                zIndex: 10
                            }}>
                                <th style={{
                                    padding: '15px',
                                    textAlign: 'left',
                                    fontSize: '13px',
                                    fontWeight: 800,
                                    color: '#374151',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                }}>Name</th>
                                <th style={{
                                    padding: '15px',
                                    textAlign: 'left',
                                    fontSize: '13px',
                                    fontWeight: 800,
                                    color: '#374151',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                }}>Mobile</th>
                                <th style={{
                                    padding: '15px',
                                    textAlign: 'left',
                                    fontSize: '13px',
                                    fontWeight: 800,
                                    color: '#374151',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                }}>Balance</th>
                                <th style={{
                                    padding: '15px',
                                    textAlign: 'left',
                                    fontSize: '13px',
                                    fontWeight: 800,
                                    color: '#374151',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                }}>Status</th>
                                <th style={{
                                    padding: '15px',
                                    textAlign: 'left',
                                    fontSize: '13px',
                                    fontWeight: 800,
                                    color: '#374151',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                }}>Last Transaction</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map(item => {
                                const mobile = item.transactions[0]?.mobile || "N/A";
                                return (
                                    <tr key={item.name} style={{
                                        borderBottom: '1px solid #e5e7eb',
                                        transition: 'background 0.2s'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'}
                                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <td style={{
                                            padding: '18px 15px',
                                            fontSize: '15px',
                                            fontWeight: 600,
                                            color: '#1f2937'
                                        }}>{item.name}</td>
                                        <td style={{
                                            padding: '18px 15px',
                                            fontSize: '15px',
                                            color: '#4b5563'
                                        }}>{mobile}</td>
                                        <td style={{
                                            padding: '18px 15px',
                                            fontSize: '17px',
                                            fontWeight: 800,
                                            color: item.balance >= 0 ? '#ef4444' : '#10b981'
                                        }}>
                                            {formatCurrency(Math.abs(item.balance))}
                                        </td>
                                        <td style={{ padding: '18px 15px' }}>
                                            <span style={{
                                                padding: '6px 14px',
                                                borderRadius: '16px',
                                                fontSize: '12px',
                                                fontWeight: 700,
                                                background: item.balance >= 0 ? '#fee2e2' : '#d1fae5',
                                                color: item.balance >= 0 ? '#991b1b' : '#065f46'
                                            }}>
                                                {item.balance >= 0 ? 'GET' : 'GIVE'}
                                            </span>
                                        </td>
                                        <td style={{
                                            padding: '18px 15px',
                                            fontSize: '14px',
                                            color: '#6b7280'
                                        }}>{formatDateTime(item.latestDate)}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <div style={{
                    padding: '20px 35px',
                    borderTop: '1px solid #e5e7eb',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '12px',
                    background: '#f9fafb',
                    flexWrap: 'wrap'
                }}>
                    <button onClick={downloadPDF} style={{
                        padding: '14px 24px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'background 0.2s',
                        fontSize: '15px'
                    }}>
                        <FileDown size={20} style={{ marginRight: '8px' }} />
                        Download PDF
                    </button>
                    <button onClick={downloadCSV} style={{
                        padding: '14px 24px',
                        background: '#10b981',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'background 0.2s',
                        fontSize: '15px'
                    }}>
                        <Download size={20} style={{ marginRight: '8px' }} />
                        Download CSV
                    </button>
                    <button onClick={shareWhatsApp} style={{
                        padding: '14px 24px',
                        background: '#25D366',
                        color: 'white',
                        border: 'none',
                        borderRadius: '10px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'background 0.2s',
                        fontSize: '15px'
                    }}>
                        <Share2 size={20} style={{ marginRight: '8px' }} />
                        Share WhatsApp
                    </button>
                </div>
            </div>
        </div>
    );
}

// --- MAIN CUSTOMERS COMPONENT ---
function Customers({ customerTransactions, addCustomerCredit, updateCustomerCredit, deleteTransaction }) {
    const [currentTab, setCurrentTab] = useState("customers");
    const [searchTerm, setSearchTerm] = useState("");
    const [searchBy, setSearchBy] = useState("name");
    const [sortKey, setSortKey] = useState("latest");
    const [filterBy, setFilterBy] = useState("all");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isReportOpen, setIsReportOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);

    const groupedTransactions = useMemo(() => {
        const groups = {};
        customerTransactions.forEach(tx => {
            if (!groups[tx.name]) {
                groups[tx.name] = { 
                    name: tx.name, 
                    transactions: [], 
                    balance: 0 
                };
            }
            groups[tx.name].transactions.push(tx);
            groups[tx.name].balance += tx.type === 'GIVE' ? tx.amount : -tx.amount;
        });
        return Object.values(groups).map(g => ({
            ...g,
            latestDate: Math.max(...g.transactions.map(t => new Date(t.date).getTime()))
        }));
    }, [customerTransactions]);

    const filteredAndSortedGroups = useMemo(() => {
        let list = groupedTransactions.filter(group => {
            const isCustomer = group.balance >= 0;
            
            if (currentTab === 'customers' && !isCustomer) return false;
            if (currentTab === 'suppliers' && isCustomer) return false;
            
            if (searchTerm) {
                if (searchBy === 'name') {
                    if (!group.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
                } else if (searchBy === 'mobile') {
                    const hasMobile = group.transactions.some(tx => 
                        tx.mobile && tx.mobile.includes(searchTerm)
                    );
                    if (!hasMobile) return false;
                }
            }

            if (filterBy === "pending" && Math.abs(group.balance) === 0) return false;
            if (filterBy === "settled" && Math.abs(group.balance) !== 0) return false;

            return true;
        });

        list.sort((a, b) => {
            if (sortKey === 'name') return a.name.localeCompare(b.name);
            if (sortKey === 'amount') return Math.abs(b.balance) - Math.abs(a.balance);
            return b.latestDate - a.latestDate;
        });
        return list;
    }, [groupedTransactions, currentTab, searchTerm, searchBy, sortKey, filterBy]);

    const statistics = useMemo(() => {
        const customers = groupedTransactions.filter(g => g.balance >= 0);
        const suppliers = groupedTransactions.filter(g => g.balance < 0);
        
        return {
            totalCustomers: customers.length,
            totalSuppliers: suppliers.length,
            totalReceivable: customers.reduce((sum, g) => sum + g.balance, 0),
            totalPayable: suppliers.reduce((sum, g) => sum + Math.abs(g.balance), 0),
            netBalance: customers.reduce((sum, g) => sum + g.balance, 0) - suppliers.reduce((sum, g) => sum + Math.abs(g.balance), 0)
        };
    }, [groupedTransactions]);

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const results = parseCSVData(event.target.result);
                results.forEach(res => addCustomerCredit(res));
                alert(`✅ Successfully imported ${results.length} transactions!`);
                e.target.value = '';
            } catch (err) {
                alert("❌ Error parsing CSV. Please check the format and try again.");
            }
        };
        reader.readAsText(file);
    };

    const handleRowClick = (group) => {
        setSelectedGroup(group);
        setShowDetailModal(true);
    };

    return (
        <div style={{
            padding: '20px',
            background: '#ffffff',
            borderRadius: '16px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
        }}>
            {/* Statistics Dashboard */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '20px',
                marginBottom: '30px'
            }}>
                <div style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    padding: '20px',
                    borderRadius: '16px',
                    color: 'white'
                }}>
                    <p style={{ margin: 0, fontSize: '13px', opacity: 0.9, fontWeight: 600 }}>TOTAL CUSTOMERS</p>
                    <p style={{ margin: '10px 0 0', fontSize: '32px', fontWeight: 900 }}>{statistics.totalCustomers}</p>
                </div>
                <div style={{
                    background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    padding: '20px',
                    borderRadius: '16px',
                    color: 'white'
                }}>
                    <p style={{ margin: 0, fontSize: '13px', opacity: 0.9, fontWeight: 600 }}>TO RECEIVE</p>
                    <p style={{ margin: '10px 0 0', fontSize: '32px', fontWeight: 900 }}>{formatCurrency(statistics.totalReceivable)}</p>
                </div>
                <div style={{
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    padding: '20px',
                    borderRadius: '16px',
                    color: 'white'
                }}>
                    <p style={{ margin: 0, fontSize: '13px', opacity: 0.9, fontWeight: 600 }}>TO PAY</p>
                    <p style={{ margin: '10px 0 0', fontSize: '32px', fontWeight: 900 }}>{formatCurrency(statistics.totalPayable)}</p>
                </div>
                <div style={{
                    background: statistics.netBalance >= 0 
                        ? 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' 
                        : 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
                    padding: '20px',
                    borderRadius: '16px',
                    color: 'white'
                }}>
                    <p style={{ margin: 0, fontSize: '13px', opacity: 0.9, fontWeight: 600 }}>NET BALANCE</p>
                    <p style={{ margin: '10px 0 0', fontSize: '32px', fontWeight: 900 }}>{formatCurrency(Math.abs(statistics.netBalance))}</p>
                </div>
            </div>

            {/* Tabs */}
            <div style={{
                display: 'flex',
                marginBottom: '25px',
                borderBottom: '3px solid #e5e7eb',
                gap: '5px'
            }}>
                <button 
                    onClick={() => setCurrentTab('customers')} 
                    style={{
                        padding: '12px 24px',
                        border: 'none',
                        background: currentTab === 'customers' ? '#667eea' : 'transparent',
                        color: currentTab === 'customers' ? 'white' : '#6b7280',
                        fontSize: '16px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        borderRadius: '10px 10px 0 0',
                        transition: 'all 0.2s'
                    }}
                >
                    👥 Customers ({statistics.totalCustomers})
                </button>
                <button 
                    onClick={() => setCurrentTab('suppliers')} 
                    style={{
                        padding: '12px 24px',
                        border: 'none',
                        background: currentTab === 'suppliers' ? '#667eea' : 'transparent',
                        color: currentTab === 'suppliers' ? 'white' : '#6b7280',
                        fontSize: '16px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        borderRadius: '10px 10px 0 0',
                        transition: 'all 0.2s'
                    }}
                >
                    🏭 Suppliers ({statistics.totalSuppliers})
                </button>
            </div>

            {/* Controls */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '15px',
                marginBottom: '25px',
                flexWrap: 'wrap'
            }}>
                <div style={{
                    display: 'flex',
                    gap: '10px',
                    flexGrow: 1,
                    maxWidth: '600px'
                }}>
                    <select 
                        style={{
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            background: 'white',
                            color: '#4b5563',
                            fontWeight: 600,
                            cursor: 'pointer',
                            fontSize: '14px',
                            minWidth: '180px'
                        }}
                        value={searchBy} 
                        onChange={(e) => setSearchBy(e.target.value)}
                    >
                        <option value="name">🔍 Search by Name</option>
                        <option value="mobile">📱 Search by Mobile</option>
                    </select>
                    <div style={{
                        flexGrow: 1,
                        display: 'flex',
                        alignItems: 'center',
                        padding: '10px 15px',
                        border: '2px solid #e5e7eb',
                        borderRadius: '10px',
                        background: '#f9fafb'
                    }}>
                        <Search size={20} color="#9ca3af" />
                        <input 
                            style={{
                                border: 'none',
                                outline: 'none',
                                flexGrow: 1,
                                marginLeft: '10px',
                                background: 'transparent',
                                fontSize: '15px',
                                fontWeight: 500
                            }}
                            placeholder={searchBy === 'name' ? "Search by name..." : "Search by mobile..."} 
                            value={searchTerm} 
                            onChange={(e) => setSearchTerm(e.target.value)}
                            type={searchBy === 'mobile' ? 'tel' : 'text'}
                        />
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <select 
                        style={{
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            background: 'white',
                            color: '#4b5563',
                            fontWeight: 600,
                            cursor: 'pointer',
                            fontSize: '14px'
                        }}
                        value={filterBy} 
                        onChange={(e) => setFilterBy(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending Only</option>
                        <option value="settled">Settled Only</option>
                    </select>

                    <select 
                        style={{
                            padding: '12px 16px',
                            border: '2px solid #e5e7eb',
                            borderRadius: '10px',
                            background: 'white',
                            color: '#4b5563',
                            fontWeight: 600,
                            cursor: 'pointer',
                            fontSize: '14px'
                        }}
                        value={sortKey} 
                        onChange={(e) => setSortKey(e.target.value)}
                    >
                        <option value="latest">📅 Latest First</option>
                        <option value="amount">💰 Amount High-Low</option>
                        <option value="name">🔤 Name A-Z</option>
                    </select>
                </div>
            </div>

            {/* List Container */}
            <div style={{
                minHeight: '300px',
                maxHeight: '500px',
                overflowY: 'auto',
                marginBottom: '25px',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                background: '#fafafa'
            }}>
                {filteredAndSortedGroups.length > 0 ? (
                    filteredAndSortedGroups.map(group => {
                        const mobile = group.transactions[0]?.mobile;
                        return (
                            <div 
                                key={group.name} 
                                onClick={() => handleRowClick(group)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '18px 20px',
                                    borderBottom: '1px solid #e5e7eb',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    background: 'white'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = '#f0f4ff';
                                    e.currentTarget.style.transform = 'translateX(4px)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'white';
                                    e.currentTarget.style.transform = 'translateX(0)';
                                }}
                            >
                                <div style={{
                                    width: '50px',
                                    height: '50px',
                                    borderRadius: '50%',
                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                    color: 'white',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    fontWeight: 800,
                                    fontSize: '20px',
                                    marginRight: '18px',
                                    minWidth: '50px',
                                    boxShadow: '0 4px 10px rgba(102, 126, 234, 0.3)'
                                }}>{group.name[0].toUpperCase()}</div>
                                <div style={{ flex: 1.5 }}>
                                    <p style={{
                                        margin: 0,
                                        fontSize: '17px',
                                        fontWeight: 700,
                                        color: '#1f2937'
                                    }}>{group.name}</p>
                                    {mobile && (
                                        <p style={{
                                            margin: '4px 0',
                                            fontSize: '14px',
                                            color: '#6b7280',
                                            display: 'flex',
                                            alignItems: 'center'
                                        }}>
                                            <Phone size={13} style={{ marginRight: '5px' }} />
                                            {mobile}
                                        </p>
                                    )}
                                    <p style={{
                                        margin: 0,
                                        fontSize: '13px',
                                        color: '#9ca3af',
                                        marginTop: '4px'
                                    }}>{formatDateTime(group.latestDate)} • {group.transactions.length} transaction{group.transactions.length > 1 ? 's' : ''}</p>
                                </div>
                                <div style={{
                                    flex: 1,
                                    display: 'flex',
                                    justifyContent: 'flex-end',
                                    alignItems: 'center',
                                    textAlign: 'right',
                                    gap: '15px'
                                }}>
                                    <div>
                                        <p style={{
                                            margin: 0,
                                            fontSize: '20px',
                                            fontWeight: 900,
                                            color: group.balance >= 0 ? '#ef4444' : '#10b981'
                                        }}>
                                            {formatCurrency(group.balance)}
                                        </p>
                                        <p style={{
                                            margin: '4px 0 0',
                                            fontSize: '13px',
                                            fontWeight: 700,
                                            color: '#6b7280'
                                        }}>{group.balance >= 0 ? 'TO RECEIVE' : 'TO PAY'}</p>
                                    </div>
                                    <ChevronRight size={24} color="#9ca3af" />
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <div style={{
                        textAlign: 'center',
                        color: '#9ca3af',
                        padding: '60px 20px',
                        fontSize: '16px'
                    }}>
                        <AlertCircle size={48} style={{ margin: '0 auto 15px', opacity: 0.5 }} />
                        <p style={{ margin: 0, fontWeight: 600 }}>No records found</p>
                        <p style={{ margin: '5px 0 0', fontSize: '14px' }}>Try adjusting your search or filters</p>
                    </div>
                )}
            </div>

            {/* Footer Actions */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '15px',
                flexWrap: 'wrap'
            }}>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button onClick={downloadSampleCSV} style={{
                        padding: '14px 20px',
                        background: 'white',
                        border: '2px solid #e5e7eb',
                        borderRadius: '10px',
                        color: '#4b5563',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'all 0.2s',
                        fontSize: '15px'
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.background = '#f9fafb';
                        e.target.style.borderColor = '#9ca3af';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.background = 'white';
                        e.target.style.borderColor = '#e5e7eb';
                    }}>
                        <Download size={18} style={{ marginRight: '8px' }} /> 
                        Sample CSV
                    </button>
                    <label style={{
                        padding: '14px 20px',
                        background: 'white',
                        border: '2px solid #e5e7eb',
                        borderRadius: '10px',
                        color: '#4b5563',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        transition: 'all 0.2s',
                        fontSize: '15px'
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.background = '#f9fafb';
                        e.target.style.borderColor = '#9ca3af';
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.background = 'white';
                        e.target.style.borderColor = '#e5e7eb';
                    }}>
                        <Upload size={18} style={{ marginRight: '8px' }} /> 
                        Bulk Upload
                        <input 
                            type="file" 
                            accept=".csv" 
                            style={{ display: 'none' }} 
                            onChange={handleFileUpload} 
                        />
                    </label>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button 
                        onClick={() => setIsReportOpen(true)} 
                        style={{
                            padding: '14px 22px',
                            background: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            transition: 'transform 0.2s',
                            fontSize: '15px',
                            boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)',
                            opacity: filteredAndSortedGroups.length === 0 ? 0.5 : 1
                        }}
                        disabled={filteredAndSortedGroups.length === 0}
                        onMouseEnter={(e) => !e.target.disabled && (e.target.style.transform = 'translateY(-2px)')}
                        onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                    >
                        <Eye size={18} style={{ marginRight: '8px' }} /> 
                        View Report
                    </button>
                    <button 
                        onClick={() => {
                            setEditingTransaction(null); 
                            setIsModalOpen(true);
                        }} 
                        style={{
                            padding: '14px 26px',
                            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '10px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            transition: 'transform 0.2s',
                            fontSize: '15px',
                            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                        }}
                        onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
                        onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
                    >
                        <Plus size={20} style={{ marginRight: '8px' }} /> 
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

            <ReportModal
                isOpen={isReportOpen}
                onClose={() => setIsReportOpen(false)}
                data={filteredAndSortedGroups}
                title={currentTab === 'customers' ? 'Customers' : 'Suppliers'}
            />

            <TransactionDetailModal
                isOpen={showDetailModal}
                onClose={() => setShowDetailModal(false)}
                group={selectedGroup}
                onAddTransaction={(data) => {
                    addCustomerCredit(data);
                    setSelectedGroup({
                        ...selectedGroup,
                        transactions: [...selectedGroup.transactions, data],
                        balance: selectedGroup.balance + (data.type === 'GIVE' ? data.amount : -data.amount)
                    });
                }}
                onDeleteTransaction={(txId) => {
                    if (confirm('Are you sure you want to delete this transaction?')) {
                        deleteTransaction(txId);
                        const updatedTxs = selectedGroup.transactions.filter(tx => tx.id !== txId);
                        if (updatedTxs.length === 0) {
                            setShowDetailModal(false);
                        } else {
                            const newBalance = updatedTxs.reduce((sum, tx) => 
                                sum + (tx.type === 'GIVE' ? tx.amount : -tx.amount), 0
                            );
                            setSelectedGroup({
                                ...selectedGroup,
                                transactions: updatedTxs,
                                balance: newBalance
                            });
                        }
                    }
                }}
            />
        </div>
    );
}

// Demo App Component
export default function App() {
    const [transactions, setTransactions] = useState(() => loadFromLocalStorage());

    // Save to localStorage whenever transactions change
    useEffect(() => {
        saveToLocalStorage(transactions);
    }, [transactions]);

    const addTransaction = (data) => {
        setTransactions([...transactions, { ...data, id: Date.now() + Math.random(), date: data.date || new Date().toISOString() }]);
    };

    const deleteTransaction = (id) => {
        setTransactions(transactions.filter(tx => tx.id !== id));
    };

    return (
        <>
            <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
            <div style={{ 
                padding: '30px', 
                background: '#f5f5f5', 
                minHeight: '100vh', 
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' 
            }}>
                <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                    <div style={{
                        textAlign: 'center',
                        marginBottom: '30px',
                        background: 'white',
                        padding: '30px',
                        borderRadius: '16px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                    }}>
                        <h1 style={{ 
                            fontSize: '36px', 
                            fontWeight: 900, 
                            marginBottom: '10px', 
                            color: '#1f2937',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text'
                        }}>
                            💼 Customer & Supplier Management
                        </h1>
                        <p style={{ 
                            color: '#6b7280', 
                            marginBottom: '0',
                            fontSize: '16px',
                            fontWeight: 500
                        }}>
                            Manage your business relationships efficiently • Data stored locally for 1 year
                        </p>
                    </div>
                    <Customers 
                        customerTransactions={transactions}
                        addCustomerCredit={addTransaction}
                        updateCustomerCredit={() => {}}
                        deleteTransaction={deleteTransaction}
                    />
                </div>
            </div>
        </>
    );
}