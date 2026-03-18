const mongoose = require("mongoose");

const MONGO_URI = process.env.MONGO_URI || "mongodb://mongo:27017/shopgrid";

const productSchema = new mongoose.Schema({
  id:          { type: String, required: true, unique: true },
  name:        { type: String, required: true },
  price:       { type: Number, required: true },
  emoji:       { type: String },
  tag:         { type: String, default: null },
  description: { type: String },
  stock:       { type: Number, default: 99 },
});

const Product = mongoose.model("Product", productSchema);

const PRODUCTS = [
  { id: "p1", name: "Wireless Headphones", price: 79,  emoji: "🎧", tag: "Bestseller", stock: 42, description: "Crystal-clear sound with 30-hour battery life and active noise cancellation." },
  { id: "p2", name: "Mechanical Keyboard",  price: 120, emoji: "⌨️", tag: "Popular",   stock: 18, description: "Tactile switches, RGB backlight, and a full aluminium frame." },
  { id: "p3", name: "USB-C Hub (7-in-1)",   price: 45,  emoji: "🔌", tag: "New",       stock: 75, description: "Expand your laptop with HDMI 4K, 3× USB-A, SD card, and PD charging." },
  { id: "p4", name: "Webcam 1080p",          price: 65,  emoji: "📷", tag: null,        stock: 30, description: "Auto-focus, built-in dual mic, plug-and-play — perfect for remote work." },
  { id: "p5", name: "Laptop Stand",          price: 35,  emoji: "💻", tag: null,        stock: 60, description: "Ergonomic aluminium stand adjustable to 6 different heights." },
  { id: "p6", name: "Desk LED Lamp",         price: 28,  emoji: "💡", tag: "Sale",      stock: 55, description: "Touch-dimming, warm/cool modes, USB charging port on the base." },
];

async function seed() {
  console.log("🌱  Seed script starting…");
  await mongoose.connect(MONGO_URI);
  console.log("    Connected to MongoDB");

  const existingCount = await Product.countDocuments();
  if (existingCount > 0) {
    console.log(`    Products collection already has ${existingCount} document(s) — skipping seed.`);
  } else {
    await Product.insertMany(PRODUCTS);
    console.log(`    ✅  Inserted ${PRODUCTS.length} products.`);
  }

  await mongoose.disconnect();
  console.log("    Seed complete.");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => { console.error("❌  Seed failed:", err.message); process.exit(1); });
