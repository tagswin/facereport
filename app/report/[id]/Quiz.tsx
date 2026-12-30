"use client";

import { useState } from "react";
import { QUIZ, type QuizAnswers } from "@/lib/quiz";
import type { Key } from "@/lib/i18n";
import { useLang } from "../../LangProvider";

// Une question par écran, un appui suffit pour passer à la suivante.
export default function Quiz({ onDone }: { onDone: (a: QuizAnswers) => void }) {
  const { t } = useLang();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const q = QUIZ[step];

  function next(a: QuizAnswers) {
    setAnswers(a);
    if (step + 1 < QUIZ.length) setStep(step + 1);
    else onDone(a);
  }

  return (
    <section className="quiz">
      <div className="card score-card">
        <p className="eyebrow" style={{ color: "#b3b8d8" }}>{t("quiz.done")}</p>
        <div className="bar"><i style={{ width: `${((step + 1) / QUIZ.length) * 100}%`, transition: "width .3s" }} /></div>
        <div key={q.key} className="quiz-step" aria-live="polite">
          <p className="small muted">{t("quiz.count", { n: String(step + 1), total: String(QUIZ.length) })}</p>
          <h1 className="h2" style={{ marginTop: 8 }}>{t(`quiz.${q.key}` as Key)}</h1>
          <div className={q.key === "self" ? "quiz-opts scale" : "quiz-opts"}>
            {q.options.map((o) => (
              <button key={o} type="button" onClick={() => next({ ...answers, [q.key]: o })}>
                {q.key === "self" ? o : t(`quiz.${q.key}.${o}` as Key)}
              </button>
            ))}
          </div>
        </div>
        <button type="button" className="quiz-skip" onClick={() => next(answers)}>{t("quiz.skip")}</button>
        <p className="muted small" style={{ marginTop: 14 }}>{t("quiz.note")}</p>
      </div>
    </section>
  );
}
