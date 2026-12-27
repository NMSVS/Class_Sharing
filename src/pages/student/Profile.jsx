
import { useNavigate } from "react-router-dom";
import {
  UserCircle,
  Mail,
  GraduationCap,
  CalendarDays,
  LogOut,
  ArrowLeft
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import Navbar from "../../components/Navbar";
import "../../styles/Profile.css";

function Profile() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const name = currentUser?.name || "Student";
  const email = currentUser?.email || "No email available";

  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <>
      <Navbar />

      <div className="profile-page">
        <div className="profile-container">

          <button
            className="profile-back-btn"
            onClick={() => navigate("/explore")}
          >
            <ArrowLeft size={18} />
            Back to Explore
          </button>

          <div className="profile-header">
            <h1>My Profile</h1>
            <p>Manage your ClassSharing account</p>
          </div>

          <div className="profile-card">

            <div className="profile-avatar">
              {initials || <UserCircle size={65} />}
            </div>

            <h2>{name}</h2>
            <p className="profile-email">{email}</p>

            <span className="profile-role">
              <GraduationCap size={17} />
              Student Account
            </span>

            <div className="profile-divider"></div>

            <div className="profile-details">

              <div className="profile-detail-item">
                <div className="profile-detail-icon">
                  <UserCircle size={21} />
                </div>
                <div>
                  <span>Full Name</span>
                  <p>{name}</p>
                </div>
              </div>

              <div className="profile-detail-item">
                <div className="profile-detail-icon">
                  <Mail size={21} />
                </div>
                <div>
                  <span>Email Address</span>
                  <p>{email}</p>
                </div>
              </div>

              <div className="profile-detail-item">
                <div className="profile-detail-icon">
                  <CalendarDays size={21} />
                </div>
                <div>
                  <span>Account Type</span>
                  <p>ClassSharing Student</p>
                </div>
              </div>

            </div>

            <button
              className="profile-logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={19} />
              Logout
            </button>

          </div>
        </div>
      </div>
    </>
  );
}

export default Profile;
