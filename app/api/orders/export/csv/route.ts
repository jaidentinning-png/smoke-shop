import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Parser } from "json2csv";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/isAdmin";

export async function GET() {
  const user = await getAuthenticatedUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await isAdmin(user.id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const orders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  // 🧠 Flatten data
  const data = orders.map(order => ({
    id: order.id,
    customer: order.user.name,
    email: order.user.email,
    status: order.status,
    total: order.totalAmount.toString(),
    date: order.createdAt.toISOString(),
  }));

  const parser = new Parser({
    fields: ["id", "customer", "email", "status", "total", "date"],
  });

  const csv = parser.parse(data);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="orders.csv"`,
    },
  });
}
