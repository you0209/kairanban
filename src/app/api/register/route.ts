import { auth } from "@/auth";
import { getAdminClient } from "@/lib/supabase";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.lineUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { invite_code } = await req.json();
  const supabase = getAdminClient();

  const { data: household } = await supabase
    .from("households")
    .select("*")
    .eq("invite_code", invite_code)
    .single();

  if (!household) {
    return NextResponse.json({ error: "招待コードが無効です" }, { status: 400 });
  }
  if (household.invite_code_used_count >= 3) {
    return NextResponse.json(
      { error: "このコードは上限（3アカウント）に達しています" },
      { status: 400 }
    );
  }
  if (
    household.invite_code_expires_at &&
    new Date(household.invite_code_expires_at) < new Date()
  ) {
    return NextResponse.json(
      { error: "招待コードの有効期限が切れています" },
      { status: 400 }
    );
  }

  const { data: existingUser } = await supabase
    .from("users")
    .select("id")
    .eq("line_user_id", session.lineUserId)
    .single();

  if (existingUser) {
    return NextResponse.json({ error: "すでに登録済みです" }, { status: 400 });
  }

  await supabase.from("users").insert({
    line_user_id: session.lineUserId,
    household_id: household.id,
    display_name: session.displayName ?? null,
  });

  await supabase
    .from("households")
    .update({ invite_code_used_count: household.invite_code_used_count + 1 })
    .eq("id", household.id);

  return NextResponse.json({ ok: true });
}
