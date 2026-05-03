"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  id: string;
  display_name: string | null;
  is_officer: boolean;
  household_id: string | null;
};

export default function OfficerList({
  users,
  currentUserId,
  officerCount,
}: {
  users: User[];
  currentUserId: string;
  officerCount: number;
}) {
  const [loading, setLoading] = useState<string | null>(null);
  const router = useRouter();

  async function toggle(userId: string, isOfficer: boolean) {
    setLoading(userId);
    const res = await fetch(`/api/officer/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_officer: !isOfficer }),
    });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error ?? "エラーが発生しました");
    } else {
      router.refresh();
    }
    setLoading(null);
  }

  return (
    <div className="space-y-3">
      {users.map((user) => {
        const isLastOfficer = user.is_officer && officerCount <= 1;
        return (
          <div
            key={user.id}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center justify-between"
          >
            <div>
              <p className="font-medium text-gray-800">
                {user.display_name ?? "（名前なし）"}
                {user.id === currentUserId && (
                  <span className="text-xs text-gray-400 ml-2">（あなた）</span>
                )}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {user.is_officer ? "役員" : "住民"}
              </p>
            </div>
            <div>
              {user.is_officer ? (
                <button
                  onClick={() => toggle(user.id, user.is_officer)}
                  disabled={loading === user.id || isLastOfficer}
                  title={isLastOfficer ? "最後の役員のため外せません" : ""}
                  className="text-sm bg-gray-100 hover:bg-gray-200 disabled:opacity-40 text-gray-700 px-3 py-1.5 rounded-lg"
                >
                  {loading === user.id ? "..." : "役員を外す"}
                </button>
              ) : (
                <button
                  onClick={() => toggle(user.id, user.is_officer)}
                  disabled={loading === user.id}
                  className="text-sm bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg"
                >
                  {loading === user.id ? "..." : "役員にする"}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
