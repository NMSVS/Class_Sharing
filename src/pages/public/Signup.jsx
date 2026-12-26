
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, User, Mail, Lock } from "lucide-react";

import Navbar from "../../components/Navbar";
import { signupUser } from "../../firebase/auth";
import { useAuth } from "../../context/AuthContext";
import "../../styles/Signup.css";

function Signup() {
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const user = await signupUser(fullName, email, password);

      setCurrentUser(user);
      navigate("/explore");
    } catch (err) {
      setError(err.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="signup-page">
        <div className="signup-card">
          <div className="signup-heading">
            <div className="signup-icon">
              <User size={28} />
            </div>

            <h1>Create Account</h1>
            <p>Join ClassSharing and start learning smarter.</p>
          </div>

          <form onSubmit={handleSignup} className="signup-form">

            <div className="signup-input-group">
              <label>Full Name</label>
              <div className="signup-input-wrapper">
                <User size={19} />
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="signup-input-group">
              <label>Email Address</label>
              <div className="signup-input-wrapper">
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

            <div className="signup-input-group">
              <label>Password</label>
              <div className="signup-input-wrapper">
                <Lock size={19} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="signup-eye-button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="signup-input-group">
              <label>Confirm Password</label>
              <div className="signup-input-wrapper">
                <Lock size={19} />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="signup-eye-button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {error && <p className="signup-error">{error}</p>}

            <button
              type="submit"
              className="signup-submit-button"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="signup-login-link">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>

        <div className="signup-side-content">
          <h2>Learn Better. Share Smarter.</h2>
          <p>
            Access your subjects, explore learning materials,
            and save your personal notes in one place.
          </p>
        </div>
      </main>
    </>
  );
}

export default Signup;
