import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Users, Package, FileText, LogOut, Sun, Moon } from "lucide-react";
import { useState, useEffect } from "react";

export default function Layout() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState<"light" | "dark">(
    (localStorage.getItem("theme") as "light" | "dark") || "light"
  );
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="app-container">
      <aside className="sidebar glass">
        <div style={{ padding: "1rem", marginBottom: "2rem" }}>
          <h2 style={{ color: "var(--accent)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <div style={{ width: 32, height: 32, borderRadius: "8px", background: "var(--accent)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold" }}>F</div>
            Fundsroom
          </h2>
          <p className="text-muted" style={{ fontSize: "0.8rem", marginTop: "0.5rem" }}>Welcome, {user.username}</p>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: "0.5rem", flex: 1 }}>
          <NavLink to="/" className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
            <LayoutDashboard size={20} /> Dashboard
          </NavLink>
          <NavLink to="/customers" className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
            <Users size={20} /> Customers (CRM)
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
            <Package size={20} /> Inventory
          </NavLink>
          <NavLink to="/challans" className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
            <FileText size={20} /> Sales Challans
          </NavLink>
        </nav>

        <div style={{ display: "flex", gap: "1rem", marginTop: "auto", borderTop: "1px solid var(--border)", paddingTop: "1rem" }}>
          <button onClick={toggleTheme} className="btn btn-outline" style={{ flex: 1, padding: "0.5rem" }}>
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button onClick={handleLogout} className="btn btn-danger" style={{ flex: 1, padding: "0.5rem" }}>
            <LogOut size={18} />
          </button>
        </div>
      </aside>
      
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
