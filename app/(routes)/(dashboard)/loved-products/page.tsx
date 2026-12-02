"use client";

import { useSupabaseAuth } from "@/components/Shared/SupabaseAuthProvider";
import { redirect } from "next/navigation";
import ListLovedProducts from "./components/ListLovedProducts/ListLovedProducts";

export default function LovedProductsPage() {
  const { user, isLoading } = useSupabaseAuth();

  if (!isLoading && !user) {
    return redirect("/");
  }

    return (
        <div>
            <h1 className="text-2xl font-bold">Loved Products</h1>

            <ListLovedProducts />
        </div>
    );
}