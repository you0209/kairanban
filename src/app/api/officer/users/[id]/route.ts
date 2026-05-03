import { auth } from "@/auth";
import { getAdminClient } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/user";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const currentUser = await getCurrentUser();
  if (!currentUser?.is_officer) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { is_officer } = await req.json();
  const { id } = await params;
  const supabase = getAdminClient();

  if (!is_officer) {
    const { count } = await supabase
      .from("users")
      .select("*", { count: "exact", head: true })
      .eq("is_officer", true);

    if ((count ?? 0) <= 1) {
      return NextResponse.json(
        { error: "役員が最後の1名のため、権限を外すことができません" },
        { status: 400 }
      );
    }
  }

  await supabase.from("users").update({ is_officer }).eq("id", id);
  return NextResponse.json({ ok: true });
}
