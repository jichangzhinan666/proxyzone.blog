import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const sources = z.array(z.object({ name: z.string(), url: z.string().regex(/^(https:\/\/|\/)/) })).min(1);
const description = z.string().min(50).max(130);

export const collections = {
  guides: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/guides' }),
    schema: z.object({
      title: z.string(), shortTitle: z.string(), description,
      category: z.enum(['网络代理基础', 'VPN 与工具', '机场节点与安全', '机场选购', '行业观察']),
      question: z.string(), order: z.number(),
      published: z.coerce.date(), updated: z.coerce.date().optional(), revision: z.string().optional(),
      topic: z.object({ href: z.string(), label: z.string() }), sources,
    }),
  }),
  topics: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/topics' }),
    schema: z.object({
      title: z.string(), h1: z.string(), description, lead: z.string(),
      published: z.coerce.date(), updated: z.coerce.date().optional(), sources, related: z.array(z.string()),
    }),
  }),
  news: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/news' }),
    schema: z.object({
      title: z.string(), description,
      // 只精确到月份的来源写成 2026-03，保留为文本
      eventDate: z.union([z.string(), z.date()]).transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
      published: z.coerce.date(), updated: z.coerce.date().optional(),
      category: z.enum(['release', 'industry', 'brand', 'security']), eventId: z.string(), sources,
    }),
  }),
};
