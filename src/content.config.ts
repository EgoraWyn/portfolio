import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const link = z.object({ label: z.string(), url: z.string() });

const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Short line under the landing tile. */
      sub: z.string(),
      role: z.string(),
      /** Field / band hue. */
      color: z.string(),
      /** Darker hue for code cards. */
      dark: z.string(),
      /** Square tile image (duotone on the landing). */
      img: image().optional(),
      /** Wide 16:9 image for the landing scene and project band. */
      wide: image().optional(),
      /** Alt text for `wide` where it is meaningful (project band). */
      wideAlt: z.string().default(''),
      /** CSS object-position for crops. */
      pos: z.string().default('50% 50%'),
      /** Landing scene type: character cutout over a trailer, framed screenshot, or code card. */
      panel: z.enum(['cutout', 'shot', 'code']),
      /** Raw C# shown on tiles / landing scene; highlighted by src/lib/highlight.ts. */
      code: z.string().optional(),
      /** Optional variant of `code` for the project band (e.g. with a filename header). */
      bandCode: z.string().optional(),
      /** Landing: small line at the top of the field. */
      tag: z.string(),
      /** Landing: link under the project title. */
      link,
      order: z.number(),
      featured: z.boolean().default(true),
      /** Project page band kicker, e.g. "First-person arena game". */
      kicker: z.string().optional(),
      summary: z.string(),
      /** Landing info panel: short tech / systems lines, taken from the project page. */
      tech: z.array(z.string()).default([]),
      /** Landing info panel: a short real snippet that shows the architecture. Falls back to `code`. */
      panelCode: z.string().optional(),
      /** Band facts list. `todo: true` facts only render in dev. */
      facts: z
        .array(
          z.object({
            label: z.string(),
            value: z.string(),
            href: z.string().optional(),
            todo: z.boolean().default(false),
          }),
        )
        .default([]),
      /** Band media: trailer video, the wide image, a slideshow, or the code card. */
      bandMedia: z.enum(['video', 'image', 'slides', 'code']).default('image'),
      /** Video for bandMedia 'video': file name in /public/media (no extension); poster is `wide`. Defaults to the Limbival trailer. */
      video: z.string().optional(),
      /** Stills for bandMedia 'slides', shown one after another. */
      slides: z.array(image()).default([]),
      /** No own page: tiles and rows link to `href` instead. */
      external: z.boolean().default(false),
      href: z.string().optional(),
      /** Row on /work/. */
      work: z.object({
        section: z.enum(['games', 'reworks', 'tools', 'earlier']),
        role: z.string(),
        notable: z.string(),
        /** Short code shown instead of a thumbnail. */
        thumbCode: z.string().optional(),
        go: z.string().default('Read →'),
      }),
    }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    /** e.g. "Limbival · Performance". */
    kicker: z.string(),
    /** One-line summary for the notes list. */
    summary: z.string(),
    /** Standfirst under the title on the note page. */
    stand: z.string().optional(),
    interactive: z.boolean().default(false),
    /** Link-only notes point at a project section instead of having a page. */
    href: z.string().optional(),
    /** Not written yet: listed greyed-out without a link. */
    soon: z.boolean().default(false),
    /** Accent the kicker in amber in the list. */
    accent: z.boolean().default(false),
    order: z.number(),
    project: reference('projects').optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, notes };
