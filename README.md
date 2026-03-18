# ShopGrid — Mini E-Commerce Microservices Demo

A beginner-friendly full-stack microservices project using **Docker Compose**.

## Architecture

```
Browser (localhost:3000)
        │
        ▼
  ┌─────────────┐
  │  Frontend   │  React + Vite  →  port 3000 (public)
  └──────┬──────┘
         │ HTTP
         ▼
  ┌─────────────┐
  │ API Gateway │  Node/Express  →  port 5000 (public)
  └──┬──┬──┬───┘
     │  │  │
     │  │  └──────────────────────────────────────────┐
     │  │                                             │
     ▼  ▼                                             ▼
┌─────────┐  ┌──────────────┐          ┌───────────────────────┐
│ Product │  │    Order     │          │  Recommendation       │
│ Service │  │   Service    │          │      Service          │
│  :4001  │  │    :4002     │          │  Python/Flask :4003   │
│ Node.js │  │   Node.js    │          └───────────────────────┘
└─────────┘  └──────┬───────┘
                    │
              ┌─────▼──────┐    ┌───────┐
              │  MongoDB   │    │ Redis │
              │  (volume)  │    │       │
              └────────────┘    └───────┘
```

## Services

| Service                | Tech              | Internal Port | Exposed |
|------------------------|-------------------|---------------|---------|
| frontend               | React + Vite      | 3000          | ✅ 3000 |
| api-gateway            | Node.js + Express | 5000          | ✅ 5000 |
| product-service        | Node.js + Express | 4001          | ❌      |
| order-service          | Node.js + Mongoose| 4002          | ❌      |
| recommendation-service | Python + Flask    | 4003          | ❌      |
| mongo                  | MongoDB           | 27017         | ❌      |
| redis                  | Redis             | 6379          | ❌      |

## Quick Start

```bash
# 1. Clone / enter the project folder
cd project-root

# 2. Build and start everything
docker compose up --build

# 3. Open your browser
open http://localhost:3000
```

## API Endpoints (via API Gateway on :5000)

| Method | Path              | Description              |
|--------|-------------------|--------------------------|
| GET    | /products         | List all products        |
| POST   | /orders           | Place a new order        |
| GET    | /orders           | List all saved orders    |
| GET    | /recommendations  | Get recommended products |
| GET    | /health           | Gateway health check     |

### Example: Place an order with curl
```bash
curl -X POST http://localhost:5000/orders \
  -H "Content-Type: application/json" \
  -d '{"productId":"p1","productName":"Wireless Headphones","price":79}'
```

## Environment Variables

All variables live in `.env` and are read by `docker-compose.yml`:

| Variable                   | Default                              |
|----------------------------|--------------------------------------|
| MONGO_URI                  | mongodb://mongo:27017/orders         |
| REDIS_HOST                 | redis                                |
| REDIS_PORT                 | 6379                                 |
| PRODUCT_SERVICE_URL        | http://product-service:4001          |
| ORDER_SERVICE_URL          | http://order-service:4002            |
| RECOMMENDATION_SERVICE_URL | http://recommendation-service:4003   |

## Docker Concepts Demonstrated

- **Custom bridge network** (`shop-network`) — services talk by name, not IP
- **Named volume** (`mongo-data`) — order data survives container restarts
- **`depends_on`** — start order: mongo → order-service → api-gateway → frontend
- **`expose` vs `ports`** — only frontend and api-gateway are reachable from the host
- **Environment variables** — service URLs injected at runtime via `.env`
- **Multi-language stack** — Node.js (Alpine) + Python 3.11 (Alpine) side by side

## Stopping & Cleaning Up

```bash
# Stop containers (keep volume)
docker compose down

# Stop AND delete the MongoDB volume
docker compose down -v
```
