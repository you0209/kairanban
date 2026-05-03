import { auth } from "@/auth";
import { getAdminClient } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/user";
import { NextResponse } from "next/server";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getCurrentUser();
  if (!user?.is_officer) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const supabase = getAdminClient();

  const { count: readCount } = await supabase
    .from("reads")
    .select("*", { count: "exact", head: true })
    .eq("circular_id", id);

  const { count: totalHouseholds } = await supabase
    .from("households")
    .select("*", { count: "exact", head: true });

  return NextResponse.json({ readCount, totalHouseholds });
}
