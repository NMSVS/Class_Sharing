
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff
} from "lucide-react";

import Navbar from "../../components/Navbar";
import { signupUser, googleLogin } from "../../firebase/auth";
import "../../styles/Signup.css";

function Signup() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Email and password signup
  const handleSignup = async (e) => {
    e.preventDefault();

    if (formData.password.length < 6) {
      alert("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      setLoading(true);

      await signupUser(
        formData.fullName,
        formData.email,
        formData.password
      );

      alert("Account created successfully!");
      await navigate("/explore");

    } catch (error) {
      console.error("Signup error:", error);
      alert(error.message);

    } finally {
      setLoading(false);
    }
  };

  // Google signup
  const handleGoogleSignup = async () => {
    try {
      setLoading(true);

      await googleLogin();

      alert("Google sign-in successful!");
      await navigate("/explore");

    } catch (error) {
      console.error("Google signup error:", error);
      alert(error.message);

    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="signup-page">
        <section className="signup-card">

          <div className="signup-logo">
            <BookOpen size={30} />
          </div>

          <h1>Create Your Account</h1>

          <p className="signup-subtitle">
            Join ClassSharing and start learning better together.
          </p>

          <form onSubmit={handleSignup}>

            {/* Full Name */}
            <div className="signup-input">
              <User size={19} />

              <input
                type="text"
                name="fullName"
                placeholder="Full Name"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            {/* Email */}
            <div className="signup-input">
              <Mail size={19} />

              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            {/* Password */}
            <div className="signup-input">
              <Lock size={19} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                minLength={6}
                required
              />

              <button
                type="button"
                className="signup-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            {/* Confirm Password */}
            <div className="signup-input">
              <Lock size={19} />

              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />

              <button
                type="button"
                className="signup-password-toggle"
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

            {/* Create Account */}
            <button
              type="submit"
              className="signup-submit"
              disabled={loading}
            >
              {loading ? "Please wait..." : "Create Account"}
            </button>

          </form>

          {/* OR Divider */}
          <div className="signup-divider">
            <span>OR</span>
          </div>

          {/* Google Signup */}
          <button
            type="button"
            className="signup-google-btn"
            onClick={handleGoogleSignup}
            disabled={loading}
          >
            <img
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              alt="Google"
            />
            <span>Continue with Google</span>
          </button>

          {/* Login Link */}
          <p className="signup-login-text">
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </p>

          <div className="signup-footer">
            Learn Better. Share Smarter.
          </div>

        </section>
      </main>
    </>
  );
}

export default Signup;
