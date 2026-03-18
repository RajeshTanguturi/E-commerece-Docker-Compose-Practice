const express  = require("express");
const cors     = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017/shopgrid";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("Order Service connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err.message));

// ── Order Schema ──────────────────────────────────────────────
const orderSchema = new mongoose.Schema({
  productId:   { type: String, required: true },
  productName: { type: String, required: true },
  price:       { type: Number, required: true },
  quantity:    { type: Number, default: 1 },
  status:      { type: String, default: "placed", enum: ["placed", "processing", "delivered", "cancelled"] },
  createdAt:   { type: Date, default: Date.now },
});

const Order = mongoose.model("Order", orderSchema);

// POST /orders
app.post("/orders", async (req, res) => {
  const { productId, productName, price, quantity = 1 } = req.body;
  if (!productId || !productName || price === undefined) {
    return res.status(400).json({ error: "productId, productName and price are required" });
  }
  try {
    const order = await Order.create({ productId, productName, price, quantity });
    res.status(201).json({ message: "Order placed successfully", orderId: order._id, order });
  } catch (err) {
    res.status(500).json({ error: "Failed to create order" });
  }
});

// GET /orders
app.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

// DELETE /orders/:id
app.delete("/orders/:id", async (req, res) => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json({ message: "Order deleted", orderId: req.params.id });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete order" });
  }
});

// PATCH /orders/:id/status
app.patch("/orders/:id/status", async (req, res) => {
  const { status } = req.body;
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: "Failed to update order" });
  }
});

app.get("/health", (req, res) => res.json({ status: "ok", service: "order-service" }));

const PORT = 4002;
app.listen(PORT, () => console.log(`Order Service running on port ${PORT}`));
