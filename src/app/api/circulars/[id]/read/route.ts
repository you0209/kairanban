import { auth } from "@/auth";
import { getAdminClient } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/user";
import { NextResponse } from "next/server";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getCurrentUser();
  if (!user?.household_id) return NextResponse.json({ error: "Not registered" }, { status: 403 });

  const { id } = await params;
  const supabase = getAdminClient();

  await supabase.from("reads").upsert(
    { circular_id: id, household_id: user.household_id },
    { onConflict: "circular_id,household_id", ignoreDuplicates: true }
  );

  return NextResponse.json({ ok: true });
}
