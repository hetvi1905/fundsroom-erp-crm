import { useEffect, useState } from "react";
import api from "../api";
import { Users, Package, FileText, TrendingUp } from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState({ customers: 0, products: 0, challans: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [custRes, prodRes, chalRes] = await Promise.all([
          api.get("/customers"),
          api.get("/products"),
          api.get("/challans")
        ]);
        setStats({
          customers: custRes.data.data.length,
          products: prodRes.data.data.length,
          challans: chalRes.data.data.length
        });
      } catch (err) {
        console.error("Error fetching stats", err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="text-muted">Overview of your operations</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="card card-hover">
          <div className="flex items-center gap-4">
            <div style={{ padding: "1rem", backgroundColor: "var(--accent-light)", color: "var(--accent)", borderRadius: "var(--radius-md)" }}>
              <Users size={24} />
            </div>
            <div>
              <p className="text-muted" style={{ fontSize: "0.875rem" }}>Total Customers</p>
              <h3>{stats.customers}</h3>
            </div>
          </div>
        </div>
        
        <div className="card card-hover">
          <div className="flex items-center gap-4">
            <div style={{ padding: "1rem", backgroundColor: "var(--success-light)", color: "var(--success)", borderRadius: "var(--radius-md)" }}>
              <Package size={24} />
            </div>
            <div>
              <p className="text-muted" style={{ fontSize: "0.875rem" }}>Products</p>
              <h3>{stats.products}</h3>
            </div>
          </div>
        </div>

        <div className="card card-hover">
          <div className="flex items-center gap-4">
            <div style={{ padding: "1rem", backgroundColor: "var(--warning-light)", color: "var(--warning)", borderRadius: "var(--radius-md)" }}>
              <FileText size={24} />
            </div>
            <div>
              <p className="text-muted" style={{ fontSize: "0.875rem" }}>Sales Challans</p>
              <h3>{stats.challans}</h3>
            </div>
          </div>
        </div>

        <div className="card card-hover">
          <div className="flex items-center gap-4">
            <div style={{ padding: "1rem", backgroundColor: "var(--primary-hue)", color: "var(--bg-surface)", borderRadius: "var(--radius-md)" }}>
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-muted" style={{ fontSize: "0.875rem" }}>Performance</p>
              <h3>Good</h3>
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-4 card" style={{ minHeight: "300px", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p className="text-muted">More charts and analytics will appear here.</p>
      </div>
    </div>
  );
}
