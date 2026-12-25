import { NextRequest, NextResponse } from "next/server";
import { fetchGitHubRepos } from "@/lib/github";

export async function GET(req: NextRequest) {
  const refresh = req.nextUrl.searchParams.get("refresh") === "1";
  const repos = await fetchGitHubRepos(refresh);
  return NextResponse.json(
    {
      username: process.env.GITHUB_USERNAME || "mendezbuilds",
      count: repos.length,
      repos,
    },
    {
      headers: {
        "Cache-Control": refresh
          ? "no-store"
          : "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
