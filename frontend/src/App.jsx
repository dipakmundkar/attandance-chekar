
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  ClipboardCheck,
  ChartNoAxesCombined,
  Settings as SettingsIcon,
  Search,
  ChevronLeft,
  ChevronRight,
  Clock,
  UserCheck,
  UserX,
  Timer,
  Download,
  ArrowUpRight,
  LogOut,
  Menu,
  X,
  CalendarCheck,
  CircleHelp,
  Sun,
  Moon,
} from "lucide-react";

import Settings from "./Settings.jsx";
import NotificationCenter from "./NotificationCenter.jsx";
import HelpCenter from "./src/HelpCenter.jsx";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import "./App.css";

const attendanceData = [
  { day: "Mon", present: 82, absent: 12 },
  { day: "Tue", present: 91, absent: 8 },
  { day: "Wed", present: 85, absent: 14 },
  { day: "Thu", present: 94, absent: 6 },
  { day: "Fri", present: 88, absent: 10 },
  { day: "Sat", present: 76, absent: 18 },
];

const weeklyData = [
  { day: "Mon", hours: 8.2 },
  { day: "Tue", hours: 8.8 },
  { day: "Wed", hours: 7.5 },
  { day: "Thu", hours: 9.1 },
  { day: "Fri", hours: 8.4 },
  { day: "Sat", hours: 6.5 },
];

