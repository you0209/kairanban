import { auth } from "@/auth";
import { getAdminClient } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/user";
import { NextResponse } from "next/server";
import webpush from "web-push";

export async function POST(req: Request) {
  webpush.setVapidDetails(
    "mailto:" + process.env.VAPID_EMAIL!,
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!
  );
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await getCurrentUser();
  if (!user?.is_officer) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { title, body, survey } = await req.json();
  const supabase = getAdminClient();

  const { data: circular, error } = await supabase
    .from("circulars")
    .insert({ title, body, created_by: user.id })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (survey) {
    const { data: surveyData } = await supabase
      .from("surveys")
      .insert({
        circular_id: circular.id,
        question: survey.question,
        question_type: survey.question_type,
      })
      .select()
      .single();

    if (surveyData && survey.question_type === "choice" && survey.choices?.length) {
      await supabase.from("survey_choices").insert(
        survey.choices.map((c: { label: string }, i: number) => ({
          survey_id: surveyData.id,
          label: c.label,
          sort_order: i,
        }))
      );
    }
  }

  // Web Push 送信
  const { data: subs } = await supabase.from("push_subscriptions").select("*");
  if (subs?.length) {
    const payload = JSON.stringify({ title: "新しい回覧板", body: title });
    await Promise.allSettled(
      subs.map((sub) =>
        webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          payload
        )
      )
    );
  }

  return NextResponse.json({ id: circular.id });
}
