
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Mail,
  Lock,
  Eye,
  EyeOff
} from "lucide-react";

import Navbar from "../../components/Navbar";
import "../../styles/Login.css";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      alert("Please enter your email and password.");
      return;
    }

    alert("Firebase authentication will be connected next.");
  };

  return (
    <>
      <Navbar />

      <main className="login-page">
        <section className="login-card">

          <div className="login-logo">
            <BookOpen size={30} />
          </div>

          <h1>Welcome Back!</h1>

          <p className="login-subtitle">
            Continue your learning journey with ClassSharing.
          </p>

          <form onSubmit={handleLogin}>

            <label htmlFor="login-email">
              Email Address
            </label>

            <div className="login-input">
              <Mail size={19} />

              <input
                id="login-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label htmlFor="login-password">
              Password
            </label>

            <div className="login-input">
              <Lock size={19} />

              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            <div className="login-options">
              <label className="remember-option">
                <input type="checkbox" />{" "}
                Remember me
              </label>

              <Link to="/forgot-password">
                Forgot password?
              </Link>
            </div>

            <button type="submit" className="login-submit">
              Login to Account
            </button>

          </form>

          <div className="login-divider">
            <span>OR</span>
          </div>

          <p className="signup-text">
            Don't have an account?{" "}
            <Link to="/signup">Create Account</Link>
          </p>

          <p className="login-footer">
            Learn Better. Share Smarter.
          </p>

        </section>
      </main>
    </>
  );
}

export default Login;
