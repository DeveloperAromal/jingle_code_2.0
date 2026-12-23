import type { Metadata } from "next";
import { CreateQuiz } from "@/features/console/components/create-quiz";

export const metadata: Metadata = { title: "Create quiz" };

export default function CreateQuizPage() {
  return <CreateQuiz />;
}
