import { MetadataRoute } from 'next';
import {
  SITE,
  CATEGORIES,
  PRODUCTS,
  POSTS,
  WHOLESALE_BULK_SUBCATEGORIES,
  abs,
  subcategorySlug,
  CONTENT_UPDATED,
} from '@/config/site';

const subSlug = subcategorySlug;

const cleanImage = (src?: string | null): string[] | undefined =>
  src && src.startsWith('/images/') ? [abs(src)] : undefined;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = `https://${SITE.domain}`;
  const now = CONTENT_UPDATED;

  // Static pages
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/shop/`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/christmas-ham/`, lastModified: now, changeFrequency: 'weekly', priority: 0.75 },
    { url: `${baseUrl}/wholesale/`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/wholesale/bulk-meat-orders/`, lastModified: now, changeFrequency: 'daily', priority: 0.85 },
    { url: `${baseUrl}/wholesale/contact-us/`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/blog/`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/about/`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/contact/`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/faq/`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
  ];

  // Wholesale subcategory pages
  const wholesaleSubRoutes: MetadataRoute.Sitemap = WHOLESALE_BULK_SUBCATEGORIES.map((sub) => ({
    url: `${baseUrl}/wholesale/bulk-meat-orders/${sub.slug}/`,
    lastModified: now,
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }));

  // Category pages
  const categoryRoutes: MetadataRoute.Sitemap = CATEGORIES.map((cat) => ({
    url: `${baseUrl}/${cat.slug}/`,
    lastModified: now,
    changeFrequency: 'daily' as const,
    priority: cat.slug === 'live-poultry' ? 0.7 : 0.85,
  }));

  // Subcategory pages
  const subcategoryRoutes: MetadataRoute.Sitemap = CATEGORIES.flatMap((cat) =>
    (cat.subcategories || []).map((sub) => ({
      url: `${baseUrl}/${cat.slug}/${subSlug(sub)}/`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }))
  );

  // Product pages
  const productRoutes: MetadataRoute.Sitemap = PRODUCTS.map((p) => {
    let url = `${baseUrl}/shop/${p.category}/${p.slug}/`;
    const cat = (p.main_category || p.category || '').toLowerCase();
    const sub = subSlug(p.subcategory || '');
    if (cat === 'wholesale') url = `${baseUrl}/wholesale/bulk-meat-orders/${sub}/${p.slug}/`;
    else if (cat === 'seafood') url = `${baseUrl}/seafood/${sub}/${p.slug}/`;
    else if (cat === 'pet-food') url = `${baseUrl}/pet-food/${sub}/${p.slug}/`;
    const images = cleanImage(p.main_image || p.image);
    return { url, lastModified: now, changeFrequency: 'daily' as const, priority: 0.9, ...(images ? { images } : {}) };
  });

  // Blog posts
  const blogRoutes: MetadataRoute.Sitemap = POSTS.map((post) => {
    const images = cleanImage(post.image);
    return {
      url: `${baseUrl}/blog/${post.slug}/`,
      lastModified: post.date ? new Date(post.date).toISOString() : now,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
      ...(images ? { images } : {}),
    };
  });

  return [
    ...staticRoutes,
    ...wholesaleSubRoutes,
    ...categoryRoutes,
    ...subcategoryRoutes,
    ...productRoutes,
    ...blogRoutes,
  ];
}
