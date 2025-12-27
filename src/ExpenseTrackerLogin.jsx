import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import "./App.css";

export default function ExpenseTrackerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // ✅ Add navigate hook here
  const navigate = useNavigate();

  // ✅ Updated handleSubmit with redirect
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter both email and password.");
      return;
    }

    console.log("Login attempted with:", { email, password });

    // Redirect to Dashboard after successful login
    navigate("/dashboard");
  };

  return (
    <div className="login-container">
      {/* Decorative Shapes */}
      <div className="shape shape-square"></div>
      <div className="shape shape-circle"></div>
      <div className="shape shape-diamond"></div>

      {/* Login Card */}
      <div className="login-card">
        <div className="logo">
          <h1>Mahi</h1>
        </div>

        <div className="welcome-text">
          <h2>Welcome Back</h2>
          <p>Login to manage your daily expenses</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="mahi23@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="toggle-password" 
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="forgot-link">
            <a href="#">Forgot Password?</a>
          </div>

          <button type="submit" className="submit-btn">
            LOGIN
          </button>
        </form>

        <div className="create-account">
          <p>
            Don’t have an account? <a href="#">Sign up</a>
          </p>
        </div>
      </div>
    </div>
  );
}
