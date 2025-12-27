import React, { useState, useEffect } from "react";
import { Home, User, PlusCircle, BarChart2, Settings, TrendingUp, Wallet, CreditCard, Calendar, Search, Filter, Download, Bell, ChevronRight, Tag, Receipt, DollarSign } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, XAxis, YAxis, CartesianGrid, Bar, LineChart, Line, Legend, Area, AreaChart } from "recharts";

export default function ExpenseTrackerApp() {
  const [activePage, setActivePage] = useState("dashboard");
  const [darkMode, setDarkMode] = useState(false);
  const [expenses, setExpenses] = useState([
    { id: 1, category: "Food", amount: 250, date: "2025-11-05", note: "Lunch at restaurant", type: "expense" },
    { id: 2, category: "Transport", amount: 120, date: "2025-11-05", note: "Uber ride", type: "expense" },
    { id: 3, category: "Shopping", amount: 1500, date: "2025-11-04", note: "New shoes", type: "expense" },
    { id: 4, category: "Bills", amount: 800, date: "2025-11-03", note: "Electricity bill", type: "expense" },
    { id: 5, category: "Food", amount: 180, date: "2025-11-03", note: "Groceries", type: "expense" },
    { id: 6, category: "Income", amount: 50000, date: "2025-11-01", note: "Monthly salary", type: "income" },
  ]);
  const [budget, setBudget] = useState(15000);

  const addExpense = (expense) => {
    setExpenses([...expenses, { ...expense, id: Date.now() }]);
  };

  const deleteExpense = (id) => {
    setExpenses(expenses.filter(exp => exp.id !== id));
  };

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <DashboardPage expenses={expenses} budget={budget} darkMode={darkMode} />;
      case "transactions":
        return <TransactionsPage expenses={expenses} deleteExpense={deleteExpense} darkMode={darkMode} />;
      case "add":
        return <AddExpensePage addExpense={addExpense} darkMode={darkMode} />;
      case "reports":
        return <ReportsPage expenses={expenses} darkMode={darkMode} />;
      case "budget":
        return <BudgetPage expenses={expenses} budget={budget} setBudget={setBudget} darkMode={darkMode} />;
      case "profile":
        return <ProfilePage expenses={expenses} darkMode={darkMode} />;
      case "settings":
        return <SettingsPage darkMode={darkMode} setDarkMode={setDarkMode} />;
      default:
        return <DashboardPage expenses={expenses} budget={budget} darkMode={darkMode} />;
    }
  };

  return (
    <div className={`flex min-h-screen ${darkMode ? 'bg-gray-900 text-white' : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 text-gray-900'} transition-all duration-300`}>
      <aside className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white shadow-xl'} w-64 flex flex-col p-6 border-r`}>
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
            <Wallet className="text-white" size={24} />
          </div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">FinTrack</h2>
        </div>
        <nav className="space-y-2 flex-1">
          <NavItem icon={<Home size={20} />} text="Dashboard" active={activePage === "dashboard"} onClick={() => setActivePage("dashboard")} darkMode={darkMode} />
          <NavItem icon={<Receipt size={20} />} text="Transactions" active={activePage === "transactions"} onClick={() => setActivePage("transactions")} darkMode={darkMode} />
          <NavItem icon={<PlusCircle size={20} />} text="Add Expense" active={activePage === "add"} onClick={() => setActivePage("add")} darkMode={darkMode} />
          <NavItem icon={<BarChart2 size={20} />} text="Reports" active={activePage === "reports"} onClick={() => setActivePage("reports")} darkMode={darkMode} />
          <NavItem icon={<TrendingUp size={20} />} text="Budget" active={activePage === "budget"} onClick={() => setActivePage("budget")} darkMode={darkMode} />
          <NavItem icon={<User size={20} />} text="Profile" active={activePage === "profile"} onClick={() => setActivePage("profile")} darkMode={darkMode} />
          <NavItem icon={<Settings size={20} />} text="Settings" active={activePage === "settings"} onClick={() => setActivePage("settings")} darkMode={darkMode} />
        </nav>
        <div className={`mt-auto pt-6 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">M</div>
            <div className="flex-1">
              <p className="font-medium text-sm">Mahendiran</p>
              <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Premium User</p>
            </div>
          </div>
          <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>© 2025 FinTrack Pro</div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <header className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white shadow-sm'} border-b p-6 sticky top-0 z-10 backdrop-blur-lg bg-opacity-90`}>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">{activePage.charAt(0).toUpperCase() + activePage.slice(1)}</h1>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button className={`p-2 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition relative`}>
                <Bell size={20} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <button className={`px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition flex items-center gap-2`}>
                <Download size={16} />
                Export
              </button>
            </div>
          </div>
        </header>
        <div className="p-8">{renderPage()}</div>
      </main>
    </div>
  );
}

