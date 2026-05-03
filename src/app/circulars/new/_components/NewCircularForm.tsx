"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Choice = { label: string };
type SurveyInput = {
  question: string;
  question_type: "choice" | "text";
  choices: Choice[];
};

export default function NewCircularForm() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [hasSurvey, setHasSurvey] = useState(false);
  const [survey, setSurvey] = useState<SurveyInput>({
    question: "",
    question_type: "choice",
    choices: [{ label: "" }, { label: "" }],
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  function addChoice() {
    setSurvey((s) => ({ ...s, choices: [...s.choices, { label: "" }] }));
  }

  function updateChoice(i: number, label: string) {
    setSurvey((s) => {
      const choices = [...s.choices];
      choices[i] = { label };
      return { ...s, choices };
    });
  }

  function removeChoice(i: number) {
    setSurvey((s) => ({ ...s, choices: s.choices.filter((_, idx) => idx !== i) }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/circulars", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, survey: hasSurvey ? survey : null }),
    });

    if (res.ok) {
      const data = await res.json();
      router.push(`/circulars/${data.id}`);
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          タイトル
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          本文
        </label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={6}
          className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500"
          required
        />
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={hasSurvey}
          onChange={(e) => setHasSurvey(e.target.checked)}
          className="w-4 h-4"
        />
        <span className="text-sm font-medium text-gray-700">
          アンケートを添付する
        </span>
      </label>

      {hasSurvey && (
        <div className="border border-gray-200 rounded-lg p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              質問
            </label>
            <input
              type="text"
              value={survey.question}
              onChange={(e) =>
                setSurvey((s) => ({ ...s, question: e.target.value }))
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              required={hasSurvey}
            />
          </div>

          <div className="flex gap-4">
            {(["choice", "text"] as const).map((t) => (
              <label key={t} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value={t}
                  checked={survey.question_type === t}
                  onChange={() =>
                    setSurvey((s) => ({ ...s, question_type: t }))
                  }
                  className="w-4 h-4"
                />
                <span className="text-sm text-gray-700">
                  {t === "choice" ? "選択肢" : "テキスト入力"}
                </span>
              </label>
            ))}
          </div>

          {survey.question_type === "choice" && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700">選択肢</p>
              {survey.choices.map((choice, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    value={choice.label}
                    onChange={(e) => updateChoice(i, e.target.value)}
                    placeholder={`選択肢 ${i + 1}`}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    required={hasSurvey}
                  />
                  {survey.choices.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeChoice(i)}
                      className="text-sm text-gray-400 hover:text-red-500"
                    >
                      削除
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addChoice}
                className="text-sm text-green-600 hover:text-green-700"
              >
                + 選択肢を追加
              </button>
            </div>
          )}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <Link
          href="/"
          className="flex-1 text-center border border-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-50"
        >
          キャンセル
        </Link>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-green-500 hover:bg-green-600 disabled:opacity-50 text-white font-bold py-3 rounded-lg"
        >
          {loading ? "投稿中..." : "投稿する"}
        </button>
      </div>
    </form>
  );
}
