import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { Lock, User } from "lucide-react";

export default function Login({ setIsAuthenticated }: { setIsAuthenticated: (val: boolean) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { username, password });
      if (res.data.success) {
        localStorage.setItem("token", res.data.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.data.user));
        setIsAuthenticated(true);
        navigate("/");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", backgroundColor: "var(--bg-main)" }}>
      <div className="card glass" style={{ width: "100%", maxWidth: "400px" }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ width: 48, height: 48, borderRadius: "12px", background: "var(--accent)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "bold", fontSize: "1.5rem", margin: "0 auto 1rem" }}>F</div>
          <h2>Fundsroom ERP</h2>
          <p className="text-muted">Sign in to your account</p>
        </div>

        {error && <div style={{ padding: "0.75rem", backgroundColor: "var(--danger-light)", color: "var(--danger)", borderRadius: "var(--radius-sm)", marginBottom: "1rem", textAlign: "center" }}>{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <div style={{ position: "relative" }}>
              <User size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              <input 
                type="text" 
                className="w-full" 
                style={{ paddingLeft: "2.5rem" }} 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                required 
              />
            </div>
          </div>
          
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: "relative" }}>
              <Lock size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
              <input 
                type="password" 
                className="w-full" 
                style={{ paddingLeft: "2.5rem" }} 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required 
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={loading} style={{ padding: "0.8rem", fontSize: "1rem", marginTop: "1rem" }}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        
        <div style={{ marginTop: "2rem", textAlign: "center", fontSize: "0.875rem" }} className="text-muted">
          Test Credentials:<br/>
          Admin: <b>admin</b> / <b>admin123</b><br/>
          Sales: <b>sales</b> / <b>sales123</b>
        </div>
      </div>
    </div>
  );
}
