import { HomeView } from "./HomeView";
import { PageTransition } from "@/components/PageTransition";

export default function Page() {
  return (
    <PageTransition>
      <HomeView />
    </PageTransition>
  );
}
