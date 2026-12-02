import LandingPage from "@/components/landing/LandingPage";
import { getRepoStats } from "@/lib/github";

export const revalidate = 86000;

export default async function Page() {
  const repoStats = await getRepoStats();

  return <LandingPage repoStats={repoStats} />;
}
