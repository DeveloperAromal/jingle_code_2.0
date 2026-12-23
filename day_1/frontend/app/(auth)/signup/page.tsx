import type { Metadata } from "next";
import { SignupForm } from "@/features/auth/components/signup-form";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create an account to join live quizzes.",
};

export default function SignupPage() {
  return <SignupForm />;
}
