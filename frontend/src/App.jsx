import { useState, useEffect, useCallback } from "react";

const API = import.meta.env.VITE_API_GATEWAY_URL || "http://localhost:5000";

/* ─── helpers ─────────────────────────────────────────────── */
function tagBadge(tag) {
  if (!tag) return null;
  const map = {
    Bestseller: "badge-purple",
    Popular:    "badge-pink",
    New:        "badge-green",
    Sale:       "badge-yellow",
  };
  return <span className={`badge ${map[tag] || "badge-gray"}`}>{tag}</span>;
}

function stockClass(n) {
  if (n <= 10) return "low";
  if (n <= 30) return "medium";
  return "good";
}

function statusBadge(status) {
  const map = {
    placed:     "badge-purple",
    processing: "badge-yellow",
    delivered:  "badge-green",
    cancelled:  "badge-gray",
  };
  return <span className={`badge ${map[status] || "badge-gray"}`}>{status}</span>;
}

function fmtDate(ts) {
  return new Date(ts).toLocaleString(undefined, {
    month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

/* ─── Toast system ──────────────────────────────────────────── */
let _toastId = 0;

function ToastContainer({ toasts, dismiss }) {
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast ${t.type}`}
          onClick={() => dismiss(t.id)}
          style={{ cursor: "pointer" }}
        >
          <span>{t.icon}</span>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}

function useToasts() {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((msg, type = "info", icon = "ℹ️") => {
    const id = ++_toastId;
    setToasts((prev) => [...prev, { id, msg, type, icon }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return { toasts, push, dismiss };
}

/* ─── Spinner ──────────────────────────────────────────────── */
function Spinner() {
  return (
    <div className="spinner-wrap">
      <div className="spinner" />
    </div>
  );
}

/* ─── Quantity stepper ─────────────────────────────────────── */
function QtyStepper({ value, onChange, min = 1, max = 99 }) {
  return (
    <div className="qty-stepper">
      <button className="qty-btn" onClick={() => onChange(Math.max(min, value - 1))}>−</button>
      <span className="qty-value">{value}</span>
      <button className="qty-btn" onClick={() => onChange(Math.min(max, value + 1))}>+</button>
    </div>
  );
}

/* ─── Product Card ─────────────────────────────────────────── */
function ProductCard({ product, onOrder, onDelete, ordering }) {
  const [qty, setQty] = useState(1);

  return (
    <div className="product-card">
      <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
        <div className="product-emoji-wrap">{product.emoji || "📦"}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="product-header">
            <h3 className="product-name">{product.name}</h3>
            {tagBadge(product.tag)}
          </div>
          <p className="product-desc" style={{ marginTop: 6 }}>{product.description}</p>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <QtyStepper value={qty} onChange={setQty} max={product.stock || 99} />
        <span className={`product-stock ${stockClass(product.stock)}`}>
          {product.stock != null ? `${product.stock} in stock` : ""}
        </span>
      </div>

      <div className="product-footer">
        <span className="product-price">${(product.price * qty).toFixed(2)}</span>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="product-delete-btn"
            title="Remove product"
            onClick={() => onDelete(product)}
          >
            🗑
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => onOrder(product, qty)}
            disabled={ordering}
          >
            {ordering ? "…" : "Order"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Add Product Modal ────────────────────────────────────── */
const EMOJIS = ["📦","🎧","⌨️","🖥️","🖱️","📷","💻","🔌","💡","🎮","📱","🖨️","⌚","🎙️","📡"];

function AddProductModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    name: "", price: "", emoji: "📦", tag: "", description: "", stock: "99",
  });
  const [saving, setSaving] = useState(false);

  function set(key, val) { setForm((f) => ({ ...f, [key]: val })); }

  async function handleSubmit() {
    if (!form.name.trim() || !form.price) return;
    setSaving(true);
    await onAdd({
      name: form.name.trim(),
      price: parseFloat(form.price),
      emoji: form.emoji,
      tag: form.tag || null,
      description: form.description.trim(),
      stock: parseInt(form.stock) || 99,
    });
    setSaving(false);
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h3 className="modal-title">➕ Add New Product</h3>

        <div className="form-grid">
          <div className="form-group full">
            <label className="form-label">Product Name *</label>
            <input
              className="form-input"
              placeholder="e.g. USB-C Charger"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Price ($) *</label>
            <input
              className="form-input"
              type="number"
              min="0"
              step="0.01"
              placeholder="29.99"
              value={form.price}
              onChange={(e) => set("price", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Stock</label>
            <input
              className="form-input"
              type="number"
              min="0"
              placeholder="99"
              value={form.stock}
              onChange={(e) => set("stock", e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Emoji Icon</label>
            <select
              className="form-select"
              value={form.emoji}
              onChange={(e) => set("emoji", e.target.value)}
            >
              {EMOJIS.map((e) => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Tag</label>
            <select
              className="form-select"
              value={form.tag}
              onChange={(e) => set("tag", e.target.value)}
            >
              <option value="">— None —</option>
              <option value="Bestseller">Bestseller</option>
              <option value="Popular">Popular</option>
              <option value="New">New</option>
              <option value="Sale">Sale</option>
            </select>
          </div>

          <div className="form-group full">
            <label className="form-label">Description</label>
            <input
              className="form-input"
              placeholder="Short product description…"
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>
        </div>

        <div className="form-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={saving || !form.name.trim() || !form.price}
          >
            {saving ? "Saving…" : "Add Product"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Products Tab ─────────────────────────────────────────── */
function ProductsTab({ products, setProducts, orders, toast }) {
  const [search, setSearch]     = useState("");
  const [filter, setFilter]     = useState("all");
  const [orderingId, setOrderId] = useState(null);
  const [showModal, setModal]   = useState(false);

  const tags = ["all", "Bestseller", "Popular", "New", "Sale"];

  const visible = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                        (p.description || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || p.tag === filter;
    return matchSearch && matchFilter;
  });

  async function handleOrder(product, qty) {
    setOrderId(product.id);
    try {
      const res = await fetch(`${API}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          productName: product.name,
          price: product.price * qty,
          quantity: qty,
        }),
      });
      if (!res.ok) throw new Error();
      toast.push(`✓ Ordered ${qty}× ${product.name}`, "success", "🛍️");
    } catch {
      toast.push("Failed to place order.", "error", "❌");
    } finally {
      setOrderId(null);
    }
  }

  async function handleDelete(product) {
    if (!confirm(`Delete "${product.name}"?`)) return;
    try {
      const res = await fetch(`${API}/products/${product.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      toast.push(`Deleted "${product.name}"`, "info", "🗑️");
    } catch {
      toast.push("Failed to delete product.", "error", "❌");
    }
  }

  async function handleAdd(data) {
    try {
      const res = await fetch(`${API}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
      const product = await res.json();
      setProducts((prev) => [...prev, product]);
      setModal(false);
      toast.push(`Added "${product.name}"`, "success", "✅");
    } catch {
      toast.push("Failed to add product.", "error", "❌");
    }
  }

  return (
    <div>
      {/* Summary */}
      <div className="summary-row">
        <div className="summary-card">
          <div className="summary-card-label">Total Products</div>
          <div className="summary-card-value accent">{products.length}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Showing</div>
          <div className="summary-card-value">{visible.length}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Total Orders</div>
          <div className="summary-card-value green">{orders.length}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Revenue</div>
          <div className="summary-card-value yellow">
            ${orders.reduce((s, o) => s + (o.price || 0), 0).toFixed(0)}
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="section-header">
        <div>
          <h2 className="section-title">Product Catalogue</h2>
          <p className="section-sub">Browse, search and order products — all data from MongoDB</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>
          ＋ Add Product
        </button>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {tags.map((t) => (
          <button
            key={t}
            className={`filter-btn ${filter === t ? "active" : ""}`}
            onClick={() => setFilter(t)}
          >
            {t === "all" ? "All" : t}
          </button>
        ))}
      </div>

      {/* Grid */}
      {visible.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <div className="empty-state-title">No products found</div>
          <div className="empty-state-text">
            {search || filter !== "all"
              ? "Try clearing your search or filter."
              : "Add your first product using the button above."}
          </div>
        </div>
      ) : (
        <div className="products-grid">
          {visible.map((p, i) => (
            <div key={p.id} style={{ animationDelay: `${i * 50}ms` }}>
              <ProductCard
                product={p}
                onOrder={handleOrder}
                onDelete={handleDelete}
                ordering={orderingId === p.id}
              />
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <AddProductModal onClose={() => setModal(false)} onAdd={handleAdd} />
      )}
    </div>
  );
}

/* ─── Orders Tab ───────────────────────────────────────────── */
function OrdersTab({ orders, setOrders, toast }) {
  const [search, setSearch]   = useState("");
  const [filter, setFilter]   = useState("all");

  const statuses = ["all", "placed", "processing", "delivered", "cancelled"];

  const visible = orders.filter((o) => {
    const matchSearch = o.productName.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || o.status === filter;
    return matchSearch && matchFilter;
  });

  async function handleDelete(id) {
    try {
      const res = await fetch(`${API}/orders/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setOrders((prev) => prev.filter((o) => o._id !== id));
      toast.push("Order removed", "info", "🗑️");
    } catch {
      toast.push("Failed to delete order.", "error", "❌");
    }
  }

  async function handleStatus(id, status) {
    try {
      const res = await fetch(`${API}/orders/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      setOrders((prev) => prev.map((o) => o._id === id ? { ...o, status } : o));
      toast.push(`Status → ${status}`, "info", "🔄");
    } catch {
      toast.push("Failed to update status.", "error", "❌");
    }
  }

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((s, o) => s + (o.price || 0), 0);

  return (
    <div>
      {/* Summary */}
      <div className="summary-row">
        <div className="summary-card">
          <div className="summary-card-label">Total Orders</div>
          <div className="summary-card-value accent">{orders.length}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Revenue</div>
          <div className="summary-card-value green">${totalRevenue.toFixed(2)}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Delivered</div>
          <div className="summary-card-value yellow">
            {orders.filter((o) => o.status === "delivered").length}
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Pending</div>
          <div className="summary-card-value">
            {orders.filter((o) => o.status === "placed" || o.status === "processing").length}
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="section-header">
        <div>
          <h2 className="section-title">Order History</h2>
          <p className="section-sub">Persisted in MongoDB — survives page refresh</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search orders…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {statuses.map((s) => (
          <button
            key={s}
            className={`filter-btn ${filter === s ? "active" : ""}`}
            onClick={() => setFilter(s)}
          >
            {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {/* List */}
      {visible.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🛒</div>
          <div className="empty-state-title">No orders yet</div>
          <div className="empty-state-text">
            {search || filter !== "all"
              ? "Try clearing your search or filter."
              : "Head to the Products tab and place your first order!"}
          </div>
        </div>
      ) : (
        <div className="orders-list">
          {visible.map((o, i) => (
            <div key={o._id} className="order-card" style={{ animationDelay: `${i * 40}ms` }}>
              <div className="order-left">
                <div className={`order-dot ${o.status || "placed"}`} />
                <div className="order-info">
                  <div className="order-name">{o.productName}</div>
                  <div className="order-meta">
                    {o.quantity && o.quantity > 1 && `Qty: ${o.quantity} · `}
                    {fmtDate(o.createdAt)}
                  </div>
                </div>
              </div>
              <div className="order-right">
                <span className="order-price">${(o.price || 0).toFixed(2)}</span>

                <select
                  className="status-select"
                  value={o.status || "placed"}
                  onChange={(e) => handleStatus(o._id, e.target.value)}
                >
                  <option value="placed">Placed</option>
                  <option value="processing">Processing</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>

                {statusBadge(o.status || "placed")}

                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDelete(o._id)}
                  title="Delete order"
                >
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Recommendations Tab ──────────────────────────────────── */
function RecsTab({ recs, loading }) {
  if (loading) return <Spinner />;

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-title">Recommended for You</h2>
          <p className="section-sub">Powered by the Python / Flask Recommendation Service · reads from MongoDB</p>
        </div>
      </div>

      {recs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🤔</div>
          <div className="empty-state-title">No recommendations</div>
          <div className="empty-state-text">The recommendation service might still be starting up.</div>
        </div>
      ) : (
        <div className="recs-grid">
          {recs.map((r, i) => (
            <div
              key={r.id}
              className="rec-card"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <span className="rec-emoji">{r.emoji || "🌟"}</span>
              <div>
                <div className="rec-name">{r.name}</div>
                <div className="rec-price">${r.price}</div>
                <div style={{ marginTop: 6, fontSize: "0.78rem", color: "var(--text-muted)" }}>
                  Recommended based on price
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <hr className="divider" />

      <div className="section-header">
        <div>
          <h2 className="section-title">How It Works</h2>
        </div>
      </div>

      <div className="summary-row" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
        {[
          { icon: "🖥️", title: "Frontend (React)", desc: "Sends GET /recommendations to the API Gateway." },
          { icon: "🔀", title: "API Gateway (Node)", desc: "Proxies the request to the recommendation service." },
          { icon: "🐍", title: "Rec. Service (Flask)", desc: "Queries MongoDB and returns the 2 cheapest products." },
          { icon: "🍃", title: "MongoDB", desc: "Single source of truth for products, orders & recommendations." },
        ].map((c) => (
          <div key={c.title} className="summary-card" style={{ gap: 8, display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: "1.8rem" }}>{c.icon}</div>
            <div style={{ fontFamily: "var(--font-head)", fontWeight: 700, fontSize: "0.95rem" }}>{c.title}</div>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", lineHeight: 1.5 }}>{c.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Root App ─────────────────────────────────────────────── */
export default function App() {
  const [tab, setTab]           = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders]     = useState([]);
  const [recs, setRecs]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [recsLoading, setRecsL] = useState(true);
  const toast                   = useToasts();

  // Load everything on mount — orders come from DB so they survive refresh
  useEffect(() => {
    Promise.all([
      fetch(`${API}/products`).then((r) => r.json()),
      fetch(`${API}/orders`).then((r) => r.json()),
    ])
      .then(([prods, ords]) => {
        setProducts(Array.isArray(prods) ? prods : []);
        setOrders(Array.isArray(ords) ? ords : []);
      })
      .catch(() => toast.push("Could not reach API Gateway.", "error", "❌"))
      .finally(() => setLoading(false));

    fetch(`${API}/recommendations`)
      .then((r) => r.json())
      .then((data) => setRecs(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setRecsL(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const TABS = [
    { id: "products",       label: "Products",       icon: "🛍️",  count: products.length },
    { id: "orders",         label: "Orders",         icon: "📦",  count: orders.length },
    { id: "recommendations",label: "Picks for You",  icon: "✨",  count: recs.length },
  ];

  return (
    <div className="app-wrapper">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-inner">
          <div className="logo">Shop<span>Grid</span></div>

          <div className="nav-tabs">
            {TABS.map((t) => (
              <button
                key={t.id}
                className={`nav-tab ${tab === t.id ? "active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                <span>{t.icon}</span>
                <span>{t.label}</span>
                {t.count > 0 && <span className="tab-count">{t.count}</span>}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="hero" style={{ padding: "56px 24px 40px" }}>
        <div style={{ maxWidth: 1320, margin: "0 auto" }}>
          <p className="hero-eyebrow">Mini E-Commerce · Microservices Demo</p>
          <h1 className="hero-title">
            Real products. Real orders.<br />
            <span className="highlight">Powered by MongoDB.</span>
          </h1>
          <p className="hero-sub">
            React · Node.js · Python · MongoDB · Redis — all containerised with Docker Compose.
            Orders persist across page refreshes.
          </p>
          <div className="hero-stats">
            <div className="hero-stat">
              <span className="hero-stat-value">{products.length}</span>
              <span className="hero-stat-label">Products</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-value">{orders.length}</span>
              <span className="hero-stat-label">Orders</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-value">
                ${orders.filter(o => o.status !== "cancelled").reduce((s, o) => s + (o.price || 0), 0).toFixed(0)}
              </span>
              <span className="hero-stat-label">Revenue</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-value">7</span>
              <span className="hero-stat-label">Services</span>
            </div>
          </div>
        </div>
      </div>

      {/* Page content */}
      <div className="page-content" style={{ paddingTop: 36, paddingBottom: 48 }}>
        {loading ? (
          <Spinner />
        ) : (
          <>
            {tab === "products" && (
              <ProductsTab
                products={products}
                setProducts={setProducts}
                orders={orders}
                toast={toast}
              />
            )}
            {tab === "orders" && (
              <OrdersTab
                orders={orders}
                setOrders={setOrders}
                toast={toast}
              />
            )}
            {tab === "recommendations" && (
              <RecsTab recs={recs} loading={recsLoading} />
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-inner">
          <span>ShopGrid — Microservices Demo</span>
          <span>React · Node.js · Python · MongoDB · Redis · Docker</span>
        </div>
      </footer>

      {/* Toasts */}
      <ToastContainer toasts={toast.toasts} dismiss={toast.dismiss} />
    </div>
  );
}
