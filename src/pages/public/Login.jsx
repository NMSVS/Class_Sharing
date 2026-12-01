
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Mail,
  Lock,
  Eye,
  EyeOff
} from "lucide-react";

import Navbar from "../../components/Navbar";
import { loginUser, googleLogin } from "../../firebase/auth";
import "../../styles/Login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Email and password login
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await loginUser(email, password);

      alert("Login successful!");
      await navigate("/explore");

    } catch (error) {
      console.error("Login error:", error);
      alert(error.message);

    } finally {
      setLoading(false);
    }
  };

  // Google login
  const handleGoogleLogin = async () => {
    try {
      setLoading(true);

      await googleLogin();

      alert("Google login successful!");
      await navigate("/explore");

    } catch (error) {
      console.error("Google login error:", error);
      alert(error.message);

    } finally {
      setLoading(false);
    }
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
            Login to continue your learning journey.
          </p>

          <form onSubmit={handleLogin}>

            {/* Email */}
            <div className="login-input">
              <Mail size={19} />

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password */}
            <div className="login-input">
              <Lock size={19} />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Please wait..." : "Login"}
            </button>

          </form>

          {/* OR Divider */}
          <div className="login-divider">
            <span>OR</span>
          </div>

          {/* Google Login */}
          <button
            type="button"
            className="login-google-btn"
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            <img
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              alt="Google"
            />
            {" "}Continue with Google
          </button>

          {/* Signup Link */}
          <p className="login-signup-text">
            Don't have an account?{" "}
            <Link to="/signup">Create Account</Link>
          </p>

          <div className="login-footer">
            Learn Better. Share Smarter.
          </div>

        </section>
      </main>
    </>
  );
}

export default Login;
