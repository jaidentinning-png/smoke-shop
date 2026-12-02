import { db } from "@/lib/db";
import ListProducts from "./components/ListProducts/ListProducts";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  
  const products = await db.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
  });

  const plainProducts = products.map((p) => ({
    ...p,
    price: Number(p.price),
    cost: p.cost ? Number(p.cost) : null,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));

  return (
    <div>
      <div className="flex justify-between">
        <h2 className="text-2xl font-bold">List of Products</h2>
      </div>
      <div className="mt-6">
        <ListProducts products={plainProducts} />
      </div>
    </div>
  );
}
