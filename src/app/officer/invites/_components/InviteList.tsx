"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Invite = {
  id: string;
  invite_code: string;
  invite_code_used_count: number;
  invite_code_expires_at: string | null;
  created_at: string;
};

function getStatus(invite: Invite) {
  const expired =
    invite.invite_code_expires_at &&
    new Date(invite.invite_code_expires_at) < new Date();
  const full = invite.invite_code_used_count >= 3;

  if (full) return { label: "上限到達", className: "text-gray-400" };
  if (expired) return { label: "期限切れ", className: "text-red-400" };
  if (invite.invite_code_used_count === 0)
    return { label: "未使用", className: "text-green-600" };
  return {
    label: `使用済み (${invite.invite_code_used_count}/3)`,
    className: "text-yellow-600",
  };
}

export default function InviteList({ invites }: { invites: Invite[] }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function createInvite() {
    setLoading(true);
    await fetch("/api/invites", { method: "POST" });
    router.refresh();
    setLoading(false);
  }

  return (
    <div>
      <button
        onClick={createInvite}
        disabled={loading}
        className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white font-bold py-3 rounded-lg mb-6"
      >
        {loading ? "作成中..." : "招待コードを発行する"}
      </button>

      <div className="space-y-3">
        {invites.map((invite) => {
          const s = getStatus(invite);
          return (
            <div
              key={invite.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-4"
            >
              <div className="flex items-center justify-between">
                <p className="font-mono text-lg font-bold text-gray-800">
                  {invite.invite_code}
                </p>
                <span className={`text-sm font-medium ${s.className}`}>
                  {s.label}
                </span>
              </div>
              <div className="flex gap-4 mt-1 text-xs text-gray-400">
                <span>
                  発行: {new Date(invite.created_at).toLocaleDateString("ja-JP")}
                </span>
                {invite.invite_code_expires_at && (
                  <span>
                    期限:{" "}
                    {new Date(invite.invite_code_expires_at).toLocaleDateString(
                      "ja-JP"
                    )}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {invites.length === 0 && (
          <p className="text-center text-gray-400 py-8">
            招待コードはまだありません
          </p>
        )}
      </div>
    </div>
  );
}
