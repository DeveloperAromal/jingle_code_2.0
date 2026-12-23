import type { Metadata } from "next";
import { Suspense } from "react";
import { EditQuiz } from "@/features/console/components/edit-quiz";

export const metadata: Metadata = { title: "Edit quiz" };

export default function EditQuizPage({
  params,
}: PageProps<"/console/quizzes/[quizId]">) {
  return (
    <Suspense
      fallback={<p className="text-sm text-muted-foreground">Loading…</p>}
    >
      {params.then(({ quizId }) => (
        <EditQuiz quizId={Number(quizId)} />
      ))}
    </Suspense>
  );
}
