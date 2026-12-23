import type { Metadata } from "next";
import { AdminOnly } from "@/features/console/components/admin-only";
import { QuizList } from "@/features/console/components/quiz-list";

export const metadata: Metadata = { title: "My quizzes" };

export default function QuizzesPage() {
  return (
    <AdminOnly>
      <QuizList />
    </AdminOnly>
  );
}
