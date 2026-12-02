import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/isAdmin";

export async function PATCH(req: Request, { params }: { params: Promise<{ productId: string }> }) {
    try{
        const user = await getAuthenticatedUser();
        const { productId } = await params;
        const {isPublish} = await req.json();

          if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
          }
          if (!(await isAdmin(user.id))) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
          }

          if (!productId) {
            return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
          }

          const product = await db.product.update({
            where: { id: productId },
            data: { isActive: isPublish },
          });

          return NextResponse.json(product);
    }catch(error){
        console.log("[PRODUCT ID PATCH]", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(req: Request,{params}: {params: Promise<{productId: string}>}){
    try{
        const user = await getAuthenticatedUser();
        const { productId } = await params;

        if (!user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
          }
          if (!(await isAdmin(user.id))) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
          }

          if (!productId) {
            return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
          }

          const product = await db.product.delete({
            where: { id: productId },
          });

          return NextResponse.json(product);
    }catch(error){
        console.log("[PRODUCT ID DELETE]", error)
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}