const initialEmployees = [
  { id: "EMP001", name: "Rahul Sharma", role: "UI Designer", time: "09:05 AM", status: "Present", avatar: "RS" },
  { id: "EMP002", name: "Priya Patel", role: "Frontend Developer", time: "09:12 AM", status: "Present", avatar: "PP" },
  { id: "EMP003", name: "Amit Verma", role: "Backend Developer", time: "09:35 AM", status: "Late", avatar: "AV" },
  { id: "EMP004", name: "Sneha Gupta", role: "HR Manager", time: "08:55 AM", status: "Present", avatar: "SG" },
  { id: "EMP005", name: "Karan Singh", role: "Data Analyst", time: "--", status: "Absent", avatar: "KS" },
];

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Attendance", icon: ClipboardCheck },
  { name: "Calendar", icon: CalendarDays },
  { name: "Employees", icon: Users },
  { name: "Reports", icon: ChartNoAxesCombined },
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("attendanceTheme") || "light";
  });
  const [selectedDay, setSelectedDay] = useState(
    new Date().getDate()
  );
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    name: "",
    role: "",
    id: "",
    time: "--",
    status: "Absent",
  });
  const [employees, setEmployees] = useState(initialEmployees);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [viewEmployee, setViewEmployee] = useState(null);
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [employeeStatusFilter, setEmployeeStatusFilter] = useState("All");
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [historyDate, setHistoryDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  });
  const [reportDate, setReportDate] = useState(() => {
    const today = new Date();

    return [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
  });
  const [reportMonth, setReportMonth] = useState(() => {
    const today = new Date();

    return `${today.getFullYear()}-${String(
      today.getMonth() + 1
    ).padStart(2, "0")}`;
  });
  const defaultAdminSettings = {
    adminName: "Admin",
    adminEmail: "admin@example.com",
    companyName: "My Organization",
  };

  const [adminSettings, setAdminSettings] = useState(() => {
    try {
      const saved = localStorage.getItem("attendanceAdminSettings");

      return saved
        ? { ...defaultAdminSettings, ...JSON.parse(saved) }
        : defaultAdminSettings;
    } catch {
      return defaultAdminSettings;
    }
  });

  useEffect(() => {
    const handleSettingsUpdate = (event) => {
      setAdminSettings({
        ...defaultAdminSettings,
        ...event.detail,
      });
    };

    window.addEventListener(
      "adminSettingsUpdated",
      handleSettingsUpdate
    );

    return () => {
      window.removeEventListener(
        "adminSettingsUpdated",
        handleSettingsUpdate
      );
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("attendanceTheme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const today = new Date();

  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();

  const monthName = currentDate.toLocaleString("en-US", {
    month: "long",
  });

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function getStatus(day) {
    if (!day) return "";
    const date = new Date(year, month, day);
    if (date.getDay() === 0) return "holiday";
    if (date > today) return "future";
    if (day === 3 || day === 14 || day === 22) return "absent";
    if (day === 5 || day === 11 || day === 18) return "late";
    return "present";
  }

  function changeMonth(direction) {
    setCurrentDate(new Date(year, month + direction, 1));
    setSelectedDay(null);
  }

  const dashboardFilteredEmployees = employees.filter((employee) =>
    `${employee.name} ${employee.id}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const stats = [
    {
      title: "Total Employees",
      value: "120",
      change: "+12%",
      icon: Users,
      color: "blue",
    },
    {
      title: "Present Today",
      value: "98",
      change: "81.6%",
      icon: UserCheck,
      color: "green",
    },
    {
      title: "Absent Today",
      value: "14",
      change: "11.6%",
      icon: UserX,
      color: "red",
    },
    {
      title: "Late Arrivals",
      value: "08",
      change: "6.8%",
      icon: Timer,
      color: "orange",
    },
  ];

  const todayLabel = today.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function handleEditEmployee(employee) {
    setEditingEmployee({ ...employee });
  }

  function saveEditedEmployee(e) {
    e.preventDefault();

    if (
      !editingEmployee.name.trim() ||
      !editingEmployee.role.trim()
    ) {
      alert("Please fill all details.");
      return;
    }

    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === editingEmployee.id
          ? {
              ...emp,
              name: editingEmployee.name.trim(),
              role: editingEmployee.role.trim(),
            }
          : emp
      )
    );

    setEditingEmployee(null);
  }

  const filteredEmployees = employees.filter((employee) => {
    const searchMatch =
      employee.name.toLowerCase().includes(employeeSearch.toLowerCase()) ||
      employee.id.toLowerCase().includes(employeeSearch.toLowerCase());

    const statusMatch =
      employeeStatusFilter === "All" ||
      employee.status === employeeStatusFilter;

    return searchMatch && statusMatch;
  });

  const exportEmployeesCSV = () => {
    if (filteredEmployees.length === 0) {
      alert("No employees available to export!");
      return;
    }

    const headers = [
      "Employee ID",
      "Employee Name",
      "Job Role",
      "Check In",
      "Attendance Status",
    ];

    const rows = filteredEmployees.map((employee) => [
      employee.id,
      employee.name,
      employee.role,
      employee.time,
      employee.status,
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Attendance_Employees.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  function exportAttendanceHistory() {
    const filteredRecords = attendanceRecords.filter(
      (record) => record.date === historyDate
    );

    if (filteredRecords.length === 0) {
      alert("No attendance records available for this date!");
      return;
    }

    const headers = [
      "Employee ID",
      "Employee Name",
      "Job Role",
      "Date",
      "Check In",
      "Check Out",
      "Status",
    ];

    const rows = filteredRecords.map((record) => [
      record.id,
      record.name,
      record.role,
      record.date,
      record.checkIn,
      record.checkOut,
      record.status,
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Attendance_${historyDate}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  }

  function handleCheckIn(employeeId) {
    const now = new Date();

    const currentTime = now.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const date = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");

    const employee = employees.find(
      (emp) => emp.id === employeeId
    );

    if (!employee || employee.time !== "--") return;

    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === employeeId
          ? {
              ...emp,
              time: currentTime,
              checkOut: "--",
              status: "Present",
            }
          : emp
      )
    );

    setAttendanceRecords((prev) => [
      ...prev,
      {
          id: employee.id,
          name: employee.name,
          role: employee.role,
          date,
          checkIn: currentTime,
          checkOut: "--",
          status: "Present",
      },
    ]);
  }

  function handleCheckOut(employeeId) {
    const now = new Date();

    const currentTime = now.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const date = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("-");

    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === employeeId
          ? { ...emp, checkOut: currentTime }
          : emp
      )
    );

    setAttendanceRecords((prev) =>
      prev.map((record) =>
        record.id === employeeId &&
        record.date === date &&
        record.checkOut === "--"
          ? { ...record, checkOut: currentTime }
          : record
      )
    );
  }

  // DAILY REPORT CALCULATIONS

  const dailyReportRecords = attendanceRecords.filter(
    (record) => record.date === reportDate
  );

  const reportPresent = dailyReportRecords.filter(
    (record) => record.status === "Present"
  ).length;

  const reportLate = dailyReportRecords.filter(
    (record) => record.status === "Late"
  ).length;

  // Employees without a check-in record.
  // This does not confirm that they are absent.
  const reportAbsent = Math.max(
    0,
    employees.length - dailyReportRecords.length
  );

  const attendancePercentage =
    employees.length > 0
      ? Math.round(
          (dailyReportRecords.length / employees.length) * 100
        )
      : 0;

  // ATTENDANCE CHART DATA

  const attendanceChartData = [
    {
      name: "Present",
      value: reportPresent,
      color: "#16a36a",
    },
    {
      name: "Late",
      value: reportLate,
      color: "#f59e0b",
    },
    {
      name: "No Check-In",
      value: reportAbsent,
      color: "#ef5350",
    },
  ].filter((item) => item.value > 0);

  // MONTHLY REPORT CALCULATIONS

  const monthlyReportRecords = attendanceRecords.filter(
    (record) => record.date.startsWith(reportMonth)
  );

  const monthlyPresent = monthlyReportRecords.filter(
    (record) => record.status === "Present"
  ).length;

  const monthlyLate = monthlyReportRecords.filter(
    (record) => record.status === "Late"
  ).length;

  const monthlyCheckIns = monthlyReportRecords.length;

  const [monthlyYear, monthlyMonth] = reportMonth
    .split("-")
    .map(Number);

  const daysInReportMonth =
    monthlyYear && monthlyMonth
      ? new Date(monthlyYear, monthlyMonth, 0).getDate()
      : 0;

  const monthlyAttendanceRate =
    employees.length > 0 && daysInReportMonth > 0
      ? Math.round(
          (monthlyCheckIns /
            (employees.length * daysInReportMonth)) *
            100
        )
      : 0;

  // COMMON CSV DOWNLOAD FUNCTION

  const downloadReportCSV = (headers, rows, filename) => {
    if (rows.length === 0) {
      alert("No attendance records available to export!");
      return;
    }

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) =>
        row.map(escapeCSV).join(",")
      ),
    ].join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 0);
  };

  // EXPORT DAILY REPORT

  const exportDailyReportCSV = () => {
    const headers = [
      "Employee ID",
      "Employee Name",
      "Date",
      "Check In",
      "Check Out",
      "Status",
    ];

    const rows = dailyReportRecords.map((record) => [
      record.id,
      record.name,
      record.date,
      record.checkIn,
      record.checkOut,
      record.status,
    ]);

    downloadReportCSV(
      headers,
      rows,
      `Daily_Attendance_${reportDate}.csv`
    );
  };

  // EXPORT MONTHLY REPORT

  const exportMonthlyReportCSV = () => {
    const headers = [
      "Employee ID",
      "Employee Name",
      "Date",
      "Check In",
      "Check Out",
      "Status",
    ];

    const rows = monthlyReportRecords.map((record) => [
      record.id,
      record.name,
      record.date,
      record.checkIn,
      record.checkOut,
      record.status,
    ]);

    downloadReportCSV(
      headers,
      rows,
      `Monthly_Attendance_${reportMonth}.csv`
    );
  };

  return (
    <div className="app-container">

      {/* MOBILE MENU */}
      {mobileMenu && (
        <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <CalendarCheck size={23} />
          </div>
          <div>
            <h2>{adminSettings.companyName}</h2>
            <small>Attendance Checker</small>
          </div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="workspace">
          <span className="workspace-dot"></span>
          <div>
            <strong>Workspace</strong>
            <small>Admin Panel</small>
          </div>
          <ChevronRight size={16} />
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav className="navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.name);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <p className="menu-label">PREFERENCES</p>

        <nav className="navigation">
          <button
            className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
            onClick={() => setActivePage("Settings")}
          >
            <SettingsIcon size={19} />
            <span>Settings</span>
          </button>

          <button
            className={`nav-item ${activePage === "Help Center" ? "active" : ""}`}
            onClick={() => setActivePage("Help Center")}
          >
            <CircleHelp size={19} />
            <span>Help Center</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">✦</div>
            <h4>Attendance made smarter</h4>
            <p>Manage your team attendance in one place.</p>
          </div>

          <div className="admin-profile">
            <div className="profile-avatar">DM</div>
            <div className="profile-info">
              <strong>Admin User</strong>
              <small>Administrator</small>
            </div>
            <LogOut size={17} />
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu-btn" onClick={() => setMobileMenu(true)}>
              <Menu size={22} />
            </button>
            <div>
              <h1>{activePage}</h1>
              <p>Welcome back! Here's what's happening today.</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="search-box">
              <Search size={18} />
              <input
                placeholder="Search anything..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <kbd>⌘ K</kbd>
            </div>

            <NotificationCenter employees={employees} />

            <button
              className="theme-toggle"
              onClick={toggleTheme}
              title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}
              aria-label="Toggle theme"
            >
              {theme === "light" ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            <div className="top-profile">
              <div className="profile-avatar">DM</div>
              <div>
                <strong>{adminSettings.adminName}</strong>
                <small>{adminSettings.adminEmail}</small>
              </div>
            </div>
          </div>
        </header>

        {/* DASHBOARD */}
        {activePage === "Dashboard" && (
          <>
            <section className="welcome-section">
              <div>
                <span className="date-label">
                  <CalendarDays size={15} /> {todayLabel}
                </span>
                <h2>Attendance Overview</h2>
                <p>Track your workforce and attendance performance.</p>
              </div>

              <button className="export-btn">
                <Download size={17} />
                Export Report
              </button>
            </section>

            {/* STAT CARDS */}
            <section className="stats-grid">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div className="stat-card" key={stat.title}>
                    <div className="stat-top">
                      <div className={`stat-icon ${stat.color}`}>
                        <Icon size={21} />
                      </div>
                      <span className="stat-change">
                        <ArrowUpRight size={14} />
                        {stat.change}
                      </span>
                    </div>

                    <p>{stat.title}</p>
                    <h2>{stat.value}</h2>
                    <small>Compared to last month</small>
                  </div>
                );
              })}
            </section>

            {/* CHARTS */}
            <section className="charts-grid">
              <div className="panel attendance-chart">
                <div className="panel-header">
                  <div>
                    <h3>Attendance Trends</h3>
                    <p>Weekly attendance performance</p>
                  </div>
                  <select defaultValue="This Week">
                    <option>This Week</option>
                    <option>Last Week</option>
                  </select>
                </div>

                <div className="chart-legend">
                  <span><i className="legend-dot present-dot"></i> Present</span>
                  <span><i className="legend-dot absent-dot"></i> Absent</span>
                </div>

                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={attendanceData}>
                      <defs>
                        <linearGradient id="presentGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#5278F6" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#5278F6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="present"
                        stroke="#5278F6"
                        strokeWidth={3}
                        fill="url(#presentGradient)"
                      />
                      <Area
                        type="monotone"
                        dataKey="absent"
                        stroke="#F08C8C"
                        strokeWidth={2}
                        fill="none"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="panel hours-chart">
                <div className="panel-header">
                  <div>
                    <h3>Working Hours</h3>
                    <p>Average daily working hours</p>
                  </div>
                </div>

                <h2 className="hours-number">8.2 <span>hrs/day</span></h2>

                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5" />
                      <XAxis dataKey="day" axisLine={false} tickLine={false} />
                      <YAxis hide />
                      <Tooltip />
                      <Bar dataKey="hours" fill="#627FF5" radius={[6, 6, 0, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            {/* EMPLOYEE TABLE */}
            <section className="panel employee-panel">
              <div className="panel-header">
                <div>
                  <h3>Recent Attendance</h3>
                  <p>Today's employee check-in activity</p>
                </div>
                <button className="view-all" onClick={() => setActivePage("Attendance")}>
                  View All <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>EMPLOYEE</th>
                      <th>EMPLOYEE ID</th>
                      <th>CHECK IN</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboardFilteredEmployees.map((employee) => (
                      <tr key={employee.id}>
                        <td>
                          <div className="employee-name">
                            <div className="employee-avatar">{employee.avatar}</div>
                            <div>
                              <strong>{employee.name}</strong>
                              <small>{employee.role}</small>
                            </div>
                          </div>
                        </td>
                        <td>{employee.id}</td>
                        <td>{employee.time}</td>
                        <td>
                          <span className={`status-badge ${employee.status.toLowerCase()}`}>
                            {employee.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {dashboardFilteredEmployees.length === 0 && (
                  <p className="empty-state">No employees found.</p>
                )}
              </div>
            </section>
          </>
        )}

        {/* CALENDAR PAGE */}
        {activePage === "Calendar" && (
          <section className="panel calendar-panel">
            <div className="calendar-heading">
              <div>
                <h2>Attendance Calendar</h2>
                <p>View employee attendance day by day.</p>
              </div>

              <div className="month-controls">
                <button onClick={() => changeMonth(-1)}><ChevronLeft size={19} /></button>
                <strong>{monthName} {year}</strong>
                <button onClick={() => changeMonth(1)}><ChevronRight size={19} /></button>
              </div>
            </div>

            <div className="calendar-legend">
              <span><i className="present-bg"></i> Present</span>
              <span><i className="absent-bg"></i> Absent</span>
              <span><i className="late-bg"></i> Late</span>
              <span><i className="holiday-bg"></i> Holiday</span>
            </div>

            <div className="calendar-grid">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div className="calendar-weekday" key={day}>{day}</div>
              ))}

              {calendarCells.map((day, index) => {
                const status = getStatus(day);
                const isToday =
                  day === today.getDate() &&
                  month === today.getMonth() &&
                  year === today.getFullYear();

                return (
                  <div
                    className={`calendar-day ${status} ${
                      isToday ? "today" : ""
                    } ${selectedDay === day ? "selected" : ""}`}
                    key={index}
                    onClick={() => day && setSelectedDay(day)}
                  >
                    {day && (
                      <>
                        <span className="day-number">{day}</span>
                        <span className="calendar-status">
                          {status === "present" && "Present"}
                          {status === "absent" && "Absent"}
                          {status === "late" && "Late"}
                          {status === "holiday" && "Holiday"}
                          {status === "future" && "—"}
                        </span>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {selectedDay && (
              <div className="selected-date-panel">
                <div className="panel-header">
                  <div>
                    <h3>Attendance Details</h3>
                    <p>
                      {new Date(year, month, selectedDay).toLocaleDateString(
                        "en-US",
                        {
                          weekday: "long",
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )}
                    </p>
                  </div>

                  <span className="selected-date-label">
                    Selected Date
                  </span>
                </div>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>EMPLOYEE</th>
                        <th>EMPLOYEE ID</th>
                        <th>CHECK IN</th>
                        <th>CHECK OUT</th>
                        <th>STATUS</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>

                    <tbody>
                      {employees.map((employee) => (
                        <tr key={employee.id}>
                          <td>
                            <strong>{employee.name}</strong>
                          </td>

                          <td>{employee.id}</td>

                          <td>{employee.time}</td>

                          <td>
                            {employee.status === "Absent"
                              ? "--"
                              : "05:30 PM"}
                          </td>

                          <td>
                            <span
                              className={`status-badge ${employee.status.toLowerCase()}`}
                            >
                              {employee.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="demo-note">
                  These are demonstration records, not actual attendance data.
                </p>
              </div>
            )}

            <div className="calendar-footer">
              <CalendarDays size={18} />
              <span>Calendar currently displays sample attendance data.</span>
            </div>
          </section>
        )}

        {/* EMPLOYEES PAGE */}
        {activePage === "Employees" && (
          <section className="panel employee-panel">
            <div className="panel-header">
              <div>
                <h2>Employee Directory</h2>
                <p>Manage and search your employees.</p>
              </div>
              <button
                className="export-btn"
                onClick={() => setShowAddEmployee(true)}
              >
                + Add Employee
              </button>
            </div>

            <div className="employee-filters">
              <input
                type="text"
                placeholder="Search by name or employee ID..."
                value={employeeSearch}
                onChange={(e) => setEmployeeSearch(e.target.value)}
              />

              <select
                value={employeeStatusFilter}
                onChange={(e) => setEmployeeStatusFilter(e.target.value)}
              >
                <option value="All">All Employees</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Late">Late</option>
              </select>

              <button
                className="export-employee-btn"
                onClick={exportEmployeesCSV}
              >
                <Download size={16} />
                Export CSV
              </button>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>EMPLOYEE</th>
                    <th>ID</th>
                    <th>ROLE</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id}>
                      <td>
                        <div className="employee-name">
                          <div className="employee-avatar">{employee.avatar}</div>
                          <strong>{employee.name}</strong>
                        </div>
                      </td>
                      <td>{employee.id}</td>
                      <td>{employee.role}</td>
                      <td><span className={`status-badge ${employee.status.toLowerCase()}`}>{employee.status}</span></td>
                      <td>
                        <button
                          className="view-employee-btn"
                          onClick={() => setViewEmployee(employee)}
                        >
                          View
                        </button>
                        <button
                          className="edit-employee-btn"
                          onClick={() => handleEditEmployee(employee)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-employee-btn"
                          onClick={() => {
                            const confirmDelete = window.confirm(
                              `Are you sure you want to delete ${employee.name}?`
                            );

                            if (confirmDelete) {
                              setEmployees((prev) =>
                                prev.filter((emp) => emp.id !== employee.id)
                              );
                            }
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </section>
        )}

        {/* ATTENDANCE PAGE */}
        {activePage === "Attendance" && (
          <section className="panel employee-panel">
            <div className="panel-header">
              <div>
                <h2>Attendance Records</h2>
                <p>Employee check-in and check-out records.</p>
              </div>
              <button className="export-btn"><Download size={16}/> Export</button>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>EMPLOYEE</th>
                    <th>DATE</th>
                    <th>CHECK IN</th>
                    <th>CHECK OUT</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee, index) => (
                    <tr key={employee.id}>
                      <td><strong>{employee.name}</strong></td>
                      <td>{todayLabel}</td>
                      <td>{employee.time}</td>
                      <td>{employee.checkOut || "--"}</td>
                      <td>
                        <select
                          className="attendance-status-select"
                          value={employee.status}
                          onChange={(e) => {
                            const newStatus = e.target.value;

                            setEmployees((prev) =>
                              prev.map((emp) =>
                                emp.id === employee.id
                                  ? {
                                      ...emp,
                                      status: newStatus,
                                      time:
                                        newStatus === "Absent"
                                          ? "--"
                                          : emp.time === "--"
                                            ? newStatus === "Late"
                                              ? "09:30 AM"
                                              : "09:00 AM"
                                            : emp.time,
                                    }
                                  : emp
                              )
                            );
                          }}
                        >
                          <option value="Present">Present</option>
                          <option value="Absent">Absent</option>
                          <option value="Late">Late</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="attendance-history">
              <div className="history-header">
                <div>
                  <h2>Attendance History</h2>
                  <p>View employee attendance by date</p>
                </div>

                <input
                  type="date"
                  value={historyDate}
                  onChange={(e) => setHistoryDate(e.target.value)}
                />

                <button
                  className="export-history-btn"
                  onClick={exportAttendanceHistory}
                >
                  <Download size={16} />
                  Export History
                </button>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>EMPLOYEE</th>
                      <th>EMPLOYEE ID</th>
                      <th>DATE</th>
                      <th>CHECK IN</th>
                      <th>CHECK OUT</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {attendanceRecords
                      .filter((record) => record.date === historyDate)
                      .map((record, index) => (
                        <tr key={`${record.id}-${record.date}-${index}`}>
                          <td>{record.name}</td>
                          <td>{record.id}</td>
                          <td>{record.date}</td>
                          <td>{record.checkIn}</td>
                          <td>{record.checkOut}</td>
                          <td>
                            <span
                              className={`status-badge ${record.status.toLowerCase()}`}
                            >
                              {record.status}
                            </span>
                          </td>
                        </tr>
                      ))}

                    {attendanceRecords.filter(
                      (record) => record.date === historyDate
                    ).length === 0 && (
                      <tr>
                        <td colSpan="6" className="no-employees">
                          No attendance records found for this date.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* REPORTS PAGE */}
        {activePage === "Reports" && (
          <section className="reports-container">
            {/* REPORT HEADER */}
            <div className="reports-header">
              <div>
                <h2>Attendance Reports</h2>
                <p>Daily and monthly attendance analytics</p>
              </div>

              <div className="report-header-actions">
                <label htmlFor="report-date">Daily Report:</label>
                <input
                  id="report-date"
                  type="date"
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                />
              </div>
            </div>

            {/* DAILY REPORT CARDS */}
            <div className="report-cards">
              <div className="report-card">
                <span>Total Employees</span>
                <h2>{employees.length}</h2>
                <p>Registered employees</p>
              </div>

              <div className="report-card present-card">
                <span>Present Records</span>
                <h2>{reportPresent}</h2>
                <p>Recorded present check-ins</p>
              </div>

              <div className="report-card absent-card">
                <span>No Check-In</span>
                <h2>{reportAbsent}</h2>
                <p>Employees without a record</p>
              </div>

              <div className="report-card percentage-card">
                <span>Attendance Rate</span>
                <h2>{attendancePercentage}%</h2>
                <p>Based on recorded check-ins</p>
              </div>
            </div>

            {/* ATTENDANCE DISTRIBUTION CHART */}
            <div className="attendance-chart-section">
              <div className="chart-heading">
                <div>
                  <h3>Attendance Distribution</h3>
                  <p>Selected date attendance breakdown</p>
                </div>
              </div>

              {attendanceChartData.length > 0 ? (
                <div className="attendance-pie-chart">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={attendanceChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        innerRadius={60}
                        paddingAngle={4}
                        label
                      >
                        {attendanceChartData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={entry.color}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="no-chart-data">
                  No attendance data available for this date.
                </p>
              )}
            </div>

            {/* DAILY ATTENDANCE TABLE */}
            <div className="report-table-section">
              <div className="report-table-header">
                <div>
                  <h3>Daily Attendance Details</h3>
                  <p>Selected date: {reportDate}</p>
                </div>

                <button
                  className="report-export-btn"
                  onClick={exportDailyReportCSV}
                >
                  <Download size={16} />
                  Export Daily CSV
                </button>
              </div>

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>EMPLOYEE</th>
                      <th>EMPLOYEE ID</th>
                      <th>CHECK IN</th>
                      <th>CHECK OUT</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {dailyReportRecords.map((record, index) => (
                      <tr key={`${record.id}-${record.date}-${index}`}>
                        <td>{record.name}</td>
                        <td>{record.id}</td>
                        <td>{record.checkIn}</td>
                        <td>{record.checkOut}</td>
                        <td>
                          <span
                            className={`status-badge ${record.status.toLowerCase()}`}
                          >
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {dailyReportRecords.length === 0 && (
                      <tr>
                        <td colSpan="5" className="no-employees">
                          No attendance records found for this date.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* MONTHLY ATTENDANCE REPORT */}
            <div className="monthly-report-section">
              <div className="monthly-report-header">
                <div>
                  <h2>Monthly Attendance Report</h2>
                  <p>Monthly employee attendance overview</p>
                </div>

                <div className="monthly-report-actions">
                  <input
                    type="month"
                    value={reportMonth}
                    onChange={(e) => setReportMonth(e.target.value)}
                  />

                  <button
                    className="report-export-btn"
                    onClick={exportMonthlyReportCSV}
                  >
                    <Download size={16} />
                    Export Monthly CSV
                  </button>
                </div>
              </div>

              {/* MONTHLY SUMMARY CARDS */}
              <div className="monthly-report-cards">
                <div className="monthly-report-card">
                  <span>Total Check-In Records</span>
                  <h2>{monthlyCheckIns}</h2>
                </div>

                <div className="monthly-report-card">
                  <span>Present Records</span>
                  <h2>{monthlyPresent}</h2>
                </div>

                <div className="monthly-report-card">
                  <span>Late Records</span>
                  <h2>{monthlyLate}</h2>
                </div>

                <div className="monthly-report-card">
                  <span>Average Daily Attendance</span>
                  <h2>{monthlyAttendanceRate}%</h2>
                </div>
              </div>

              {/* MONTHLY ATTENDANCE TABLE */}
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>EMPLOYEE</th>
                      <th>EMPLOYEE ID</th>
                      <th>DATE</th>
                      <th>CHECK IN</th>
                      <th>CHECK OUT</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {monthlyReportRecords.map((record, index) => (
                      <tr key={`${record.id}-${record.date}-${index}`}>
                        <td>{record.name}</td>
                        <td>{record.id}</td>
                        <td>{record.date}</td>
                        <td>{record.checkIn}</td>
                        <td>{record.checkOut}</td>
                        <td>
                          <span
                            className={`status-badge ${record.status.toLowerCase()}`}
                          >
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {monthlyReportRecords.length === 0 && (
                      <tr>
                        <td colSpan="6" className="no-employees">
                          No records found for this month.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {activePage === "Settings" && <Settings />}

        {activePage === "Help Center" && <HelpCenter />}

        <footer className="footer">
          <span>© 2026 Attendance Checker. All rights reserved.</span>
          <span>Made for smarter attendance management.</span>
        </footer>

      </main>

      {showAddEmployee && (
        <div className="modal-overlay">
          <div className="employee-modal">
            <div className="modal-header">
              <h2>Add New Employee</h2>

              <button
                onClick={() => setShowAddEmployee(false)}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();

                const employeeExists = employees.some(
                  (emp) =>
                    emp.id.trim().toLowerCase() ===
                    newEmployee.id.trim().toLowerCase()
                );

                if (employeeExists) {
                  alert("Employee ID already exists!");
                  return;
                }

                if (
                  !newEmployee.name.trim() ||
                  !newEmployee.id.trim() ||
                  !newEmployee.role.trim()
                ) {
                  alert("Please fill all employee details.");
                  return;
                }

                const employee = {
                  ...newEmployee,
                  name: newEmployee.name.trim(),
                  id: newEmployee.id.trim(),
                  role: newEmployee.role.trim(),
                };

                setEmployees((prev) => [...prev, employee]);

                setNewEmployee({
                  name: "",
                  role: "",
                  id: "",
                  time: "--",
                  status: "Absent",
                });

                setShowAddEmployee(false);
              }}
            >
              <label>Employee Name</label>
              <input
                type="text"
                placeholder="Enter employee name"
                value={newEmployee.name}
                onChange={(e) =>
                  setNewEmployee({
                    ...newEmployee,
                    name: e.target.value,
                  })
                }
                required
              />

              <label>Employee ID</label>
              <input
                type="text"
                placeholder="Example: EMP006"
                value={newEmployee.id}
                onChange={(e) =>
                  setNewEmployee({
                    ...newEmployee,
                    id: e.target.value,
                  })
                }
                required
              />

              <label>Job Role</label>
              <input
                type="text"
                placeholder="Enter job role"
                value={newEmployee.role}
                onChange={(e) =>
                  setNewEmployee({
                    ...newEmployee,
                    role: e.target.value,
                  })
                }
                required
              />

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setShowAddEmployee(false)}
                >
                  Cancel
                </button>

                <button type="submit">
                  Add Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingEmployee && (
        <div className="modal-overlay">
          <div className="employee-modal">
            <div className="modal-header">
              <h2>Edit Employee</h2>

              <button onClick={() => setEditingEmployee(null)}>
                ✕
              </button>
            </div>

            <form onSubmit={saveEditedEmployee}>
              <label>Employee ID</label>
              <input
                type="text"
                value={editingEmployee.id}
                disabled
              />

              <label>Employee Name</label>
              <input
                type="text"
                value={editingEmployee.name}
                onChange={(e) =>
                  setEditingEmployee({
                    ...editingEmployee,
                    name: e.target.value,
                  })
                }
                required
              />

              <label>Job Role</label>
              <input
                type="text"
                value={editingEmployee.role}
                onChange={(e) =>
                  setEditingEmployee({
                    ...editingEmployee,
                    role: e.target.value,
                  })
                }
                required
              />

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={() => setEditingEmployee(null)}
                >
                  Cancel
                </button>

                <button type="submit">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewEmployee && (
        <div className="modal-overlay">
          <div className="employee-modal">
            <div className="modal-header">
              <h2>Employee Details</h2>

              <button onClick={() => setViewEmployee(null)}>
                ✕
              </button>
            </div>

            <div className="employee-details">
              <div className="employee-avatar">
                {viewEmployee.name.charAt(0).toUpperCase()}
              </div>

              <h3>{viewEmployee.name}</h3>
              <p>{viewEmployee.role}</p>

              <div className="employee-info-row">
                <span>Employee ID</span>
                <strong>{viewEmployee.id}</strong>
              </div>

              <div className="employee-info-row">
                <span>Check In</span>
                <strong>{viewEmployee.time}</strong>
              </div>

              <div className="employee-info-row">
                <span>Attendance Status</span>
                <strong>{viewEmployee.status}</strong>
              </div>
            </div>

            <div className="modal-actions">
              <button onClick={() => setViewEmployee(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
