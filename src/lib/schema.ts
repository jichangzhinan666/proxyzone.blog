import { SITE, abs } from './site';
import { author } from '../data/author';

export const person = { '@type': 'Person', '@id': `${abs(author.href)}#person`, name: author.name, url: abs(author.href), jobTitle: author.job };

const org = { '@type': 'Organization', name: '代理专区 ProxyZone', url: `${SITE.url}/`, logo: { '@type': 'ImageObject', url: abs('/icon-512.png') } };

export const article = (o: { path: string; headline: string; description: string; published: string; modified: string; og: string; type?: string }) => ({
  '@type': o.type ?? 'Article',
  headline: o.headline,
  description: o.description,
  datePublished: o.published,
  dateModified: o.modified,
  inLanguage: 'zh-CN',
  mainEntityOfPage: abs(o.path),
  image: abs(`/og/${o.og}.png`),
  author: person,
  publisher: org,
});
