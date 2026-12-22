import type { Metadata } from "next";
import { LiveFeed } from "./LiveFeed";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = { title: "Live du jour" };

export default function Page() {
  return (
    <PageTransition>
      <LiveFeed />
    </PageTransition>
  );
}
