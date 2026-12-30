# Marketlane

Full-stack multi-vendor marketplace built with Next.js, Tailwind CSS, shadcn/ui, and PostgreSQL.

The storefront is server-rendered. The same catalog, cart, and checkout flows are also available as a headless JSON API.

## Routes

- `/shop` customer storefront with a full-screen rotating hero
- `/shop/products` catalog, search, and filters
- `/shop/login` and `/shop/register` customer authentication
- `/shop/cart` and `/shop/checkout` signed-in shopping
- `/shop/developers` headless API documentation
- `/admin/login` staff and seller sign-in
- `/admin/dashboard` protected administration overview
- `/admin/hero` homepage slide management
- `/admin/order-analytics` daily and monthly order charts
- `/api` headless commerce API

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
copy .env.example .env.local
```

3. Start the app:

```bash
npm run dev
```

PostgreSQL runs in-process with PGlite and persists to `data/pglite`. On first launch the app applies `db/schema.sql` and seeds demo accounts plus a catalog of real products.

## Demo accounts

- Admin: `admin@marketlane.local` / `Admin123!`
- Seller: `seller@marketlane.local` / `Seller123!`
- Second seller: `harbor@marketlane.local` / `Seller123!`
- Customer: `customer@marketlane.local` / `Customer123!`

## Headless API

Public catalog and hero data:

```bash
curl http://localhost:3000/api
curl http://localhost:3000/api/catalog/products
curl http://localhost:3000/api/hero
```

Authenticated cart and checkout use the `ml_session` cookie:

```bash
curl -c cookies.txt -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"customer@marketlane.local\",\"password\":\"Customer123!\"}"
curl -b cookies.txt http://localhost:3000/api/cart
```

## Defaults

- Checkout requires an account
- Currency is USD
- Flat shipping is $8 under $75, otherwise free
- Tax rate defaults to 8%
- Demo payment marks orders as paid
- Order chat/messaging is out of scope

## Security notes

- Authorization is enforced in server code
- Session cookies are HTTP-only
- Customers can access only their own private records
- Sellers can access only their own seller data
