import type { Metadata } from "next";
import { Suspense } from "react";
import { SignedInOnly } from "@/features/console/components/signed-in-only";
import { EditQuiz } from "@/features/console/components/edit-quiz";

export const metadata: Metadata = { title: "Edit quiz" };

export default function EditQuizPage({
  params,
}: PageProps<"/console/quizzes/[quizId]">) {
  return (
    <Suspense
      fallback={
        <SignedInOnly>
          <p className="text-sm text-muted-foreground">Loading…</p>
        </SignedInOnly>
      }
    >
      {params.then(({ quizId }) => (
        <SignedInOnly>
          <EditQuiz quizId={Number(quizId)} />
        </SignedInOnly>
      ))}
    </Suspense>
  );
}
