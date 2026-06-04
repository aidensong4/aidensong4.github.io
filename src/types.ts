/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PostCategory = 'internship' | 'competition' | 'review';

export interface Post {
  id: string;
  category: PostCategory;
  title_ko: string;
  title_en: string;
  description_ko: string;
  description_en: string;
  organizer_ko: string;
  organizer_en: string;
  deadline_ko: string;
  deadline_en: string;
  image: string;
  url: string;
  tags_ko: string[];
  tags_en: string[];
  views: number;
  likes: number;
  rating?: number; // Only for reviews
  targetAge?: string; // target youth age, e.g., "14-19"
}

export interface ReviewComment {
  id: string;
  postId: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface SiteConfig {
  logoText_ko: string;
  logoText_en: string;
  heroTitle_ko: string;
  heroTitle_en: string;
  heroSubtitle_ko: string;
  heroSubtitle_en: string;
  ctaText_ko: string;
  ctaText_en: string;
  
  // Theme styling
  primaryColor: string; // Tailwind color name or hex
  backgroundColor: string; // 'slate', 'gray', 'zinc', 'stone'
  fontFamily: 'sans' | 'sans-serif' | 'mono' | 'display'; // Font styles mapped
  logoIcon: string; // lucide icon name
  
  // Contact & Socials
  contactEmail: string;
  githubUrl: string;
  instagramUrl: string;
  
  // SEO Meta
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
}
