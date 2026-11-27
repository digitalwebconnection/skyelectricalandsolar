export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  author: {
    name: string;
    role: string;
    avatar: string;
  };
  image: string;
  featured?: boolean;
  tags: string[];
  keyTakeaways?: string[];
  content: {
    introduction: string;
    sections: {
      heading: string;
      paragraphs: string[];
      keyPoints?: string[];
    }[];
    conclusion: string;
    renderedHtml?: string;
  };
}

export const BLOG_CATEGORIES = [
  "All Articles",
  "Solar Installation",
  "Solar Battery",
  "Electric Car Chargers",
  "Switchboard Upgrades",
  "All Domestic Electrical Work",
  "All Communications Work for Domestic & Commercial",
] as const;

export const BLOG_POSTS: BlogPost[] = [];

export default BLOG_POSTS;
