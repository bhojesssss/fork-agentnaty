import { cacheLife, cacheTag } from "next/cache";
import { FALLBACK_MEMBERS, FALLBACK_PROJECTS } from "./content";
import { listMembers, listProjects } from "./db";

// Public pages read cached copies; dashboard writes call revalidateTag("projects" | "members", "max").
// A Supabase error throws out of the cached function, so it is never stored: the page shows the
// built-in list for that request only and the next request tries Supabase again.

async function cachedProjects() {
  "use cache";
  cacheLife("hours");
  cacheTag("projects");
  return listProjects();
}

async function cachedMembers() {
  "use cache";
  cacheLife("hours");
  cacheTag("members");
  return listMembers();
}

export async function publicProjects() {
  try {
    return await cachedProjects();
  } catch (e) {
    console.error("projects: Supabase failed, showing the built-in list", e);
    return FALLBACK_PROJECTS;
  }
}

export async function publicMembers() {
  try {
    return await cachedMembers();
  } catch (e) {
    console.error("members: Supabase failed, showing the built-in list", e);
    return FALLBACK_MEMBERS;
  }
}
