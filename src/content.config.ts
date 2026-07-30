import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

const docs = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/docs' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number().default(0),
    section: z.string().default('Docs'),
  }),
})

const spec = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/spec' }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    section: z.string().default('Specification'),
  }),
})

const blog = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    author: z.string().default('Ribose'),
  }),
})

export const collections = { docs, spec, blog }
