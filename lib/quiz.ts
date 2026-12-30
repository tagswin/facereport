"use client";

// Questions posées entre le scan et la note verrouillée.
// Les réponses restent dans le navigateur (sessionStorage) : jamais envoyées au serveur, sans effet sur la note.
export const QUIZ = [
  { key: "self", options: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"] },
  { key: "best", options: ["jaw", "eyes", "smile"] },
  { key: "sport", options: ["often", "sometimes", "no"] },
  { key: "goal", options: ["attract", "know"] },
] as const;

export type QuizAnswers = Partial<Record<(typeof QUIZ)[number]["key"], string>>;

const KEY = (id: string) => `quiz:${id}`;

const read = (id: string): { done: boolean; answers: QuizAnswers } | null => {
  try {
    const s = sessionStorage.getItem(KEY(id));
    return s ? JSON.parse(s) : null;
  } catch {
    return null;
  }
};
const write = (id: string, v: { done: boolean; answers: QuizAnswers }) => {
  try {
    sessionStorage.setItem(KEY(id), JSON.stringify(v));
  } catch {}
};

// À la fin du scan : les questions s'afficheront à l'ouverture du rapport, sur cet appareil seulement.
export const startQuiz = (id: string) => write(id, { done: false, answers: {} });
export const quizPending = (id: string) => read(id)?.done === false;
export const saveQuiz = (id: string, answers: QuizAnswers) => write(id, { done: true, answers });
export const loadAnswers = (id: string): QuizAnswers => read(id)?.answers ?? {};
