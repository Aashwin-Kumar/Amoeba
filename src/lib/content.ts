import { getCollection, type CollectionEntry } from "astro:content";
import { filterAndSortPosts } from "./posts.ts";

export type PostEntry = CollectionEntry<"posts">;
export type ProjectEntry = CollectionEntry<"projects">;

/**
 * Returns all published (non-draft) posts sorted newest-first, then id ascending.
 */
export async function getPublishedPosts(): Promise<PostEntry[]> {
  const entries = await getCollection("posts");
  return filterAndSortPosts(entries);
}

/**
 * Returns all projects sorted by explicit order ascending, then title ascending.
 */
export async function getProjects(): Promise<ProjectEntry[]> {
  const entries = await getCollection("projects");
  return entries.sort((a, b) => {
    const aOrder = a.data.order;
    const bOrder = b.data.order;
    if (aOrder !== undefined && bOrder !== undefined && aOrder !== bOrder) {
      return aOrder - bOrder;
    }
    if ((aOrder !== undefined) !== (bOrder !== undefined)) {
      return aOrder !== undefined ? -1 : 1;
    }
    return a.data.title.localeCompare(b.data.title);
  });
}
