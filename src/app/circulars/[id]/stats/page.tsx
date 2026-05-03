import { requireOfficer } from "@/lib/user";
import { getAdminClient } from "@/lib/supabase";
import { notFound } from "next/navigation";
import Link from "next/link";

type SurveyChoice = { id: string; label: string; sort_order: number };
type SurveyAnswer = { id: string; choice_id: string | null; text_answer: string | null };

export default async function CircularStatsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOfficer();
  const { id } = await params;
  const supabase = getAdminClient();

  const { data: circular } = await supabase
    .from("circulars")
    .select("id, title")
    .eq("id", id)
    .single();

  if (!circular) notFound();

  const [{ count: totalHouseholds }, { data: reads }, { data: survey }] =
    await Promise.all([
      supabase.from("households").select("*", { count: "exact", head: true }),
      supabase.from("reads").select("household_id").eq("circular_id", id),
      supabase
        .from("surveys")
        .select("*, survey_choices(*), survey_answers(*)")
        .eq("circular_id", id)
        .maybeSingle(),
    ]);

  const readCount = reads?.length ?? 0;
  const total = totalHouseholds ?? 0;
  const pct = total > 0 ? Math.round((readCount / total) * 100) : 0;

  return (
    <div>
      <div className="mb-4">
        <Link
          href={`/circulars/${id}`}
          className="text-sm text-green-600 hover:text-green-700"
        >
          ← 回覧板に戻る
        </Link>
      </div>

      <h1 className="text-xl font-bold text-gray-800 mb-6">
        {circular.title} — 確認状況
      </h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
        <h2 className="font-bold text-gray-700 mb-3">既読状況</h2>
        <p className="text-3xl font-bold text-green-600">
          {readCount}
          <span className="text-base font-normal text-gray-500">
            {" "}
            / {total} 世帯
          </span>
        </p>
        <div className="mt-3 bg-gray-100 rounded-full h-3">
          <div
            className="bg-green-500 h-3 rounded-full transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {survey && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-bold text-gray-700 mb-1">アンケート結果</h2>
          <p className="text-gray-600 mb-4">{survey.question}</p>

          {survey.question_type === "choice" && (
            <div className="space-y-3">
              {[...(survey.survey_choices as SurveyChoice[])]
                .sort((a, b) => a.sort_order - b.sort_order)
                .map((choice) => {
                  const count = (survey.survey_answers as SurveyAnswer[]).filter(
                    (a) => a.choice_id === choice.id
                  ).length;
                  const answerTotal = (survey.survey_answers as SurveyAnswer[]).length;
                  const choicePct =
                    answerTotal > 0 ? Math.round((count / answerTotal) * 100) : 0;
                  return (
                    <div key={choice.id}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-700">{choice.label}</span>
                        <span className="text-gray-500">
                          {count}件 ({choicePct}%)
                        </span>
                      </div>
                      <div className="bg-gray-100 rounded-full h-2">
                        <div
                          className="bg-green-400 h-2 rounded-full"
                          style={{ width: `${choicePct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              <p className="text-sm text-gray-400 mt-2">
                合計 {(survey.survey_answers as SurveyAnswer[]).length} 世帯が回答
              </p>
            </div>
          )}

          {survey.question_type === "text" && (
            <div className="space-y-2">
              {(survey.survey_answers as SurveyAnswer[]).map((a) => (
                <div
                  key={a.id}
                  className="bg-gray-50 rounded-lg px-4 py-3 text-gray-700 text-sm"
                >
                  {a.text_answer}
                </div>
              ))}
              {(survey.survey_answers as SurveyAnswer[]).length === 0 && (
                <p className="text-gray-400 text-sm">まだ回答はありません</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
