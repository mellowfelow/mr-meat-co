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

export async function generateSitemaps() {
  return [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }];
}

export default async function sitemap({ id }: { id: number }): Promise<MetadataRoute.Sitemap> {
  const baseUrl = `https://${SITE.domain}`;
  const now = CONTENT_UPDATED;

  // Child 0 — pages (static + categories + subcategories + wholesale subs)
  if (id === 0) {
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

    const wholesaleSubRoutes: MetadataRoute.Sitemap = WHOLESALE_BULK_SUBCATEGORIES.map((sub) => ({
      url: `${baseUrl}/wholesale/bulk-meat-orders/${sub.slug}/`,
      lastModified: now,
      changeFrequency: 'daily' as const,
      priority: 0.8,
    }));

    const categoryRoutes: MetadataRoute.Sitemap = CATEGORIES.map((cat) => ({
      url: `${baseUrl}/${cat.slug}/`,
      lastModified: now,
      changeFrequency: 'daily' as const,
      priority: cat.slug === 'live-poultry' ? 0.7 : 0.85,
    }));

    const subcategoryRoutes: MetadataRoute.Sitemap = CATEGORIES.flatMap((cat) =>
      (cat.subcategories || []).map((sub) => ({
        url: `${baseUrl}/${cat.slug}/${subSlug(sub)}/`,
        lastModified: now,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }))
    );

    return [...staticRoutes, ...wholesaleSubRoutes, ...categoryRoutes, ...subcategoryRoutes];
  }

  // Child 1 — products (A–M by slug)
  if (id === 1) {
    const half = Math.ceil(PRODUCTS.length / 2);
    return PRODUCTS.slice(0, half).map((p) => {
      let url = `${baseUrl}/shop/${p.category}/${p.slug}/`;
      const cat = (p.main_category || p.category || '').toLowerCase();
      const sub = subSlug(p.subcategory || '');
      if (cat === 'wholesale') url = `${baseUrl}/wholesale/bulk-meat-orders/${sub}/${p.slug}/`;
      else if (cat === 'seafood') url = `${baseUrl}/seafood/${sub}/${p.slug}/`;
      else if (cat === 'pet-food') url = `${baseUrl}/pet-food/${sub}/${p.slug}/`;
      const images = cleanImage(p.main_image || p.image);
      return { url, lastModified: now, changeFrequency: 'daily' as const, priority: 0.9, ...(images ? { images } : {}) };
    });
  }

  // Child 2 — products (N–Z by slug)
  if (id === 2) {
    const half = Math.ceil(PRODUCTS.length / 2);
    return PRODUCTS.slice(half).map((p) => {
      let url = `${baseUrl}/shop/${p.category}/${p.slug}/`;
      const cat = (p.main_category || p.category || '').toLowerCase();
      const sub = subSlug(p.subcategory || '');
      if (cat === 'wholesale') url = `${baseUrl}/wholesale/bulk-meat-orders/${sub}/${p.slug}/`;
      else if (cat === 'seafood') url = `${baseUrl}/seafood/${sub}/${p.slug}/`;
      else if (cat === 'pet-food') url = `${baseUrl}/pet-food/${sub}/${p.slug}/`;
      const images = cleanImage(p.main_image || p.image);
      return { url, lastModified: now, changeFrequency: 'daily' as const, priority: 0.9, ...(images ? { images } : {}) };
    });
  }

  // Child 3 — blog posts
  return POSTS.map((post) => {
    const images = cleanImage(post.image);
    return {
      url: `${baseUrl}/blog/${post.slug}/`,
      lastModified: post.date ? new Date(post.date).toISOString() : now,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
      ...(images ? { images } : {}),
    };
  });
}
