import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ExpenseTrackerLogin from "./ExpenseTrackerLogin.jsx";
import Dashboard from "./Dashboard.jsx";


export default function App() {
  return (
    <Router>
      <Routes>

        {/* LOGIN PAGE */}
        <Route path="/" element={<ExpenseTrackerLogin />} />

        {/* DASHBOARD + ALL SUBPAGES */}
        <Route path="/dashboard/*" element={<Dashboard />} />

      </Routes>
    </Router>
  );
}
