import { useState, useEffect, useCallback } from "react";
import { BlogHero, BlogListSection } from "./components";
import type { BlogPost } from "./data/blogData";
import { useNavigation } from "../../context";
import { blogService } from "../../services/blog.service";
import { Loader2, AlertCircle, RefreshCw } from "lucide-react";

export function BlogsPage() {
  const { navigate } = useNavigation();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBlogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await blogService.getPublishedBlogs();
      setPosts(Array.isArray(data?.items) ? data.items : []);
    } catch (err) {
      console.error("Error fetching live blogs:", err);
      setError(
        err instanceof Error ? err.message : "Failed to load articles from the knowledge base"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  const handleSelectPost = (post: BlogPost) => {
    navigate(`/blogs/${post.slug}`);
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#faf8f5]">
      {/* 1. Hero Section */}
      <BlogHero />

      {/* 2. Loading State */}
      {isLoading && (
        <div className="py-24 px-4 flex flex-col items-center justify-center min-h-[50vh] text-center">
          <div className="relative mb-5">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <Loader2 className="h-8 w-8 text-amber-500 animate-spin" />
            </div>
          </div>
          <h3 className="text-lg font-black text-slate-900 tracking-tight">
            Connecting to Solar Knowledge Base...
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            Retrieving latest Clean Energy Council verified guides and rebate updates.
          </p>
        </div>
      )}

      {/* 3. Error State */}
      {!isLoading && error && (
        <div className="py-20 px-4 max-w-md mx-auto text-center">
          <div className="p-8 rounded-3xl bg-white border border-rose-200 shadow-md">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-black text-slate-900 mb-2">
              Unable to Load Articles
            </h3>
            <p className="text-xs text-slate-600 mb-6 leading-relaxed">
              {error}
            </p>
            <button
              type="button"
              onClick={fetchBlogs}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-orange-600 text-white font-bold text-xs transition-colors cursor-pointer shadow-sm"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry Connection</span>
            </button>
          </div>
        </div>
      )}

      {/* 4. Blog List Section with Live Data */}
      {!isLoading && !error && (
        <BlogListSection
          posts={posts}
          onSelectPost={handleSelectPost}
        />
      )}
    </div>
  );
}

export default BlogsPage;
