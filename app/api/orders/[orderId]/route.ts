import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { OrderStatus } from "@prisma/client";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/isAdmin";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const user = await getAuthenticatedUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await isAdmin(user.id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { orderId } = await params;
  if (!orderId) {
    return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
  }

  const { status } = await req.json();

  const previousOrder = await db.order.findUnique({
    where: { id: orderId },
  });

  if (!previousOrder) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const order = await db.order.update({
    where: { id: orderId },
    data: { status: status as OrderStatus },
  });

  await db.orderHistory.create({
    data: {
      orderId: order.id,
      changedById: user.id,
      oldStatus: previousOrder.status,
      newStatus: status,
    },
  });

  return NextResponse.json(order);
}
