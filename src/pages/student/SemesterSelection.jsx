
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  GraduationCap,
  UserCircle,
  ChevronDown,
  LogOut
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { logoutUser } from "../../firebase/auth";
import "../../styles/SemesterSelection.css";

const semesters = [
  { id: 1, label: "1-1", year: "First Year" },
  { id: 2, label: "1-2", year: "First Year" },
  { id: 3, label: "2-1", year: "Second Year", current: true },
  { id: 4, label: "2-2", year: "Second Year" },
  { id: 5, label: "3-1", year: "Third Year" },
  { id: 6, label: "3-2", year: "Third Year" },
  { id: 7, label: "4-1", year: "Fourth Year" },
  { id: 8, label: "4-2", year: "Fourth Year" }
];

function SemesterSelection() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);

  const studentName = currentUser?.displayName || "Student";
  const initial = studentName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    try {
      await logoutUser();
      void navigate("/explore");
    } catch (error) {
      alert("Logout failed: " + error.message);
    }
  };

  const handleSemesterClick = (semester) => {
    void navigate(`/subjects/${semester.id}`);
  };

  return (
    <div className="semester-page">

      {/* Top Navbar */}
      <header className="semester-navbar">
        <div className="semester-brand">
          <div className="semester-brand-icon">
            <BookOpen size={25} />
          </div>
          <span>ClassSharing</span>
        </div>

        <div className="semester-profile">
          <button
            className="profile-trigger"
            onClick={() => setProfileOpen(!profileOpen)}
          >
            <div className="profile-avatar">{initial}</div>
            <span>{studentName}</span>
            <ChevronDown size={17} />
          </button>

          {profileOpen && (
            <div className="profile-dropdown">
              <div className="profile-info">
                <strong>{studentName}</strong>
                <small>{currentUser?.email}</small>
              </div>

              <button onClick={() => navigate("/profile")}>
                <UserCircle size={18} />
                My Profile
              </button>

              <button onClick={handleLogout}>
                <LogOut size={18} />
                Logout
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="semester-content">

        <div className="semester-heading">
          <span className="semester-label">
            <GraduationCap size={17} />
            B.Tech Learning Portal
          </span>

          <h1>Select Your Semester</h1>

          <p>
            Choose your semester to explore subjects, modules,
            handwritten notes and learning materials.
          </p>
        </div>

        {/* Semester Cards */}
        <section className="semester-grid">

          {semesters.map((semester) => (
            <button
              key={semester.id}
              className={`semester-card ${
                semester.current ? "current-semester" : ""
              }`}
              onClick={() => handleSemesterClick(semester)}
            >
              {semester.current && (
                <span className="current-badge">Your Current Semester</span>
              )}

              <div className="semester-card-icon">
                <GraduationCap size={30} />
              </div>

              <div className="semester-card-info">
                <span>{semester.year}</span>
                <h2>{semester.label}</h2>
                <p>Semester {semester.id}</p>
              </div>

              <div className="semester-card-arrow">→</div>
            </button>
          ))}

        </section>

        <footer className="semester-footer">
          Learn Better. Share Smarter.
        </footer>

      </main>
    </div>
  );
}

export default SemesterSelection;
