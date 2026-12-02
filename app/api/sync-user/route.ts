import { db } from "@/lib/db";
import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const authUser = await getAuthenticatedUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const email = authUser.email;
    if (!email) {
      return NextResponse.json({ error: "Account email required" }, { status: 400 });
    }

    const name =
      typeof authUser.user_metadata.full_name === "string"
        ? authUser.user_metadata.full_name
        : email.split("@")[0];

    const user = await db.user.upsert({
      where: { id: authUser.id },
      create: {
        id: authUser.id,
        name,
        email,
        role: "CLIENT",
      },
      update: { name, email },
    });

    return NextResponse.json(user);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
