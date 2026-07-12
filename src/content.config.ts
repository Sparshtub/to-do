import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const tasks = defineCollection({
  loader: glob({ pattern: '**/[^_]*.json', base: "./src/content/tasks" }),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    description: z.string().optional(),
    startDate: z.string(),
    dueDate: z.string(),
    category: z.enum(['work', 'personal', 'travel', 'shopping', 'health', 'finance']),
    priority: z.enum(['low', 'medium', 'high']),
    completed: z.boolean().default(false),
    starred: z.boolean().default(false),
  })
});

export const collections = { tasks };
