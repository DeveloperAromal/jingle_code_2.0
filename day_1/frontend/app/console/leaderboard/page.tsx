import type { Metadata } from "next";
import { AdminOnly } from "@/features/console/components/admin-only";
import { LeaderboardTable } from "@/features/console/components/leaderboard-table";

export const metadata: Metadata = { title: "Leaderboard" };

export default function LeaderboardPage() {
  return (
    <AdminOnly>
      <LeaderboardTable />
    </AdminOnly>
  );
}
