import { requireOfficer } from "@/lib/user";
import { getAdminClient } from "@/lib/supabase";
import OfficerList from "./_components/OfficerList";
import Link from "next/link";

export default async function OfficerPage() {
  const currentUser = await requireOfficer();
  const supabase = getAdminClient();

  const [{ data: users }, { count: officerCount }] = await Promise.all([
    supabase
      .from("users")
      .select("id, display_name, is_officer, household_id")
      .order("created_at"),
    supabase
      .from("users")
      .select("*", { count: "exact", head: true })
      .eq("is_officer", true),
  ]);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="text-gray-400 hover:text-gray-600 text-sm">← 戻る</Link>
        <h1 className="text-xl font-bold text-gray-800">役員管理</h1>
      </div>
      <OfficerList
        users={users ?? []}
        currentUserId={currentUser.id}
        officerCount={officerCount ?? 0}
      />
    </div>
  );
}
