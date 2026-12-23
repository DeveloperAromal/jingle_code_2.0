import type { Metadata } from "next";
import { AdminOnly } from "@/features/console/components/admin-only";
import { CreateQuiz } from "@/features/console/components/create-quiz";

export const metadata: Metadata = { title: "Create quiz" };

export default function CreateQuizPage() {
  return (
    <AdminOnly>
      <CreateQuiz />
    </AdminOnly>
  );
}
