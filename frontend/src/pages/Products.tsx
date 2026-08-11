import { useEffect, useState } from "react";
import api from "../api";
import { Plus, X, Search, Edit, Settings } from "lucide-react";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState<any>({});
  const [stockData, setStockData] = useState({ quantity: 0, reason: "" });

  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (formData.id) {
        await api.put(`/products/${formData.id}`, formData);
      } else {
        await api.post("/products", formData);
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      alert("Error saving product");
    }
  };

  const handleStockSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/products/${formData.id}/stock`, stockData);
      setIsStockModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      alert(err.response?.data?.message || "Error adjusting stock");
    }
  };

  const openModal = (product?: any) => {
    setFormData(product || {
      name: "", sku: "", category: "", unitPrice: "", currentStock: 0, minStockAlert: 10, location: ""
    });
    setIsModalOpen(true);
  };

  const openStockModal = (product: any) => {
    setFormData(product);
    setStockData({ quantity: 0, reason: "" });
    setIsStockModalOpen(true);
  };

  const filteredProducts = products.filter((p: any) => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Inventory</h1>
          <p className="text-muted">Manage your products and stock</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={18} /> Add Product
        </button>
      </div>

      <div className="card mb-4">
        <div style={{ position: "relative", maxWidth: "400px" }}>
          <Search size={18} style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
          <input 
            type="text" 
            placeholder="Search products..." 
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
              <th>SKU</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={6} style={{ textAlign: "center" }}>Loading...</td></tr> : null}
            {filteredProducts.map((p: any) => (
              <tr key={p.id}>
                <td><span className="badge badge-warning">{p.sku}</span></td>
                <td style={{ fontWeight: 500 }}>{p.name}</td>
                <td>{p.category}</td>
                <td>${Number(p.unitPrice).toFixed(2)}</td>
                <td>
                  <span className={`badge ${p.currentStock <= p.minStockAlert ? 'badge-danger' : 'badge-success'}`}>
                    {p.currentStock} in stock
                  </span>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button className="btn btn-outline" style={{ padding: "0.4rem" }} onClick={() => openModal(p)}>
                      <Edit size={16} />
                    </button>
                    <button className="btn btn-outline" style={{ padding: "0.4rem" }} onClick={() => openStockModal(p)}>
                      <Settings size={16} />
                    </button>
                  </div>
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
              <h2>{formData.id ? "Edit Product" : "Add Product"}</h2>
              <button onClick={() => setIsModalOpen(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label className="form-label">Name</label>
                <input type="text" className="w-full" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">SKU</label>
                <input type="text" className="w-full" required value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} disabled={!!formData.id} />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <input type="text" className="w-full" required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Unit Price ($)</label>
                <input type="number" step="0.01" className="w-full" required value={formData.unitPrice} onChange={e => setFormData({...formData, unitPrice: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Min Stock Alert</label>
                <input type="number" className="w-full" required value={formData.minStockAlert} onChange={e => setFormData({...formData, minStockAlert: e.target.value})} />
              </div>
              <div className="form-group" style={{ gridColumn: "span 2" }}>
                <label className="form-label">Location (Warehouse/Shelf)</label>
                <input type="text" className="w-full" value={formData.location || ""} onChange={e => setFormData({...formData, location: e.target.value})} />
              </div>
              <div style={{ gridColumn: "span 2", display: "flex", justifyContent: "flex-end", gap: "1rem" }}>
                <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isStockModalOpen && (
        <div className="modal-overlay" onClick={() => setIsStockModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2>Adjust Stock: {formData.name}</h2>
              <button onClick={() => setIsStockModalOpen(false)}><X size={24} /></button>
            </div>
            <p className="text-muted mb-4">Current Stock: {formData.currentStock}</p>
            <form onSubmit={handleStockSave}>
              <div className="form-group">
                <label className="form-label">Quantity (+ to add, - to remove)</label>
                <input type="number" className="w-full" required value={stockData.quantity} onChange={e => setStockData({...stockData, quantity: Number(e.target.value)})} />
              </div>
              <div className="form-group">
                <label className="form-label">Reason</label>
                <input type="text" className="w-full" required placeholder="e.g. Received new shipment" value={stockData.reason} onChange={e => setStockData({...stockData, reason: e.target.value})} />
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <button type="button" className="btn btn-outline" onClick={() => setIsStockModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Apply Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
