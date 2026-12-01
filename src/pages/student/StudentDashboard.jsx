
import { useNavigate, Link } from "react-router-dom";
import {
  BookOpen,
  FileText,
  Brain,
  User,
  LogOut,
  Search
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { logoutUser } from "../../firebase/auth";
import "../../styles/StudentDashboard.css";

function StudentDashboard() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logoutUser();
      await navigate("./login");
    } catch (error) {
      alert("Logout failed: " + error.message);
    }
  };

  const studentName = currentUser?.displayName || "Student";

  return (
    <div className="student-dashboard">

      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <BookOpen size={27} />
          <span>ClassSharing</span>
        </div>

        <nav className="dashboard-nav">
          <Link to="/dashboard" className="active">
            <BookOpen size={19} />
            Dashboard
          </Link>

          <Link to="/explore">
            <Search size={19} />
            Explore Notes
          </Link>
        </nav>

        <button className="dashboard-logout" onClick={handleLogout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <h1>Student Dashboard</h1>
            <p>Welcome back! Continue your learning journey.</p>
          </div>

          <div className="dashboard-profile">
            <User size={20} />
            <span>{studentName}</span>
          </div>
        </header>

        {/* Welcome Section */}
        <section className="dashboard-welcome">
          <div>
            <h2>Hello, {studentName}! 👋</h2>
            <p>
              Ready to learn something new today?
              Explore notes and improve your knowledge.
            </p>

            <Link to="/explore" className="dashboard-explore-btn">
              Explore Notes
            </Link>
          </div>

          <div className="welcome-icon">
            <BookOpen size={75} />
          </div>
        </section>

        {/* Statistics */}
        <section className="dashboard-stats">

          <div className="stat-card">
            <div className="stat-icon purple">
              <BookOpen size={24} />
            </div>
            <div>
              <h3>9</h3>
              <p>Semester Subjects</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">
              <FileText size={24} />
            </div>
            <div>
              <h3>0</h3>
              <p>Notes Uploaded</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Brain size={24} />
            </div>
            <div>
              <h3>0</h3>
              <p>Quizzes Completed</p>
            </div>
          </div>

        </section>

        {/* Quick Access */}
        <section className="dashboard-section">
          <h2>Quick Access</h2>

          <div className="quick-access-grid">

            <Link to="/explore" className="quick-card">
              <Search size={28} />
              <h3>Explore Notes</h3>
              <p>Find useful study materials.</p>
            </Link>

            <Link to="/explore" className="quick-card">
              <FileText size={28} />
              <h3>Study Materials</h3>
              <p>Browse learning resources.</p>
            </Link>

            <Link to="/explore" className="quick-card">
              <Brain size={28} />
              <h3>Practice Learning</h3>
              <p>Discover resources for practice.</p>
            </Link>

          </div>
        </section>

        <footer className="dashboard-footer">
          Learn Better. Share Smarter.
        </footer>

      </main>
    </div>
  );
}

export default StudentDashboard;
