import { requireOfficer } from "@/lib/user";
import { getAdminClient } from "@/lib/supabase";
import InviteList from "./_components/InviteList";

export default async function InvitesPage() {
  await requireOfficer();
  const supabase = getAdminClient();

  const { data: invites } = await supabase
    .from("households")
    .select("id, invite_code, invite_code_used_count, invite_code_expires_at, created_at")
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-6">招待コード管理</h1>
      <InviteList invites={invites ?? []} />
    </div>
  );
}
