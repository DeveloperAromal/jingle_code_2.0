import type { Metadata } from "next";
import { JoinView } from "@/features/join/components/join-view";

export const metadata: Metadata = {
  title: "Join a game",
  description: "Join a live quiz with your game code.",
};

export default function JoinGamePage() {
  return <JoinView />;
}
