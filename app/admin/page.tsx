import { redirect } from "next/navigation";
import { unstable_noStore as noStore } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { readDatabase } from "@/lib/data/store";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  noStore();
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const db = await readDatabase();
  return <AdminShell initialData={db} username={session.sub} />;
}
