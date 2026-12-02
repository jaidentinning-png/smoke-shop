import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/isAdmin";

export async function POST(req: Request) {
  try {
    const user = await getAuthenticatedUser();
    const data = await req.json();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!(await isAdmin(user.id))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Convert decimal fields to numbers so Prisma accepts them
    const price = data.price ? Number(data.price) : 0;
    const cost = data.cost ? Number(data.cost) : 0;

    const product = await db.product.create({
      data: {
        name: data.name,
        description: data.description ?? null,
        category: data.category,
        price: price,
        cost: cost,
        image: data.image ?? null,
        stock: Number(data.stock || 0),
      },
    });

    return NextResponse.json(product);
  } catch (error) {
    console.error("Error adding product:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}


export async function GET() {
  const user = await getAuthenticatedUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!(await isAdmin(user.id))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const products = await db.product.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(products);
}
