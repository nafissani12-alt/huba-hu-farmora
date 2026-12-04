# FARMORA — Freshness You Can Trust

Farm-to-home food & grocery e-commerce platform for Bangladesh. Customers buy authentic regional products (mustard oil, desi ghee, Sundarbans honey, date molasses, polao rice, dates & nuts, natural spices) with **Cash on Delivery**; sellers can also sell their own products in a marketplace model.

- 🌐 **Live:** https://huba-hu-farmora.vercel.app
- 📚 University project: CSE-3112 Software Engineering Lab (2-member team)

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend / Backend | Next.js 16 (App Router), React 19, TypeScript (strict mode) |
| Styling | Tailwind CSS 4 |
| Database | PostgreSQL on Supabase, Prisma ORM |
| Authentication | Supabase Auth (email/password) |
| Hosting | Vercel |
| Other | PWA (installable app), Lucide icons |

## Features

**Customer**
- Homepage, categories, product listing with search & category filter, product details
- Cart, checkout with Cash on Delivery, order confirmation, order history & shipment status
- Registration / login, smart role-based redirect, forgot-password reset by email
- Delivery: Inside Dhaka ৳60 (free over ৳1,000), outside Dhaka ৳120

**Seller (marketplace)**
- Own panel: product add/edit/hide, own sales list, units sold & revenue
- Products show "Sold by" on the storefront; sellers can also shop as customers

**Admin**
- Dashboard: total orders, revenue, pending orders, customers, low-stock list, recent orders
- Product & category management (CRUD, hide/show), customer list
- Order management with status control (Pending → Confirmed → Processing → Shipped → Delivered / Cancelled)
- Manual courier booking for Pathao & RedX: consignment ID, tracking URL, parcel weight, courier charge, COD amount, shipment status, COD settlement tracking
- Printable delivery slip / PDF for every order

**Roles & security**
- Roles: CUSTOMER, SELLER, ADMIN, SUPER_ADMIN — role management is restricted to SUPER_ADMIN
- Server-side role checks on every admin/seller page and action
- Prices and stock are always validated on the server; duplicate orders prevented with an idempotency key

## Database

Prisma schema (`prisma/schema.prisma`) — 9 models: `User`, `Category`, `Product`, `Cart`, `CartItem`, `Order`, `OrderItem`, `Review`, `Shipment`. Orders snapshot customer details and item prices at purchase time.

## Run Locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm start          # production mode
npm run db:push    # sync Prisma schema to the database
npm run db:seed    # seed categories & products
```

Environment variables (never commit real values):

- `.env` — `DATABASE_URL`, `DIRECT_URL` (used by Prisma)
- `.env.local` — `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`

On Vercel, the same variables must be set in the Production environment.

## Known Limitations / Roadmap

- Online payment (bKash/Nagad) — not yet integrated; COD only
- Courier booking is manual (no Pathao/RedX API in v1)
- Inventory is a single stock count per product — batch/expiry tracking, supplier & purchase management, expense tracking and profit & loss reporting are planned modules
- Transactional email uses Supabase's default sender until custom SMTP is configured

## Contact

Hotline: 01540-405376 • Email: hello@farmora.com.bd
House 20, Niribili Gate, Mohammadia Housing Main Road, Dhaka 1207, Bangladesh
