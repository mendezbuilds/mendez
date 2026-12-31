import type { MetadataRoute } from "next";
import { fetchGitHubRepos } from "@/lib/github";
import { SITE_URL } from "@/lib/site";
import { getCourses, getJournalEntries, getProjects, getVentures } from "@/lib/supabase";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/about",
    "/ventures",
    "/work",
    "/trading",
    "/journal",
    "/now",
    "/learn",
    "/media",
    "/motion",
    "/services",
    "/contact",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const [ventures, journal, projects, courses, ghRepos] = await Promise.all([
    getVentures(false),
    getJournalEntries(false),
    getProjects(),
    getCourses(false),
    fetchGitHubRepos(false),
  ]);

  const courseRoutes = courses.map((c) => ({
    url: `${SITE_URL}/learn/${c.slug}`,
    lastModified: new Date(c.createdAt || Date.now()),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const ventureRoutes = ventures.map((v) => ({
    url: `${SITE_URL}/ventures/${v.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: v.isFlagship ? 0.9 : 0.7,
  }));

  const journalRoutes = journal.map((j) => ({
    url: `${SITE_URL}/journal/${j.slug}`,
    lastModified: new Date(j.publishedAt || Date.now()),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const seenSlugs = new Set<string>();
  const projectRoutes = [...projects.map((p) => p.slug), ...ghRepos.map((r) => r.name)]
    .filter((slug) => {
      const k = slug.toLowerCase();
      if (seenSlugs.has(k)) return false;
      seenSlugs.add(k);
      return true;
    })
    .map((slug) => ({
      url: `${SITE_URL}/projects/${encodeURIComponent(slug)}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

  return [...staticRoutes, ...ventureRoutes, ...journalRoutes, ...courseRoutes, ...projectRoutes];
}
