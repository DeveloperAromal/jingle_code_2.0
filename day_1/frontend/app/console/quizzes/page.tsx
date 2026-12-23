import type { Metadata } from "next";
import { QuizList } from "@/features/console/components/quiz-list";

export const metadata: Metadata = { title: "My quizzes" };

export default function QuizzesPage() {
  return <QuizList />;
}
