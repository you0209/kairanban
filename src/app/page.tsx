import { requireUser } from "@/lib/user";
import { getAdminClient } from "@/lib/supabase";
import Link from "next/link";
import PushManager from "./_components/PushManager";

export default async function HomePage() {
  const user = await requireUser();
  const supabase = getAdminClient();

  const { data: circulars } = await supabase
    .from("circulars")
    .select("id, title, created_at")
    .order("created_at", { ascending: false });

  const { data: reads } = await supabase
    .from("reads")
    .select("circular_id")
    .eq("household_id", user.household_id);

  const readIds = new Set(reads?.map((r) => r.circular_id) ?? []);

  let totalHouseholds = 0;
  let readCounts: Record<string, number> = {};

  if (user.is_officer) {
    const { count } = await supabase
      .from("households")
      .select("*", { count: "exact", head: true });
    totalHouseholds = count ?? 0;

    const { data: allReads } = await supabase.from("reads").select("circular_id");
    for (const r of allReads ?? []) {
      readCounts[r.circular_id] = (readCounts[r.circular_id] ?? 0) + 1;
    }
  }

  return (
    <div>
      <PushManager vapidKey={process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!} />

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-800">回覧板</h1>
        {user.is_officer && (
          <div className="flex gap-2">
            <Link
              href="/officer/invites"
              className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg"
            >
              招待コード
            </Link>
            <Link
              href="/officer"
              className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg"
            >
              役員管理
            </Link>
            <Link
              href="/circulars/new"
              className="text-sm bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg font-medium"
            >
              作成
            </Link>
          </div>
        )}
      </div>

      {(!circulars || circulars.length === 0) && (
        <p className="text-center text-gray-400 py-16">回覧板はまだありません</p>
      )}

      <div className="space-y-3">
        {circulars?.map((c) => {
          const isRead = readIds.has(c.id);
          return (
            <Link
              key={c.id}
              href={`/circulars/${c.id}`}
              className="block bg-white rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {!isRead && (
                      <span className="inline-block w-2 h-2 bg-green-500 rounded-full flex-shrink-0" />
                    )}
                    <h2 className="font-medium text-gray-800 truncate">{c.title}</h2>
                  </div>
                  <p className="text-sm text-gray-500">
                    {new Date(c.created_at).toLocaleDateString("ja-JP")}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={`text-xs font-medium ${isRead ? "text-gray-400" : "text-green-600"}`}>
                    {isRead ? "既読" : "未読"}
                  </span>
                  {user.is_officer && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      {readCounts[c.id] ?? 0}/{totalHouseholds} 世帯
                    </p>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
