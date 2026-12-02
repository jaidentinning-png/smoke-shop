import { Navbar } from "@/components/Shared/Navbar/Navbar";
import { db } from "@/lib/db";
import HeaderProducts from "./components/HeaderProducts/HeaderProducts";
import FilterAndListProducts from "./components/FilterAndListProducts/FilterAndListProducts";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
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
            <Navbar />
            <div className="p-6 mx-auto max-w-7xl"> 
                <HeaderProducts />
                <div>
                    <FilterAndListProducts products={plainProducts} />
                </div>
            </div>
        </div>
    );
}