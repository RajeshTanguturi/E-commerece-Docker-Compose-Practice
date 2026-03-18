const express  = require("express");
const cors     = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017/shopgrid";

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("Product Service connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err.message));

const productSchema = new mongoose.Schema({
  id:          { type: String, required: true, unique: true },
  name:        { type: String, required: true },
  price:       { type: Number, required: true },
  emoji:       { type: String, default: "📦" },
  tag:         { type: String, default: null },
  description: { type: String, default: "" },
  stock:       { type: Number, default: 99 },
});

const Product = mongoose.model("Product", productSchema);

// GET all products
app.get("/products", async (req, res) => {
  try {
    const products = await Product.find({}, { _id: 0, __v: 0 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

// GET single product
app.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.id }, { _id: 0, __v: 0 });
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

// POST /products — add a new product
app.post("/products", async (req, res) => {
  const { name, price, emoji, tag, description, stock } = req.body;
  if (!name || price === undefined) {
    return res.status(400).json({ error: "name and price are required" });
  }
  try {
    const id = "p" + Date.now();
    const product = await Product.create({ id, name, price, emoji: emoji || "📦", tag: tag || null, description: description || "", stock: stock || 99 });
    const plain = product.toObject();
    delete plain._id; delete plain.__v;
    res.status(201).json(plain);
  } catch (err) {
    res.status(500).json({ error: "Failed to create product" });
  }
});

// DELETE /products/:id
app.delete("/products/:id", async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({ id: req.params.id });
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json({ message: "Product deleted", id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete product" });
  }
});

app.get("/health", (req, res) => res.json({ status: "ok", service: "product-service" }));

const PORT = 4001;
app.listen(PORT, () => console.log(`Product Service running on port ${PORT}`));
