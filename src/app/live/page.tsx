import type { Metadata } from "next";
import { LiveFeed } from "./LiveFeed";

export const metadata: Metadata = { title: "Live du jour" };

export default function Page() {
  return <LiveFeed />;
}