function NavItem({ icon, text, active, onClick, darkMode }) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 cursor-pointer p-3 rounded-xl transition-all duration-200 ${
        active 
          ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg scale-105" 
          : `${darkMode ? 'text-gray-400 hover:bg-gray-700' : 'text-gray-600 hover:bg-gray-100'} hover:scale-102`
      }`}
    >
      {icon}
      <span className="font-medium">{text}</span>
      {active && <ChevronRight className="ml-auto" size={16} />}
    </div>
  );
}

function StatsCard({ title, amount, icon, color, darkMode, trend }) {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600'
  };

  return (
    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6 border ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
      <div className="flex justify-between items-start mb-4">
        <div className={`w-12 h-12 bg-gradient-to-br ${colorClasses[color]} rounded-xl flex items-center justify-center text-white`}>
          {icon}
        </div>
        <span className={`text-sm font-semibold ${trend.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>{trend}</span>
      </div>
      <h3 className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-1`}>{title}</h3>
      <p className="text-2xl font-bold">{amount}</p>
    </div>
  );
}

function DashboardPage({ expenses, budget, darkMode }) {
  const today = new Date().toISOString().split('T')[0];
  const todayExpenses = expenses.filter(e => e.date === today && e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
  
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  const weekExpenses = expenses.filter(e => new Date(e.date) >= weekStart && e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
  
  const monthStart = new Date();
  monthStart.setDate(1);
  const monthExpenses = expenses.filter(e => new Date(e.date) >= monthStart && e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
  
  const totalIncome = expenses.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
  const totalExpenses = expenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);

  const categoryData = expenses
    .filter(e => e.type === 'expense')
    .reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {});
  
  const pieData = Object.entries(categoryData).map(([name, value]) => ({ name, value }));
  
  const COLORS = ["#4F46E5", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"];

  const recentExpenses = expenses
    .filter(e => e.type === 'expense')
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Today's Expenses" 
          amount={`₹${todayExpenses.toLocaleString()}`} 
          icon={<Calendar />}
          color="blue"
          darkMode={darkMode}
          trend="+12%"
        />
        <StatsCard 
          title="This Week" 
          amount={`₹${weekExpenses.toLocaleString()}`} 
          icon={<TrendingUp />}
          color="green"
          darkMode={darkMode}
          trend="+8%"
        />
        <StatsCard 
          title="This Month" 
          amount={`₹${monthExpenses.toLocaleString()}`} 
          icon={<Wallet />}
          color="purple"
          darkMode={darkMode}
          trend="-5%"
        />
        <StatsCard 
          title="Total Balance" 
          amount={`₹${(totalIncome - totalExpenses).toLocaleString()}`} 
          icon={<DollarSign />}
          color="orange"
          darkMode={darkMode}
          trend="+15%"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-2 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6 border ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Tag size={20} className="text-blue-600" />
            Expenses by Category
          </h2>
          <div className="h-80">
            <ResponsiveContainer>
              <PieChart>
                <Pie 
                  data={pieData} 
                  cx="50%" 
                  cy="50%" 
                  outerRadius={120} 
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6 border ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Receipt size={20} className="text-purple-600" />
            Recent Transactions
          </h2>
          <div className="space-y-3">
            {recentExpenses.map(expense => (
              <div key={expense.id} className={`flex justify-between items-center p-3 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-50'} hover:scale-102 transition`}>
                <div>
                  <p className="font-medium">{expense.category}</p>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{expense.note}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-red-500">-₹{expense.amount}</p>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{new Date(expense.date).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={`${darkMode ? 'bg-gradient-to-r from-blue-900 to-purple-900' : 'bg-gradient-to-r from-blue-600 to-purple-600'} rounded-2xl shadow-xl p-8 text-white`}>
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-bold mb-2">Budget Status</h3>
            <p className="opacity-90">You've spent {((monthExpenses / budget) * 100).toFixed(1)}% of your monthly budget</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold">₹{(budget - monthExpenses).toLocaleString()}</p>
            <p className="opacity-90">Remaining</p>
          </div>
        </div>
        <div className="mt-6 bg-white bg-opacity-20 rounded-full h-4 overflow-hidden">
          <div 
            className="h-full bg-white rounded-full transition-all duration-500" 
            style={{ width: `${Math.min((monthExpenses / budget) * 100, 100)}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}

function TransactionsPage({ expenses, deleteExpense, darkMode }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  const filteredExpenses = expenses
    .filter(e => filterCategory === "all" || e.category === filterCategory || e.type === filterCategory)
    .filter(e => e.note.toLowerCase().includes(searchTerm.toLowerCase()) || e.category.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <div className={`flex-1 flex items-center gap-3 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-3 shadow`}>
          <Search size={20} className={darkMode ? 'text-gray-400' : 'text-gray-500'} />
          <input 
            type="text" 
            placeholder="Search transactions..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`flex-1 bg-transparent outline-none ${darkMode ? 'text-white' : 'text-gray-900'}`}
          />
        </div>
        <select 
          value={filterCategory} 
          onChange={(e) => setFilterCategory(e.target.value)}
          className={`${darkMode ? 'bg-gray-800 text-white' : 'bg-white'} rounded-xl px-4 py-3 shadow outline-none cursor-pointer`}
        >
          <option value="all">All Categories</option>
          <option value="Food">Food</option>
          <option value="Transport">Transport</option>
          <option value="Shopping">Shopping</option>
          <option value="Bills">Bills</option>
          <option value="income">Income</option>
        </select>
      </div>

      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl overflow-hidden`}>
        <table className="w-full">
          <thead className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <tr>
              <th className="text-left p-4 font-semibold">Date</th>
              <th className="text-left p-4 font-semibold">Category</th>
              <th className="text-left p-4 font-semibold">Description</th>
              <th className="text-right p-4 font-semibold">Amount</th>
              <th className="text-right p-4 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredExpenses.map(expense => (
              <tr key={expense.id} className={`border-t ${darkMode ? 'border-gray-700 hover:bg-gray-700' : 'border-gray-100 hover:bg-gray-50'} transition`}>
                <td className="p-4">{new Date(expense.date).toLocaleDateString()}</td>
                <td className="p-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    expense.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {expense.category}
                  </span>
                </td>
                <td className="p-4">{expense.note}</td>
                <td className={`p-4 text-right font-bold ${expense.type === 'income' ? 'text-green-500' : 'text-red-500'}`}>
                  {expense.type === 'income' ? '+' : '-'}₹{expense.amount.toLocaleString()}
                </td>
                <td className="p-4 text-right">
                  <button 
                    onClick={() => deleteExpense(expense.id)}
                    className={`px-3 py-1 rounded-lg ${darkMode ? 'bg-red-900 hover:bg-red-800' : 'bg-red-100 hover:bg-red-200'} text-red-600 text-sm transition`}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AddExpensePage({ addExpense, darkMode }) {
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (category && amount && date) {
      addExpense({ type, category, amount: parseFloat(amount), date, note });
      setCategory(""); 
      setAmount(""); 
      setNote(""); 
      setDate(new Date().toISOString().split('T')[0]);
      alert(`${type === 'expense' ? 'Expense' : 'Income'} Added Successfully!`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-8`}>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex gap-4 mb-6">
            <button
              type="button"
              onClick={() => setType("expense")}
              className={`flex-1 py-3 rounded-xl font-semibold transition ${
                type === "expense" 
                  ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg' 
                  : `${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType("income")}
              className={`flex-1 py-3 rounded-xl font-semibold transition ${
                type === "income" 
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg' 
                  : `${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`
              }`}
            >
              Income
            </button>
          </div>

          <div>
            <label className={`block mb-2 font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Category</label>
            <select 
              value={category} 
              onChange={(e)=>setCategory(e.target.value)} 
              required
              className={`w-full ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-200'} border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition`}
            >
              <option value="">Select Category</option>
              {type === "expense" ? (
                <>
                  <option>Food</option>
                  <option>Transport</option>
                  <option>Shopping</option>
                  <option>Bills</option>
                  <option>Entertainment</option>
                  <option>Health</option>
                  <option>Other</option>
                </>
              ) : (
                <>
                  <option>Salary</option>
                  <option>Freelance</option>
                  <option>Investment</option>
                  <option>Other</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className={`block mb-2 font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Amount (₹)</label>
            <input 
              type="number" 
              value={amount} 
              onChange={(e)=>setAmount(e.target.value)} 
              required
              placeholder="0.00"
              className={`w-full ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-200'} border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition`}
            />
          </div>

          <div>
            <label className={`block mb-2 font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Date</label>
            <input 
              type="date" 
              value={date} 
              onChange={(e)=>setDate(e.target.value)} 
              required
              className={`w-full ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-200'} border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition`}
            />
          </div>

          <div>
            <label className={`block mb-2 font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Note</label>
            <textarea 
              value={note} 
              onChange={(e)=>setNote(e.target.value)} 
              placeholder="Add a description..."
              rows="3"
              className={`w-full ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-200'} border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition resize-none`}
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-semibold hover:shadow-xl transition transform hover:scale-105"
          >
            Add {type === 'expense' ? 'Expense' : 'Income'}
          </button>
        </form>
      </div>
    </div>
  );
}

function ReportsPage({ expenses, darkMode }) {
  const expenseData = expenses.filter(e => e.type === 'expense');
  
  const categoryData = expenseData.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});
  
  const pieData = Object.entries(categoryData).map(([name, value]) => ({ name, value }));
  
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    return date.toISOString().split('T')[0];
  });
  
  const dailyExpenses = last30Days.map(date => ({
    date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    expenses: expenseData.filter(e => e.date === date).reduce((sum, e) => sum + e.amount, 0),
    income: expenses.filter(e => e.date === date && e.type === 'income').reduce((sum, e) => sum + e.amount, 0)
  }));

  const COLORS = ["#4F46E5", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6`}>
          <h2 className="text-xl font-semibold mb-4">Expense Distribution</h2>
          <div className="h-80">
            <ResponsiveContainer>
              <PieChart>
                <Pie 
                  data={pieData} 
                  cx="50%" 
                  cy="50%" 
                  outerRadius={110} 
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6`}>
          <h2 className="text-xl font-semibold mb-4">Category Breakdown</h2>
          <div className="space-y-4">
            {pieData.map((item, index) => (
              <div key={item.name}>
                <div className="flex justify-between mb-2">
                  <span className="font-medium">{item.name}</span>
                  <span className="font-bold">₹{item.value.toLocaleString()}</span>
                </div>
                <div className={`h-3 ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} rounded-full overflow-hidden`}>
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${(item.value / pieData.reduce((sum, d) => sum + d.value, 0)) * 100}%`,
                      backgroundColor: COLORS[index % COLORS.length]
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6`}>
        <h2 className="text-xl font-semibold mb-4">30-Day Trend</h2>
        <div className="h-80">
          <ResponsiveContainer>
            <AreaChart data={dailyExpenses}>
              <defs>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#374151' : '#e5e7eb'} />
              <XAxis dataKey="date" stroke={darkMode ? '#9CA3AF' : '#6B7280'} />
              <YAxis stroke={darkMode ? '#9CA3AF' : '#6B7280'} />
              <Tooltip contentStyle={{ backgroundColor: darkMode ? '#1F2937' : '#fff', borderColor: darkMode ? '#374151' : '#e5e7eb' }} />
              <Legend />
              <Area type="monotone" dataKey="expenses" stroke="#EF4444" fillOpacity={1} fill="url(#colorExpenses)" />
              <Area type="monotone" dataKey="income" stroke="#10B981" fillOpacity={1} fill="url(#colorIncome)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function ProfilePage({ expenses, darkMode }) {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: "Mahendiran",
    email: "mahendiran@example.com",
    phone: "+91 98765 43210",
    location: "Chennai, India",
    joinDate: "January 2025",
    bio: "Finance enthusiast and budget tracker advocate"
  });
  const [editForm, setEditForm] = useState(profile);

  const totalExpenses = expenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
  const totalIncome = expenses.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
  const transactionCount = expenses.length;

  const handleSave = () => {
    setProfile(editForm);
    setIsEditing(false);
    alert('Profile updated successfully!');
  };

  const handleCancel = () => {
    setEditForm(profile);
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      <div className={`${darkMode ? 'bg-gradient-to-r from-blue-900 to-purple-900' : 'bg-gradient-to-r from-blue-600 to-purple-600'} rounded-2xl shadow-xl p-8 text-white`}>
        <div className="flex items-start gap-6">
          <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-4xl font-bold border-4 border-white shadow-lg">
            {profile.name.charAt(0)}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{profile.name}</h1>
            <p className="opacity-90 mb-1">{profile.email}</p>
            <p className="opacity-75 text-sm">{profile.phone}</p>
            <div className="flex gap-4 mt-4">
              <span className="px-4 py-1 bg-white bg-opacity-20 rounded-full text-sm backdrop-blur">Premium Member</span>
              <span className="px-4 py-1 bg-white bg-opacity-20 rounded-full text-sm backdrop-blur">Verified</span>
            </div>
          </div>
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className="px-6 py-2 bg-white text-blue-600 rounded-lg font-semibold hover:shadow-lg transition"
          >
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6 border ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center text-white">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Expenses</p>
              <p className="text-2xl font-bold text-red-500">₹{totalExpenses.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6 border ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center text-white">
              <Wallet size={24} />
            </div>
            <div>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Income</p>
              <p className="text-2xl font-bold text-green-500">₹{totalIncome.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6 border ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center text-white">
              <Receipt size={24} />
            </div>
            <div>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Transactions</p>
              <p className="text-2xl font-bold text-purple-500">{transactionCount}</p>
            </div>
          </div>
        </div>
      </div>

      {isEditing ? (
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-8`}>
          <h2 className="text-2xl font-bold mb-6">Edit Profile</h2>
          <div className="space-y-4">
            <div>
              <label className={`block mb-2 font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Full Name</label>
              <input 
                type="text" 
                value={editForm.name}
                onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                className={`w-full ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-200'} border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500`}
              />
            </div>
            <div>
              <label className={`block mb-2 font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Email</label>
              <input 
                type="email" 
                value={editForm.email}
                onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                className={`w-full ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-200'} border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500`}
              />
            </div>
            <div>
              <label className={`block mb-2 font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Phone</label>
              <input 
                type="tel" 
                value={editForm.phone}
                onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                className={`w-full ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-200'} border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500`}
              />
            </div>
            <div>
              <label className={`block mb-2 font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Location</label>
              <input 
                type="text" 
                value={editForm.location}
                onChange={(e) => setEditForm({...editForm, location: e.target.value})}
                className={`w-full ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-200'} border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500`}
              />
            </div>
            <div>
              <label className={`block mb-2 font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Bio</label>
              <textarea 
                value={editForm.bio}
                onChange={(e) => setEditForm({...editForm, bio: e.target.value})}
                rows="3"
                className={`w-full ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-200'} border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
              />
            </div>
            <div className="flex gap-4">
              <button 
                onClick={handleSave}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:shadow-xl transition"
              >
                Save Changes
              </button>
              <button 
                onClick={handleCancel}
                className={`flex-1 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} py-3 rounded-xl font-semibold transition`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-8`}>
          <h2 className="text-2xl font-bold mb-6">Profile Information</h2>
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <User className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`} size={20} />
              <div className="flex-1">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-1`}>Full Name</p>
                <p className="text-lg font-medium">{profile.name}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <CreditCard className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`} size={20} />
              <div className="flex-1">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-1`}>Email Address</p>
                <p className="text-lg font-medium">{profile.email}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <Calendar className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`} size={20} />
              <div className="flex-1">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-1`}>Phone Number</p>
                <p className="text-lg font-medium">{profile.phone}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <Tag className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`} size={20} />
              <div className="flex-1">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-1`}>Location</p>
                <p className="text-lg font-medium">{profile.location}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <Receipt className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`} size={20} />
              <div className="flex-1">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-1`}>Member Since</p>
                <p className="text-lg font-medium">{profile.joinDate}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <User className={`${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`} size={20} />
              <div className="flex-1">
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-1`}>Bio</p>
                <p className="text-lg font-medium">{profile.bio}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-8`}>
        <h2 className="text-2xl font-bold mb-6">Account Actions</h2>
        <div className="space-y-4">
          <button className={`w-full ${darkMode ? 'bg-blue-900 hover:bg-blue-800' : 'bg-blue-50 hover:bg-blue-100'} text-blue-600 py-3 rounded-xl font-semibold transition text-left px-6`}>
            Change Password
          </button>
          <button className={`w-full ${darkMode ? 'bg-green-900 hover:bg-green-800' : 'bg-green-50 hover:bg-green-100'} text-green-600 py-3 rounded-xl font-semibold transition text-left px-6`}>
            Export All Data
          </button>
          <button className={`w-full ${darkMode ? 'bg-red-900 hover:bg-red-800' : 'bg-red-50 hover:bg-red-100'} text-red-600 py-3 rounded-xl font-semibold transition text-left px-6`}>
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}

function BudgetPage({ expenses, budget, setBudget, darkMode }) {
  const [newBudget, setNewBudget] = useState(budget);
  const [categoryBudgets, setCategoryBudgets] = useState({
    Food: 5000,
    Transport: 2000,
    Shopping: 4000,
    Bills: 3000,
    Entertainment: 1000
  });

  const monthStart = new Date();
  monthStart.setDate(1);
  const monthExpenses = expenses.filter(e => new Date(e.date) >= monthStart && e.type === 'expense');
  
  const categorySpending = monthExpenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  const totalSpent = Object.values(categorySpending).reduce((sum, val) => sum + val, 0);

  const handleBudgetUpdate = () => {
    setBudget(parseFloat(newBudget));
    alert('Budget updated successfully!');
  };

  return (
    <div className="space-y-6">
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6`}>
        <h2 className="text-xl font-semibold mb-6">Monthly Budget</h2>
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className={`block mb-2 font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Set Budget Amount (₹)</label>
            <input 
              type="number" 
              value={newBudget}
              onChange={(e) => setNewBudget(e.target.value)}
              className={`w-full ${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-200'} border p-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500`}
            />
          </div>
          <button 
            onClick={handleBudgetUpdate}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition"
          >
            Update Budget
          </button>
        </div>

        <div className="mt-8 grid grid-cols-3 gap-6">
          <div className={`p-4 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-blue-50'}`}>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Total Budget</p>
            <p className="text-2xl font-bold text-blue-600">₹{budget.toLocaleString()}</p>
          </div>
          <div className={`p-4 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-red-50'}`}>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Total Spent</p>
            <p className="text-2xl font-bold text-red-600">₹{totalSpent.toLocaleString()}</p>
          </div>
          <div className={`p-4 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-green-50'}`}>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Remaining</p>
            <p className="text-2xl font-bold text-green-600">₹{(budget - totalSpent).toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-6`}>
        <h2 className="text-xl font-semibold mb-6">Category Budgets</h2>
        <div className="space-y-6">
          {Object.entries(categoryBudgets).map(([category, budgetAmount]) => {
            const spent = categorySpending[category] || 0;
            const percentage = (spent / budgetAmount) * 100;
            const isOverBudget = percentage > 100;

            return (
              <div key={category}>
                <div className="flex justify-between mb-2">
                  <span className="font-medium">{category}</span>
                  <span className={`font-bold ${isOverBudget ? 'text-red-500' : 'text-green-500'}`}>
                    ₹{spent.toLocaleString()} / ₹{budgetAmount.toLocaleString()}
                  </span>
                </div>
                <div className={`h-4 ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} rounded-full overflow-hidden`}>
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${isOverBudget ? 'bg-red-500' : 'bg-green-500'}`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  ></div>
                </div>
                <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {percentage.toFixed(1)}% used {isOverBudget && '- Over budget!'}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SettingsPage({ darkMode, setDarkMode }) {
  const [language, setLanguage] = useState("English");
  const [notifications, setNotifications] = useState(true);
  const [currency, setCurrency] = useState("INR");
  const [emailNotifications, setEmailNotifications] = useState(true);

  return (
    <div className="max-w-3xl">
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-8 space-y-8`}>
        <div>
          <h2 className="text-xl font-semibold mb-6">Appearance</h2>
          <div className="flex justify-between items-center p-4 rounded-xl bg-opacity-50">
            <div>
              <p className="font-medium">Dark Mode</p>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Switch between light and dark theme</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                checked={darkMode} 
                onChange={() => setDarkMode(!darkMode)}
                className="sr-only peer"
              />
              <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>

        <div className={`border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} pt-8`}>
          <h2 className="text-xl font-semibold mb-6">Preferences</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4">
              <div>
                <p className="font-medium">Language</p>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Choose your preferred language</p>
              </div>
              <select 
                value={language} 
                onChange={(e)=>setLanguage(e.target.value)} 
                className={`${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-200'} border p-2 rounded-lg outline-none cursor-pointer`}
              >
                <option>English</option>
                <option>Hindi</option>
                <option>Tamil</option>
                <option>Telugu</option>
              </select>
            </div>

            <div className="flex justify-between items-center p-4">
              <div>
                <p className="font-medium">Currency</p>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Select your currency</p>
              </div>
              <select 
                value={currency} 
                onChange={(e)=>setCurrency(e.target.value)} 
                className={`${darkMode ? 'bg-gray-700 text-white border-gray-600' : 'bg-white border-gray-200'} border p-2 rounded-lg outline-none cursor-pointer`}
              >
                <option>INR</option>
                <option>USD</option>
                <option>EUR</option>
                <option>GBP</option>
              </select>
            </div>
          </div>
        </div>

        <div className={`border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} pt-8`}>
          <h2 className="text-xl font-semibold mb-6">Notifications</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4">
              <div>
                <p className="font-medium">Push Notifications</p>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Receive notifications about your expenses</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={notifications} 
                  onChange={() => setNotifications(!notifications)}
                  className="sr-only peer"
                />
                <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            <div className="flex justify-between items-center p-4">
              <div>
                <p className="font-medium">Email Notifications</p>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Get weekly expense reports via email</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={emailNotifications} 
                  onChange={() => setEmailNotifications(!emailNotifications)}
                  className="sr-only peer"
                />
                <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>

        <button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:shadow-xl transition">
          Save All Settings
        </button>
      </div>
    </div>
  );
}