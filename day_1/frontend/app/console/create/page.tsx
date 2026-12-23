import type { Metadata } from "next";
import { SignedInOnly } from "@/features/console/components/signed-in-only";
import { CreateQuiz } from "@/features/console/components/create-quiz";

export const metadata: Metadata = { title: "Create quiz" };

export default function CreateQuizPage() {
  return (
    <SignedInOnly>
      <CreateQuiz />
    </SignedInOnly>
  );
}
