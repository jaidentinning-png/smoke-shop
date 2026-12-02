import { db } from "@/lib/db";
import { getStripe } from "@/lib/stripe";
import { NextResponse } from "next/server";
import { OrderStatus, StockMovementType } from "@prisma/client";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const stripe = getStripe();
    const authUser = await getAuthenticatedUser();

    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { productId, street } = await req.json();

    if (!productId) return new NextResponse("Product ID required", { status: 400 });
    if (!street || street.trim() === "") return NextResponse.json({ error: "Missing street" }, { status: 400 });

    const userExists = await db.user.findUnique({ where: { id: authUser.id } });

    if (!userExists) {
      return NextResponse.json({ error: "Account setup is incomplete" }, { status: 409 });
    }

    const product = await db.product.findUnique({ where: { id: productId } });
    if (!product || !product.isActive) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    if (product.stock < 1) {
      return NextResponse.json({ error: "Product is out of stock" }, { status: 409 });
    }

    const price = Number(product.price);

    // 1️⃣ Crear Address
    const address = await db.address.create({
      data: {
        userId: authUser.id,
        street,
        neighborhood: "Pending Neighborhood",
        reference: "Pending Reference",
        city: "Asunción",
      },
    });

    // 2️⃣ Crear Order PENDING
    const order = await db.order.create({
      data: {
        userId: authUser.id,
        addressId: address.id,
        totalAmount: Number(price),
        status: OrderStatus.PENDING,
        items: {
          create: [
            {
              productId: product.id,
              quantity: 1,
              unitPrice: price,
            },
          ],
        },
      },
      include: {
        items: true,
      },
    });

    // 3️⃣ Reducir stock y crear StockLog
    await db.$transaction(async (tx) => {
      await tx.product.update({
        where: { id: product.id },
        data: { stock: { decrement: 1 } },
      });

      await tx.stockLog.create({
        data: {
          productId: product.id,
          quantity: 1,
          type: StockMovementType.ORDER,
          reason: `Purchase in order ${order.id}`,
          createdById: authUser.id,
        },
      });
    });

    // 4️⃣ Crear Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            product_data: { name: product.name },
            unit_amount: Math.round(price * 100),
          },
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_FRONTEND_STORE_URL}/order-confirmation?order_id=${order.id}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_FRONTEND_STORE_URL}/order-error?order_id=${order.id}`,
      metadata: {
        orderId: order.id,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error(error);
    return new NextResponse("Server error", { status: 500 });
  }
}
