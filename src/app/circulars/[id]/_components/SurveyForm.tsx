"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type SurveyChoice = { id: string; label: string; sort_order: number };
type Survey = {
  id: string;
  question: string;
  question_type: "choice" | "text";
  survey_choices: SurveyChoice[];
};

export default function SurveyForm({
  survey,
  circularId,
}: {
  survey: Survey;
  circularId: string;
}) {
  const [choiceId, setChoiceId] = useState("");
  const [textAnswer, setTextAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const body =
      survey.question_type === "choice"
        ? { choice_id: choiceId }
        : { text_answer: textAnswer };

    const res = await fetch(`/api/circulars/${circularId}/survey`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ survey_id: survey.id, ...body }),
    });

    if (res.ok) {
      setSubmitted(true);
      router.refresh();
    }
    setLoading(false);
  }

  if (submitted) {
    return <p className="text-green-600 font-medium">回答を送信しました</p>;
  }

  const sortedChoices = [...survey.survey_choices].sort(
    (a, b) => a.sort_order - b.sort_order
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-gray-700 font-medium">{survey.question}</p>

      {survey.question_type === "choice" && (
        <div className="space-y-2">
          {sortedChoices.map((choice) => (
            <label
              key={choice.id}
              className="flex items-center gap-3 cursor-pointer"
            >
              <input
                type="radio"
                name="choice"
                value={choice.id}
                checked={choiceId === choice.id}
                onChange={() => setChoiceId(choice.id)}
                className="w-4 h-4 text-green-500"
              />
              <span className="text-gray-700">{choice.label}</span>
            </label>
          ))}
        </div>
      )}

      {survey.question_type === "text" && (
        <textarea
          value={textAnswer}
          onChange={(e) => setTextAnswer(e.target.value)}
          placeholder="回答を入力してください"
          rows={3}
          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      )}

      <button
        type="submit"
        disabled={
          loading || (survey.question_type === "choice" && !choiceId)
        }
        className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white font-bold py-3 rounded-lg"
      >
        {loading ? "送信中..." : "回答する"}
      </button>
    </form>
  );
}
