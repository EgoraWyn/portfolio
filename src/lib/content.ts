import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Note = CollectionEntry<'notes'>;

export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects');
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** Where a project's tile / row links to. Projects without a page fall back to /work/. */
export function projectHref(p: Project): string {
  if (!p.data.external) return `/projects/${p.id}/`;
  return p.data.href ?? '/work/';
}

/** Next project that has its own page, or null after the last one. */
export function nextProject(all: Project[], current: Project): Project | null {
  const pages = all.filter((p) => !p.data.external);
  const i = pages.findIndex((p) => p.id === current.id);
  return pages[i + 1] ?? null;
}

export async function getNotes(): Promise<Note[]> {
  const all = await getCollection('notes', (n) => !n.data.draft);
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** Notes with their own page (not link-only, not "soon"). */
export const hasPage = (n: Note) => !n.data.href && !n.data.soon;

export function noteHref(n: Note): string | null {
  if (n.data.soon) return null;
  return n.data.href ?? `/notes/${n.id}/`;
}

export const isExternal = (href: string) => /^https?:\/\//.test(href);

/** The project's "Stack" fact split into parts, e.g. ['Unity 6', 'C#', 'Steamworks']. */
export const projectStack = (p: Project): string[] =>
  p.data.facts.find((f) => f.label === 'Stack')?.value.split(' · ') ?? [];
