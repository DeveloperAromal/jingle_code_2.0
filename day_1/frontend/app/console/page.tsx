import { redirect } from "next/navigation";
import { CONSOLE_ROUTES } from "@/features/console/constant";

export default function ConsolePage() {
  redirect(CONSOLE_ROUTES.quizzes);
}
