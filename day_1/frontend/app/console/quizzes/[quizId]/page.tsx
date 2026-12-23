import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminOnly } from "@/features/console/components/admin-only";
import { EditQuiz } from "@/features/console/components/edit-quiz";

export const metadata: Metadata = { title: "Edit quiz" };

export default function EditQuizPage({
  params,
}: PageProps<"/console/quizzes/[quizId]">) {
  return (
    <Suspense
      fallback={
        <AdminOnly>
          <p className="text-sm text-muted-foreground">Loading…</p>
        </AdminOnly>
      }
    >
      {params.then(({ quizId }) => (
        <AdminOnly>
          <EditQuiz quizId={Number(quizId)} />
        </AdminOnly>
      ))}
    </Suspense>
  );
}
