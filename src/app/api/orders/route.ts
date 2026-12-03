import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

interface OrderItemInput {
  productId: string;
  quantity: number;
}

interface OrderRequest {
  customerName: string;
  phone: string;
  address: string;
  district: string;
  note?: string;
  idempotencyKey: string;
  items: OrderItemInput[];
}

function isOrderRequest(value: unknown): value is OrderRequest {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.customerName === "string" &&
    typeof v.phone === "string" &&
    typeof v.address === "string" &&
    typeof v.district === "string" &&
    typeof v.idempotencyKey === "string" &&
    Array.isArray(v.items)
  );
}

interface DbProductRow {
  id: string;
  name: string;
  unit: string;
  price: number;
  stock: number;
}

interface CreatedOrder {
  orderNumber: string;
  total: number;
}

interface TxClient {
  order: { create: (args: { data: unknown }) => Promise<CreatedOrder> };
  product: { update: (args: { where: { id: string }; data: unknown }) => Promise<unknown> };
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    return await handlePost(request);
  } catch (err) {
    // Surface the real backend error as JSON so checkout shows it instead of
    // a generic network error (first line only; Prisma messages contain no secrets)
    const raw = err instanceof Error ? err.message : String(err);
    const message = raw.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 3).join(" | ").slice(0, 400) || "Empty error message";
    return NextResponse.json({ error: `Order failed on server: ${message}` }, { status: 500 });
  }
}

async function handlePost(request: Request): Promise<NextResponse> {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please login to place an order." }, { status: 401 });
  if (!prisma) return NextResponse.json({ error: "Database is not available. Please try again later." }, { status: 503 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!isOrderRequest(body)) return NextResponse.json({ error: "Missing order information." }, { status: 400 });
  if (body.customerName.trim().length < 2) return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
  if (!/^01\d{9}$/.test(body.phone.trim())) return NextResponse.json({ error: "Please enter a valid Bangladeshi phone number (01XXXXXXXXX)." }, { status: 400 });
  if (body.address.trim().length < 8) return NextResponse.json({ error: "Please enter your full delivery address." }, { status: 400 });
  if (body.items.length === 0) return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });

  // Duplicate submission guard
  const existing = (await prisma.order.findUnique({ where: { idempotencyKey: body.idempotencyKey } })) as unknown as { orderNumber: string } | null;
  if (existing) return NextResponse.json({ orderNumber: existing.orderNumber, duplicated: true });

  // Validate items + stock, and price everything from the DATABASE (never trust client prices)
  const productIds = body.items.map((i) => i.productId);
  const dbProducts = (await prisma.product.findMany({ where: { id: { in: productIds }, isActive: true } })) as unknown as DbProductRow[];
  const byId = new Map<string, DbProductRow>(dbProducts.map((p) => [p.id, p]));

  let subtotal = 0;
  for (const item of body.items) {
    const product = byId.get(item.productId);
    if (!product) return NextResponse.json({ error: "One of the products is no longer available." }, { status: 400 });
    if (!Number.isInteger(item.quantity) || item.quantity < 1) return NextResponse.json({ error: "Invalid quantity." }, { status: 400 });
    if (product.stock < item.quantity) {
      return NextResponse.json({ error: `Only ${product.stock} left in stock for ${product.name}.` }, { status: 400 });
    }
    subtotal += product.price * item.quantity;
  }

  const isDhaka = body.district.trim().toLowerCase() === "dhaka";
  const deliveryCharge = isDhaka && subtotal >= 1000 ? 0 : isDhaka ? 60 : 120;
  const total = subtotal + deliveryCharge;

  const count = await prisma.order.count();
  const orderNumber = `FRM-${new Date().getFullYear()}-${String(count + 1).padStart(4, "0")}`;

  // Interactive transaction, called as a method on the client instance
  // (extracting $transaction into a variable loses its engine reference
  // and crashes at runtime with an "_engineConfig" error). The callback
  // is passed as `never` because the generated client's generic
  // $transaction signature rejects a locally-typed tx parameter; inside
  // the callback, tx is used through the TxClient interface above.
  const createOrder = async (tx: TxClient): Promise<CreatedOrder> => {
    const created = await tx.order.create({
      data: {
        orderNumber,
        userId: user.id,
        customerName: body.customerName.trim(),
        phone: body.phone.trim(),
        address: body.address.trim(),
        district: body.district.trim(),
        note: body.note?.trim() || null,
        subtotal,
        deliveryCharge,
        total,
        idempotencyKey: body.idempotencyKey,
        items: {
          create: body.items.map((item) => {
            const product = byId.get(item.productId);
            if (!product) throw new Error("Product missing during order creation");
            return { productId: product.id, name: product.name, unit: product.unit, price: product.price, quantity: item.quantity };
          }),
        },
      },
    });
    for (const item of body.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }
    return created;
  };

  const order = (await prisma.$transaction(createOrder as never)) as unknown as CreatedOrder;

  return NextResponse.json({ orderNumber: order.orderNumber, total: order.total });
}
