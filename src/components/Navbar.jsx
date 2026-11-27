
import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, BookOpen } from "lucide-react";
import "../styles/Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      {/* Brand Logo */}
      <Link to="/" className="nav-brand" onClick={closeMenu}>
        <div className="brand-icon">
          <BookOpen size={25} />
        </div>
        <span>ClassSharing</span>
      </Link>

      {/* Mobile Menu Button */}
      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
      >
        {menuOpen ? <X size={25} /> : <Menu size={25} />}
      </button>

      {/* Navigation Links */}
      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <Link to="/" onClick={closeMenu}>Home</Link>
        <Link to="/explore" onClick={closeMenu}>Explore Notes</Link>
        <Link to="/login" onClick={closeMenu}>Login</Link>

        <Link
          to="/signup"
          className="signup-btn"
          onClick={closeMenu}
        >
          Get Started
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;

