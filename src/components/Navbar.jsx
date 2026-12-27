
import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  BookOpen,
  UserCircle,
  LogOut,
  Bell,
  CheckCheck
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../styles/Navbar.css";

const API_URL = "https://class-sharing-1.onrender.com/api";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationLoading, setNotificationLoading] = useState(false);

  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => {
    setMenuOpen(false);
    setNotificationsOpen(false);
  };

  const fetchNotifications = useCallback(async () => {
    const token = localStorage.getItem("classsharing_token");

    if (!token || !currentUser) return;

    try {
      setNotificationLoading(true);

      const response = await fetch(`${API_URL}/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error("Unable to load notifications");
      }

      const data = await response.json();

      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error("Notification error:", error);
    } finally {
      setNotificationLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    fetchNotifications();

    // Refresh notifications periodically.
    const interval = setInterval(fetchNotifications, 30000);

    return () => clearInterval(interval);
  }, [currentUser, fetchNotifications]);

  const handleLogout = async () => {
    await logout();
    closeMenu();
    navigate("/login");
  };

  const handleNotificationClick = async (notification) => {
    const token = localStorage.getItem("classsharing_token");

    if (!notification.is_read && token) {
      try {
        const response = await fetch(
          `${API_URL}/notifications/${notification.id}/read`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        if (response.ok) {
          setNotifications((previous) =>
            previous.map((item) =>
              item.id === notification.id
                ? { ...item, is_read: true }
                : item
            )
          );

          setUnreadCount((count) => Math.max(0, count - 1));
        }
      } catch (error) {
        console.error("Unable to mark notification as read:", error);
      }
    }
  };

  const handleMarkAllRead = async () => {
    const token = localStorage.getItem("classsharing_token");

    if (!token || unreadCount === 0) return;

    try {
      const response = await fetch(`${API_URL}/notifications/read-all`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.ok) {
        setNotifications((previous) =>
          previous.map((item) => ({ ...item, is_read: true }))
        );
        setUnreadCount(0);
      }
    } catch (error) {
      console.error("Unable to mark all notifications as read:", error);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <nav className="navbar">

      {/* Brand */}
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

        <Link to="/" onClick={closeMenu}>
          Home
        </Link>

        {currentUser && (
          <Link to="/dashboard" onClick={closeMenu}>
            Dashboard
          </Link>
        )}

        <Link to="/explore" onClick={closeMenu}>
          Explore Notes
        </Link>

        {currentUser ? (
          <>
            {/* Admin Dashboard */}
            {currentUser.role === "admin" && (
              <Link to="/admin" onClick={closeMenu}>
                Admin
              </Link>
            )}

            {/* Notification Bell */}
            <div className="notification-wrapper">
              <button
                className="notification-bell"
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  if (!notificationsOpen) fetchNotifications();
                }}
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell size={21} />

                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="notification-dropdown">

                  <div className="notification-header">
                    <h3>Notifications</h3>

                    {unreadCount > 0 && (
                      <button
                        className="mark-all-read"
                        onClick={handleMarkAllRead}
                      >
                        <CheckCheck size={15} />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="notification-list">
                    {notificationLoading && notifications.length === 0 ? (
                      <p className="notification-empty">
                        Loading notifications...
                      </p>
                    ) : notifications.length === 0 ? (
                      <p className="notification-empty">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((notification) => (
                        <button
                          key={notification.id}
                          className={`notification-item ${
                            notification.is_read ? "read" : "unread"
                          }`}
                          onClick={() =>
                            handleNotificationClick(notification)
                          }
                        >
                          <span
                            className={`notification-status ${
                              notification.type
                            }`}
                          >
                            {notification.type === "approved"
                              ? "✓"
                              : notification.type === "rejected"
                              ? "!"
                              : "•"}
                          </span>

                          <span className="notification-content">
                            <strong>{notification.title}</strong>
                            <span>{notification.message}</span>
                            <small>
                              {formatDate(notification.created_at)}
                            </small>
                          </span>

                          {!notification.is_read && (
                            <span className="unread-dot" />
                          )}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}
            <Link
              to="/profile"
              onClick={closeMenu}
              className="profile-link"
            >
              <UserCircle size={19} />
              Profile
            </Link>

            {/* Logout */}
            <button
              className="logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" onClick={closeMenu}>
              Login
            </Link>

            <Link
              to="/signup"
              className="signup-btn"
              onClick={closeMenu}
            >
              Get Started
            </Link>
          </>
        )}

      </div>
    </nav>
  );
}

export default Navbar;
