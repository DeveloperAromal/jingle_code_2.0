import type { Metadata } from "next";
import { SignedInOnly } from "@/features/console/components/signed-in-only";
import { QuizList } from "@/features/console/components/quiz-list";

export const metadata: Metadata = { title: "My quizzes" };

export default function QuizzesPage() {
  return (
    <SignedInOnly>
      <QuizList />
    </SignedInOnly>
  );
}
