import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/clerk";
import { AdminSidebar } from "@/features/admin/components/AdminSidebar";
import { AdminHeader } from "@/features/admin/components/AdminHeader";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const me = await getCurrentUser();

  if (!me) redirect("/sign-in");
  if (me.role !== "ADMIN") redirect("/feed");

  return (
    <div className="min-h-screen bg-background flex">
      {/* Admin sidebar */}
      <AdminSidebar user={me} />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader user={me} />
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}