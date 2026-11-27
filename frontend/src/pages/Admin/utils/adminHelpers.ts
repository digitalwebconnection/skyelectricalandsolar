import { TimelineHealth, BlogFormData } from '../types';

export const getTimelineHealth = (item: {
  isPublished: boolean;
  isDeleted?: boolean;
  views: number;
}): TimelineHealth => {
  if (item.isDeleted) return { percent: 24, status: 'archived', color: 'rose' };
  if (!item.isPublished) return { percent: 45, status: 'draft', color: 'amber' };
  const views = item.views || 0;
  if (views > 100) return { percent: 92, status: 'high', color: 'emerald' };
  if (views > 30) return { percent: 72, status: 'healthy', color: 'emerald' };
  return { percent: 58, status: 'active', color: 'emerald' };
};

export const getDefaultBlogFormData = (todayFormatted: string): BlogFormData => ({
  title: '',
  slug: '',
  excerpt: '',
  category: 'Solar Basics',
  readTime: '5 min read',
  publishDate: todayFormatted,
  author: 'Trent packer',
  authorRole: 'Founder & Master Electrician',
  imageUrl: '',
  content: '',
  keyTakeaways: '',
  metaTitle: '',
  canonicalUrl: '',
  keywords: '',
  metaDescription: '',
  schema: '',
  longContent: '',
  isPublished: true,
});
