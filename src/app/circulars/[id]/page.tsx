import { requireUser } from "@/lib/user";
import { getAdminClient } from "@/lib/supabase";
import { notFound } from "next/navigation";
import Link from "next/link";
import MarkAsRead from "./_components/MarkAsRead";
import SurveyForm from "./_components/SurveyForm";

type SurveyChoice = { id: string; label: string; sort_order: number };
type Survey = {
  id: string;
  question: string;
  question_type: "choice" | "text";
  survey_choices: SurveyChoice[];
};

export default async function CircularDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const supabase = getAdminClient();

  const { data: circular } = await supabase
    .from("circulars")
    .select("*")
    .eq("id", id)
    .single();

  if (!circular) notFound();

  const { data: readRecord } = await supabase
    .from("reads")
    .select("id")
    .eq("circular_id", circular.id)
    .eq("household_id", user.household_id)
    .single();

  const { data: survey } = await supabase
    .from("surveys")
    .select("*, survey_choices(*)")
    .eq("circular_id", circular.id)
    .maybeSingle();

  let existingAnswer = null;
  if (survey) {
    const { data: answer } = await supabase
      .from("survey_answers")
      .select("*")
      .eq("survey_id", survey.id)
      .eq("household_id", user.household_id)
      .maybeSingle();
    existingAnswer = answer;
  }

  return (
    <div>
      {!readRecord && <MarkAsRead circularId={circular.id} />}

      <div className="mb-4">
        <Link href="/" className="text-sm text-green-600 hover:text-green-700">
          ← 一覧に戻る
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-4">
        <p className="text-sm text-gray-400 mb-2">
          {new Date(circular.created_at).toLocaleDateString("ja-JP")}
        </p>
        <h1 className="text-xl font-bold text-gray-800 mb-4">{circular.title}</h1>
        <p className="text-gray-700 whitespace-pre-wrap">{circular.body}</p>
      </div>

      {survey && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-bold text-gray-800 mb-4">アンケート</h2>
          {existingAnswer ? (
            <div>
              <p className="text-green-600 text-sm font-medium mb-2">回答済みです</p>
              {existingAnswer.choice_id && (
                <p className="text-gray-700">
                  あなたの回答：
                  {(survey as Survey).survey_choices.find(
                    (c) => c.id === existingAnswer.choice_id
                  )?.label}
                </p>
              )}
              {existingAnswer.text_answer && (
                <p className="text-gray-700">
                  あなたの回答：{existingAnswer.text_answer}
                </p>
              )}
            </div>
          ) : (
            <SurveyForm survey={survey as Survey} circularId={circular.id} />
          )}
        </div>
      )}

      {user.is_officer && (
        <div className="mt-4">
          <Link
            href={`/circulars/${circular.id}/stats`}
            className="text-sm text-green-600 hover:text-green-700"
          >
            既読・回答状況を確認する →
          </Link>
        </div>
      )}
    </div>
  );
}
