import { auth } from "@/auth";
import { getAdminClient } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/user";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not registered" }, { status: 403 });

  const { endpoint, keys } = await req.json();
  const supabase = getAdminClient();

  await supabase.from("push_subscriptions").upsert(
    {
      user_id: user.id,
      endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
    },
    { onConflict: "user_id" }
  );

  return NextResponse.json({ ok: true });
}
