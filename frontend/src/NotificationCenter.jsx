
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  X,
  Check,
  CheckCheck,
  Trash2,
  UserPlus,
  Clock,
  UserX,
  Info,
} from "lucide-react";
import "./src/NotificationCenter.css";

const STORAGE_KEY = "attendanceNotifications";

function createId() {
  return (
    globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

function loadNotifications() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function NotificationCenter({ employees = [] }) {
  const [notifications, setNotifications] = useState(loadNotifications);
  const [isOpen, setIsOpen] = useState(false);

  const previousEmployees = useRef(null);
  const dropdownRef = useRef(null);

  // Save notifications in localStorage
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(notifications)
    );
  }, [notifications]);

  // Generate notifications when employee data changes
  useEffect(() => {
    if (previousEmployees.current === null) {
      previousEmployees.current = employees;
      return;
    }

    const previous = previousEmployees.current;

    const previousMap = new Map(
      previous.map((employee) => [
        employee.id,
        employee,
      ])
    );

    const newNotifications = [];

    employees.forEach((employee) => {
      const oldEmployee = previousMap.get(employee.id);

      // New employee alert
      if (!oldEmployee) {
        newNotifications.push({
          id: createId(),
          title: "New Employee Added",
          message: `${employee.name} has been added to the employee list.`,
          type: "new",
          read: false,
          createdAt: new Date().toISOString(),
        });

        return;
      }

      const oldStatus = String(
        oldEmployee.status || ""
      ).toLowerCase();

      const newStatus = String(
        employee.status || ""
      ).toLowerCase();

      // Late attendance alert
      if (
        oldStatus !== "late" &&
        newStatus === "late"
      ) {
        newNotifications.push({
          id: createId(),
          title: "Late Check-In Alert",
          message: `${employee.name} has been marked late.`,
          type: "late",
          read: false,
          createdAt: new Date().toISOString(),
        });
      }

      // Absent attendance alert
      if (
        oldStatus !== "absent" &&
        newStatus === "absent"
      ) {
        newNotifications.push({
          id: createId(),
          title: "Absent Employee Alert",
          message: `${employee.name} has been marked absent.`,
          type: "absent",
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
    });

    previousEmployees.current = employees;

    if (newNotifications.length > 0) {
      setNotifications((prev) => [
        ...newNotifications,
        ...prev,
      ]);
    }
  }, [employees]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  // Mark individual notification as read
  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, read: true }
          : item
      )
    );
  };

  // Mark all notifications as read
  const markAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((item) => ({
        ...item,
        read: true,
      }))
    );
  };

  // Clear all notifications
  const clearAll = () => {
    if (notifications.length === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to clear all notifications?"
    );

    if (confirmed) {
      setNotifications([]);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "new":
        return <UserPlus size={19} />;

      case "late":
        return <Clock size={19} />;

      case "absent":
        return <UserX size={19} />;

      default:
        return <Info size={19} />;
    }
  };

  return (
    <div className="notification-wrapper" ref={dropdownRef}>
      {/* Notification Bell */}
      <button
        className="notification-bell"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Open notifications"
        aria-expanded={isOpen}
      >
        <Bell size={21} />

        {unreadCount > 0 && (
          <span className="notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-header">
            <div>
              <h3>Notifications</h3>
              <p>
                {unreadCount} unread notification
                {unreadCount !== 1 ? "s" : ""}
              </p>
            </div>

            <button
              className="notification-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close notifications"
            >
              <X size={19} />
            </button>
          </div>

          <div className="notification-actions">
            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck size={15} />
              Mark all read
            </button>

            <button
              onClick={clearAll}
              disabled={notifications.length === 0}
            >
              <Trash2 size={15} />
              Clear all
            </button>
          </div>

          <div className="notification-list">
            {notifications.length === 0 ? (
              <div className="notification-empty">
                <Bell size={35} />
                <h4>No notifications</h4>
                <p>You are all caught up!</p>
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={`notification-item ${
                    item.read ? "read" : "unread"
                  }`}
                >
                  <div className={`notification-item-icon ${item.type}`}>
                    {getIcon(item.type)}
                  </div>

                  <div className="notification-content">
                    <h4>{item.title}</h4>

                    <p>{item.message}</p>

                    <span className="notification-time">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>

                    {!item.read && (
                      <button
                        className="mark-read-btn"
                        onClick={() => markAsRead(item.id)}
                      >
                        <Check size={14} />
                        Mark as read
                      </button>
                    )}
                  </div>

                  {!item.read && (
                    <span className="unread-dot"></span>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="notification-footer">
            Attendance Checker Notification Center
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationCenter;
