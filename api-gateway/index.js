const express = require("express");
const fetch   = require("node-fetch");
const cors    = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const PRODUCT_URL        = process.env.PRODUCT_SERVICE_URL        || "http://product-service:4001";
const ORDER_URL          = process.env.ORDER_SERVICE_URL          || "http://order-service:4002";
const RECOMMENDATION_URL = process.env.RECOMMENDATION_SERVICE_URL || "http://recommendation-service:4003";

// Helper: proxy a request to a backend service
async function proxy(res, url, options = {}) {
  try {
    const response = await fetch(url, options);
    const data     = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    console.error("Proxy error →", url, err.message);
    res.status(502).json({ error: "Upstream service unavailable" });
  }
}

// ── Health ─────────────────────────────────────────────────────
app.get("/health", (req, res) => res.json({ status: "ok", service: "api-gateway" }));

// ── Products ───────────────────────────────────────────────────
app.get   ("/products",     (req, res) => proxy(res, `${PRODUCT_URL}/products`));
app.get   ("/products/:id", (req, res) => proxy(res, `${PRODUCT_URL}/products/${req.params.id}`));
app.post  ("/products",     (req, res) => proxy(res, `${PRODUCT_URL}/products`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(req.body),
}));
app.delete("/products/:id", (req, res) => proxy(res, `${PRODUCT_URL}/products/${req.params.id}`, { method: "DELETE" }));

// ── Orders ─────────────────────────────────────────────────────
app.get   ("/orders",           (req, res) => proxy(res, `${ORDER_URL}/orders`));
app.post  ("/orders",           (req, res) => proxy(res, `${ORDER_URL}/orders`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(req.body),
}));
app.delete("/orders/:id",       (req, res) => proxy(res, `${ORDER_URL}/orders/${req.params.id}`, { method: "DELETE" }));
app.patch ("/orders/:id/status",(req, res) => proxy(res, `${ORDER_URL}/orders/${req.params.id}/status`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(req.body),
}));

// ── Recommendations ────────────────────────────────────────────
app.get("/recommendations", (req, res) => proxy(res, `${RECOMMENDATION_URL}/recommendations`));

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
  console.log(`  -> ${PRODUCT_URL}`);
  console.log(`  -> ${ORDER_URL}`);
  console.log(`  -> ${RECOMMENDATION_URL}`);
});
