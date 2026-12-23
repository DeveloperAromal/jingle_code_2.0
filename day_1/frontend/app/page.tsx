import type { Metadata } from "next";
import { JoinView } from "@/features/join/components/join-view";

export const metadata: Metadata = {
  title: "Join a game",
  description: "Enter a game code to join a live quiz.",
};

export default function HomePage() {
  return <JoinView />;
}
