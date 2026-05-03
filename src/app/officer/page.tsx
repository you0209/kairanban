import { requireOfficer } from "@/lib/user";
import { getAdminClient } from "@/lib/supabase";
import OfficerList from "./_components/OfficerList";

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
      <h1 className="text-xl font-bold text-gray-800 mb-6">役員管理</h1>
      <OfficerList
        users={users ?? []}
        currentUserId={currentUser.id}
        officerCount={officerCount ?? 0}
      />
    </div>
  );
}
