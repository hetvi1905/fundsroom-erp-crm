import { useEffect, useState } from "react";
import api from "../api";
import { Plus, X, Search, CheckCircle, FileText } from "lucide-react";

export default function Challans() {
  const [challans, setChallans] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  
  const [selectedChallan, setSelectedChallan] = useState<any>(null);
  const [formData, setFormData] = useState<any>({ customerId: "", items: [], status: "DRAFT" });
  const [currentItem, setCurrentItem] = useState({ productId: "", quantity: 1 });

  const fetchData = async () => {
    try {
      const [chalRes, custRes, prodRes] = await Promise.all([
        api.get("/challans"),
        api.get("/customers"),
        api.get("/products")
      ]);
      setChallans(chalRes.data.data);
      setCustomers(custRes.data.data);
      setProducts(prodRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async (e: React.FormEvent, statusOverride?: string) => {
    e.preventDefault();
    if (formData.items.length === 0) return alert("Add at least one product");
    try {
      await api.post("/challans", { ...formData, status: statusOverride || formData.status });
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Error creating challan");
    }
  };

  const handleStatusUpdate = async (id: number, status: string) => {
    if (!window.confirm(`Are you sure you want to mark this challan as ${status}?`)) return;
    try {
      await api.put(`/challans/${id}/status`, { status });
      setIsViewModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Error updating status");
    }
  };

  const addItem = () => {
    if (!currentItem.productId || currentItem.quantity <= 0) return;
    const prod: any = products.find((p: any) => p.id === Number(currentItem.productId));
    if (!prod) return;
    
    setFormData({
      ...formData,
      items: [...formData.items, { ...currentItem, name: prod.name, unitPrice: prod.unitPrice, stock: prod.currentStock }]
    });
    setCurrentItem({ productId: "", quantity: 1 });
  };

  const removeItem = (index: number) => {
    const newItems = [...formData.items];
    newItems.splice(index, 1);
    setFormData({ ...formData, items: newItems });
  };

  const viewChallan = async (id: number) => {
    try {
      const res = await api.get(`/challans/${id}`);
      setSelectedChallan(res.data.data);
      setIsViewModalOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredChallans = challans.filter((c: any) => 
    c.challanNumber.toLowerCase().includes(search.toLowerCase()) || 
    c.customer.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Sales Challans</h1>
          <p className="text-muted">Manage your sales orders and dispatch</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setFormData({ customerId: "", items: [], status: "DRAFT" }); setIsModalOpen(true); }}>
          <Plus size={18} /> Create Challan
        </button>
      </div>

      <div className="card mb-4">
        <div style={{ position: "relative", maxWidth: "400px" }}>
          <Search size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
          <input 
            type="text" 
            placeholder="Search challans..." 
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
              <th>Challan No.</th>
              <th>Customer</th>
              <th>Total Qty</th>
              <th>Status</th>
              <th>Created Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={6} style={{ textAlign: "center" }}>Loading...</td></tr> : null}
            {filteredChallans.map((c: any) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 500 }}>{c.challanNumber}</td>
                <td>{c.customer.name}</td>
                <td>{c.totalQuantity} items</td>
                <td>
                  <span className={`badge ${c.status === 'CONFIRMED' ? 'badge-success' : c.status === 'DRAFT' ? 'badge-warning' : 'badge-danger'}`}>
                    {c.status}
                  </span>
                </td>
                <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                <td>
                  <button className="btn btn-outline" style={{ padding: "0.4rem" }} onClick={() => viewChallan(c.id)}>
                    <FileText size={16} /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: "800px" }}>
            <div className="flex justify-between items-center mb-4">
              <h2>Create Sales Challan</h2>
              <button onClick={() => setIsModalOpen(false)}><X size={24} /></button>
            </div>
            
            <form onSubmit={e => handleSave(e, "DRAFT")}>
              <div className="form-group">
                <label className="form-label">Customer</label>
                <select className="w-full" required value={formData.customerId} onChange={e => setFormData({...formData, customerId: e.target.value})}>
                  <option value="">Select Customer...</option>
                  {customers.map((c: any) => <option key={c.id} value={c.id}>{c.name} ({c.businessName})</option>)}
                </select>
              </div>

              <div className="card mb-4" style={{ backgroundColor: "var(--bg-main)", padding: "1rem" }}>
                <h4 className="mb-4">Add Products</h4>
                <div className="flex gap-4 items-end mb-4">
                  <div style={{ flex: 2 }}>
                    <label className="form-label">Product</label>
                    <select className="w-full" value={currentItem.productId} onChange={e => setCurrentItem({...currentItem, productId: e.target.value})}>
                      <option value="">Select Product...</option>
                      {products.map((p: any) => (
                        <option key={p.id} value={p.id}>{p.name} (Stock: {p.currentStock}) - ${p.unitPrice}</option>
                      ))}
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label className="form-label">Quantity</label>
                    <input type="number" min="1" className="w-full" value={currentItem.quantity} onChange={e => setCurrentItem({...currentItem, quantity: Number(e.target.value)})} />
                  </div>
                  <button type="button" className="btn btn-outline" onClick={addItem}>Add</button>
                </div>

                {formData.items.length > 0 && (
                  <table style={{ background: "var(--bg-surface)" }}>
                    <thead>
                      <tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th><th></th></tr>
                    </thead>
                    <tbody>
                      {formData.items.map((item: any, idx: number) => (
                        <tr key={idx}>
                          <td>
                            {item.name}
                            {item.quantity > item.stock && <div className="text-danger" style={{ fontSize: "0.8rem" }}>Warning: Stock too low ({item.stock} available)</div>}
                          </td>
                          <td>${Number(item.unitPrice).toFixed(2)}</td>
                          <td>{item.quantity}</td>
                          <td>${(Number(item.unitPrice) * item.quantity).toFixed(2)}</td>
                          <td>
                            <button type="button" className="text-danger" onClick={() => removeItem(idx)}><X size={16} /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" onClick={e => handleSave(e, "DRAFT")}>Save as Draft</button>
                <button type="button" className="btn btn-primary" style={{ backgroundColor: "var(--success)" }} onClick={e => handleSave(e, "CONFIRMED")}>
                  <CheckCircle size={18} /> Confirm & Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isViewModalOpen && selectedChallan && (
        <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: "800px" }}>
            <div className="flex justify-between items-center mb-4">
              <h2>Challan {selectedChallan.challanNumber}</h2>
              <button onClick={() => setIsViewModalOpen(false)}><X size={24} /></button>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <p className="text-muted">Customer</p>
                <h4>{selectedChallan.customer.name}</h4>
                <p>{selectedChallan.customer.address}</p>
                <p>{selectedChallan.customer.mobile}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p className="text-muted">Status</p>
                <span className={`badge ${selectedChallan.status === 'CONFIRMED' ? 'badge-success' : selectedChallan.status === 'DRAFT' ? 'badge-warning' : 'badge-danger'}`}>
                  {selectedChallan.status}
                </span>
                <p className="mt-4 text-muted">Created By</p>
                <p>{selectedChallan.createdBy.username}</p>
              </div>
            </div>

            <table className="mb-4">
              <thead>
                <tr><th>SKU</th><th>Product</th><th>Unit Price</th><th>Quantity</th><th>Total</th></tr>
              </thead>
              <tbody>
                {selectedChallan.items.map((item: any) => (
                  <tr key={item.id}>
                    <td>{item.skuSnapshot}</td>
                    <td>{item.productNameSnapshot}</td>
                    <td>${Number(item.unitPriceSnapshot).toFixed(2)}</td>
                    <td>{item.quantity}</td>
                    <td>${(Number(item.unitPriceSnapshot) * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {selectedChallan.status === "DRAFT" && (
              <div className="flex justify-end gap-2 mt-4 pt-4" style={{ borderTop: "1px solid var(--border)" }}>
                <button className="btn btn-danger" onClick={() => handleStatusUpdate(selectedChallan.id, "CANCELLED")}>Cancel Challan</button>
                <button className="btn btn-primary" style={{ backgroundColor: "var(--success)" }} onClick={() => handleStatusUpdate(selectedChallan.id, "CONFIRMED")}>Confirm & Dispatch</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
