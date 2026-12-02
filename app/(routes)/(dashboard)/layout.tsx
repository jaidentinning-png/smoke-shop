import { ReactNode } from "react";
import Sidebar from "./dashboard/components/Sidebar/Sidebar";
import { NavbarDashboard } from "./dashboard/components/NavbarDashboard";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/getCurrentUser";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const authUser = await getAuthenticatedUser();
  if (!authUser) redirect("/sign-in");

  const user = await getCurrentUser(authUser.id);
  if (!user) redirect("/after-signup");

  
    return( 
    <div className="flex w-full h-full">
      <div className="hidden xl:block w-80 xl:fixed h-full">
        <Sidebar />
      </div>
      <div className="w-full h-full xl:ml-80">
        <NavbarDashboard />
        <div className="p-6 h-max">{children}</div>
      </div>
    </div>
    );
}