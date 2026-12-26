
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, BookOpen } from "lucide-react";

import Navbar from "../../components/Navbar";
import { loginUser } from "../../firebase/auth";
import { useAuth } from "../../context/AuthContext";
import "../../styles/Login.css";

function Login() {
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const user = await loginUser(email, password);
      setCurrentUser(user);
      navigate("/explore");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="login-page">
        <div className="login-card">
          <div className="login-heading">
            <div className="login-icon">
              <BookOpen size={28} />
            </div>

            <h1>Welcome Back!</h1>
            <p>Login to continue your learning journey.</p>
          </div>

          <form onSubmit={handleLogin} className="login-form">
            <div className="login-input-group">
              <label>Email Address</label>

              <div className="login-input-wrapper">
                <Mail size={19} />

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="login-input-group">
              <label>Password</label>

              <div className="login-input-wrapper">
                <Lock size={19} />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="login-eye-button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {error && <p className="login-error">{error}</p>}

            <button
              type="submit"
              className="login-submit-button"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="login-signup-link">
            Don't have an account? <Link to="/signup">Sign Up</Link>
          </p>
        </div>

        <div className="login-side-content">
          <h2>Learn Better. Share Smarter.</h2>
          <p>
            Welcome to ClassSharing! Explore your subjects,
            access learning materials, and keep your personal
            notes organized in one place.
          </p>
        </div>
      </main>
    </>
  );
}

export default Login;
