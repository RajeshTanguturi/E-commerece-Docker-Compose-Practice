import os
from flask import Flask, jsonify
from flask_cors import CORS
from pymongo import MongoClient

app = Flask(__name__)
CORS(app)

# ── MongoDB connection ────────────────────────────────────────
MONGO_URI = os.environ.get("MONGO_URI", "mongodb://mongo:27017/shopgrid")
client = MongoClient(MONGO_URI)
db     = client["shopgrid"]


# ── Simple recommendation strategy ───────────────────────────
# Pick the 2 cheapest products from the DB.
# Easy to swap for any other strategy (most ordered, random, etc.)
@app.route("/recommendations")
def recommendations():
    try:
        top = list(
            db.products
            .find({}, {"_id": 0, "id": 1, "name": 1, "price": 1, "emoji": 1})
            .sort("price", 1)   # ascending → cheapest first
            .limit(2)
        )
        return jsonify(top)
    except Exception as e:
        print(f"Error fetching recommendations: {e}")
        return jsonify({"error": "Failed to fetch recommendations"}), 500


@app.route("/health")
def health():
    return jsonify({"status": "ok", "service": "recommendation-service"})


if __name__ == "__main__":
    print(f"Recommendation Service running on port 4003")
    print(f"  -> MongoDB URI: {MONGO_URI}")
    app.run(host="0.0.0.0", port=4003)
