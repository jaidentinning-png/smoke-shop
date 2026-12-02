"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { Heart, User } from "lucide-react";
import { useLovedProducts } from "@/hooks/useLovedProducts";
import { useSupabaseAuth } from "@/components/Shared/SupabaseAuthProvider";
import { SignOutButton } from "@/components/Shared/SignOutButton";
// import { useLovedVapes } from "@/hooks/useLovedVapes";

export function Navbar() {
const { user } = useSupabaseAuth();
const { lovedItems } = useLovedProducts();


    return (
        <div className="max-w-5xl py-5 mx-auto">
            <div className="justify-between lg:flex">
        <Link href="/" className="flex items-center justify-center gap-x-2">
          <Image src="/logo.svg" alt="Jai's Vape Shop logo" width={50} height={50} />
          <span className="text-xl font-bold">Jai&apos;s Vape Shop</span>
        </Link>
        <div className="flex items-center justify-center gap-x-7">
          <Link href="/products">Shop</Link>
          <Link href="/dashboard">Dashboard</Link>
          {user ? (
            <>
              <Link href="/loved-products">
                <Heart
                  strokeWidth={1}
                  className={`cursor-pointer ${
                    lovedItems.length > 0 && "fill-black"
                  }`}
                />
              </Link>
              <SignOutButton />
            </>
          ) : (
            <Link href="/sign-in" className="flex gap-x-3">
              <Button>
                Sign in
                <User className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          )}
        </div>
            </div>
        </div>
    );
}