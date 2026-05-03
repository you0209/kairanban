import { auth } from "@/auth";
import { getAdminClient } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/user";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getCurrentUser();
  if (!user?.household_id) return NextResponse.json({ error: "Not registered" }, { status: 403 });

  await params; // validate route param existence
  const { survey_id, choice_id, text_answer } = await req.json();
  const supabase = getAdminClient();

  const { data: existing } = await supabase
    .from("survey_answers")
    .select("id")
    .eq("survey_id", survey_id)
    .eq("household_id", user.household_id)
    .single();

  if (existing) {
    return NextResponse.json({ error: "Already answered" }, { status: 409 });
  }

  await supabase.from("survey_answers").insert({
    survey_id,
    user_id: user.id,
    household_id: user.household_id,
    choice_id: choice_id ?? null,
    text_answer: text_answer ?? null,
  });

  return NextResponse.json({ ok: true });
}
