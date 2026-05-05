import { requireOfficer } from "@/lib/user";
import { getAdminClient } from "@/lib/supabase";
import InviteList from "./_components/InviteList";
import Link from "next/link";

export default async function InvitesPage() {
  await requireOfficer();
  const supabase = getAdminClient();

  const { data: invites } = await supabase
    .from("households")
    .select("id, invite_code, invite_code_used_count, invite_code_expires_at, created_at")
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="text-gray-400 hover:text-gray-600 text-sm">← 戻る</Link>
        <h1 className="text-xl font-bold text-gray-800">招待コード管理</h1>
      </div>
      <InviteList invites={invites ?? []} />
    </div>
  );
}
