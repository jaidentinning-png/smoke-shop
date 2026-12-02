import LogoDashboard from "../LogoDashboard/LogoDashboard";
import SidebarRoutes from "../SidebarRoutes/SidebarRoutes";
import { getAuthenticatedUser } from "@/lib/supabase/server";

export default async function Sidebar() {
  const user = await getAuthenticatedUser();
  if (!user) return null;


  return (
    <div className="h-screen">
      <div className="flex flex-col h-full border-r">
        <LogoDashboard />
        <SidebarRoutes userId={user.id}/>
      </div>
    </div>
  );
}
