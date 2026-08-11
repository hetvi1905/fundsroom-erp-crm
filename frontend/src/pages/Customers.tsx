import { useEffect, useState } from "react";
import api from "../api";
import { Plus, X, Search, Edit } from "lucide-react";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState<any>({});

  const fetchCustomers = async () => {
    try {
      const res = await api.get("/customers");
      setCustomers(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (formData.id) {
        await api.put(`/customers/${formData.id}`, formData);
      } else {
        await api.post("/customers", formData);
      }
      setIsModalOpen(false);
      fetchCustomers();
    } catch (err) {
      alert("Error saving customer");
    }
  };

  const openModal = (customer?: any) => {
    setFormData(customer || {
      name: "", mobile: "", email: "", businessName: "", type: "RETAIL", status: "ACTIVE", address: "", gstNumber: "", notes: ""
    });
    setIsModalOpen(true);
  };

  const filteredCustomers = customers.filter((c: any) => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.businessName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Customers</h1>
          <p className="text-muted">Manage your CRM contacts</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={18} /> Add Customer
        </button>
      </div>

      <div className="card mb-4">
        <div style={{ position: "relative", maxWidth: "400px" }}>
          <Search size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
          <input 
            type="text" 
            placeholder="Search customers..." 
            className="w-full" 
            style={{ paddingLeft: "2.5rem" }}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Business</th>
              <th>Contact</th>
              <th>Type</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={6} style={{ textAlign: "center" }}>Loading...</td></tr> : null}
            {filteredCustomers.map((c: any) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.businessName}</td>
                <td>
                  <div>{c.mobile}</div>
                  <div className="text-muted" style={{ fontSize: "0.8rem" }}>{c.email}</div>
                </td>
                <td><span className="badge badge-info">{c.type}</span></td>
                <td>
                  <span className={`badge ${c.status === 'ACTIVE' ? 'badge-success' : c.status === 'LEAD' ? 'badge-warning' : 'badge-danger'}`}>
                    {c.status}
                  </span>
                </td>
                <td>
                  <button className="btn btn-outline" style={{ padding: "0.4rem" }} onClick={() => openModal(c)}>
                    <Edit size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: "600px" }}>
            <div className="flex justify-between items-center mb-4">
              <h2>{formData.id ? "Edit Customer" : "Add Customer"}</h2>
              <button onClick={() => setIsModalOpen(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input type="text" className="w-full" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Business Name</label>
                <input type="text" className="w-full" required value={formData.businessName} onChange={e => setFormData({...formData, businessName: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile</label>
                <input type="text" className="w-full" required value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="w-full" value={formData.email || ""} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="w-full" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                  <option value="RETAIL">Retail</option>
                  <option value="WHOLESALE">Wholesale</option>
                  <option value="DISTRIBUTOR">Distributor</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="w-full" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                  <option value="LEAD">Lead</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label className="form-label">Address</label>
                <input type="text" className="w-full" required value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
              </div>
              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label className="form-label">Notes</label>
                <textarea className="w-full" rows={3} value={formData.notes || ""} onChange={e => setFormData({...formData, notes: e.target.value})} />
              </div>
              <div style={{ gridColumn: "span 2", display: "flex", justifyContent: "flex-end", gap: "1rem" }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
