

import { useEffect, useState } from "react";
import { Save, RotateCcw, User, Mail, Building2 } from "lucide-react";
import "./Settings.css";

const defaultSettings = {
  adminName: "Admin",
  adminEmail: "admin@example.com",
  companyName: "My Organization",
};

function Settings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("attendanceAdminSettings");

    if (saved) {
      try {
        setSettings({ ...defaultSettings, ...JSON.parse(saved) });
      } catch {
        localStorage.removeItem("attendanceAdminSettings");
      }
    }
  }, []);

  const handleChange = (e) => {
    setSettings((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setMessage("");
  };

  const notifyDashboard = (updatedSettings) => {
    window.dispatchEvent(
      new CustomEvent("adminSettingsUpdated", {
        detail: updatedSettings,
      })
    );
  };

  const handleSave = () => {
    if (
      !settings.adminName.trim() ||
      !settings.adminEmail.trim() ||
      !settings.companyName.trim()
    ) {
      setMessage("Please fill in all fields.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(settings.adminEmail)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    const updatedSettings = {
      adminName: settings.adminName.trim(),
      adminEmail: settings.adminEmail.trim(),
      companyName: settings.companyName.trim(),
    };

    localStorage.setItem(
      "attendanceAdminSettings",
      JSON.stringify(updatedSettings)
    );

    notifyDashboard(updatedSettings);
    setMessage("Settings saved successfully!");
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all settings?"
    );

    if (!confirmed) return;

    localStorage.removeItem("attendanceAdminSettings");
    setSettings(defaultSettings);
    notifyDashboard(defaultSettings);
    setMessage("Settings reset successfully!");
  };

  return (
    <div className="settings-container">
      <div className="settings-header">
        <div>
          <h2>Admin Settings</h2>
          <p>Manage your administrator and organization details.</p>
        </div>
      </div>

      <div className="settings-card">
        <div className="settings-card-heading">
          <div className="settings-icon">
            <User size={21} />
          </div>
          <div>
            <h3>Admin Profile</h3>
            <p>Update your personal information.</p>
          </div>
        </div>

        <div className="settings-form">
          <div className="settings-field">
            <label>Admin Name</label>
            <div className="settings-input-wrapper">
              <User size={18} />
              <input
                type="text"
                name="adminName"
                value={settings.adminName}
                onChange={handleChange}
                placeholder="Enter admin name"
              />
            </div>
          </div>

          <div className="settings-field">
            <label>Admin Email</label>
            <div className="settings-input-wrapper">
              <Mail size={18} />
              <input
                type="email"
                name="adminEmail"
                value={settings.adminEmail}
                onChange={handleChange}
                placeholder="Enter admin email"
              />
            </div>
          </div>

          <div className="settings-field">
            <label>Company / Organization Name</label>
            <div className="settings-input-wrapper">
              <Building2 size={18} />
              <input
                type="text"
                name="companyName"
                value={settings.companyName}
                onChange={handleChange}
                placeholder="Enter company name"
              />
            </div>
          </div>
        </div>

        {message && (
          <p
            className={`settings-message ${
              message.includes("successfully") ? "success" : "error"
            }`}
          >
            {message}
          </p>
        )}

        <div className="settings-actions">
          <button className="settings-save-btn" onClick={handleSave}>
            <Save size={17} />
            Save Settings
          </button>

          <button className="settings-reset-btn" onClick={handleReset}>
            <RotateCcw size={17} />
            Reset Settings
          </button>
        </div>
      </div>
    </div>
  );
}

export default Settings;
