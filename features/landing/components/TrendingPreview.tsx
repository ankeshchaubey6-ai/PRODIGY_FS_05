"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Bookmark, TrendingUp, ArrowRight } from "lucide-react";

const TRENDING_POSTS = [
  {
    id: "1",
    author: {
      name: "Alex Morgan",
      username: "alex_morgan",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=alex",
      verified: true,
    },
    content:
      "Just shipped a new feature that I've been working on for the past month! The feeling of finally pushing to production is unmatched. 🚀 #buildinpublic #webdev",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&q=80",
    likes: 1248,
    comments: 89,
    bookmarks: 234,
    timeAgo: "2h",
    hashtags: ["buildinpublic", "webdev"],
  },
  {
    id: "2",
    author: {
      name: "Priya Sharma",
      username: "priya_sharma",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=priya",
      verified: true,
    },
    content:
      "Hot take: The best way to learn is to build. Stop watching tutorials, start creating. Break things. That's how you really grow. 💡 #coding #learntocode",
    image: null,
    likes: 3421,
    comments: 241,
    bookmarks: 567,
    timeAgo: "4h",
    hashtags: ["coding", "learntocode"],
  },
  {
    id: "3",
    author: {
      name: "Emma Okonkwo",
      username: "emma_okonkwo",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=emma",
      verified: true,
    },
    content:
      "Morning light from my studio in London 📸 Working on a new photography series about urban solitude. More to come this week!",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80",
    likes: 5893,
    comments: 312,
    bookmarks: 891,
    timeAgo: "6h",
    hashtags: ["photography", "london"],
  },
];

const TRENDING_TAGS = [
  { tag: "buildinpublic", posts: "12.4K" },
  { tag: "webdev", posts: "9.2K" },
  { tag: "typescript", posts: "8.1K" },
  { tag: "design", posts: "7.5K" },
  { tag: "ai", posts: "21.3K" },
  { tag: "opensource", posts: "5.8K" },
];

function formatNumber(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

export function TrendingPreview() {
  return (
    <section id="trending" className="py-32 px-4 relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-zinc-400 mb-6">
            <TrendingUp className="w-3 h-3 text-primary" />
            What's trending
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Discover the best content
          </h2>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
            See what the community is talking about right now.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Posts */}
          <div className="lg:col-span-2 space-y-4">
            {TRENDING_POSTS.map((post) => (
              <TrendingPostCard key={post.id} post={post} />
            ))}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Trending hashtags */}
            <div className="bg-zinc-900/40 border border-white/5 rounded-2xl p-5">
              <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Trending hashtags
              </h3>
              <div className="space-y-3">
                {TRENDING_TAGS.map((item, i) => (
                  <div key={item.tag} className="flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <span className="text-zinc-600 text-xs font-mono w-4">{i + 1}</span>
                      <div>
                        <p className="text-white text-sm font-medium group-hover:text-primary transition-colors">
                          #{item.tag}
                        </p>
                        <p className="text-zinc-600 text-xs">{item.posts} posts</p>
                      </div>
                    </div>
                    <ArrowRight className="w-3 h-3 text-zinc-700 group-hover:text-zinc-400 transition-colors" />
                  </div>
                ))}
              </div>
            </div>

            {/* Join CTA */}
            <div className="bg-gradient-to-br from-brand-500/20 to-purple-600/20 border border-brand-500/20 rounded-2xl p-5 text-center">
              <div className="w-12 h-12 rounded-2xl bg-brand-gradient flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <h4 className="text-white font-semibold mb-2">Join the conversation</h4>
              <p className="text-zinc-400 text-xs leading-relaxed mb-4">
                Create your account and start sharing with thousands of creators.
              </p>
              <Button
                asChild
                className="w-full bg-brand-gradient text-white hover:opacity-90 text-sm"
              >
                <Link href="/sign-up">Get started free</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrendingPostCard({ post }: { post: (typeof TRENDING_POSTS)[0] }) {
  return (
    <div className="bg-zinc-900/40 border border-white/5 rounded-2xl p-5 hover:border-white/10 hover:bg-zinc-900/70 transition-all duration-200">
      {/* Author */}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-9 h-9 rounded-full overflow-hidden bg-zinc-800 shrink-0">
          <img src={post.author.avatar} alt={post.author.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1">
            <p className="text-white text-sm font-semibold truncate">{post.author.name}</p>
            {post.author.verified && (
              <svg className="w-3.5 h-3.5 text-primary shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            )}
          </div>
          <p className="text-zinc-500 text-xs">@{post.author.username} · {post.timeAgo}</p>
        </div>
      </div>

      {/* Content */}
      <p className="text-zinc-300 text-sm leading-relaxed mb-3">{post.content}</p>

      {/* Image */}
      {post.image && (
        <div className="rounded-xl overflow-hidden mb-3 aspect-video">
          <img src={post.image} alt="" className="w-full h-full object-cover" />
        </div>
      )}

      {/* Hashtags */}
      {post.hashtags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {post.hashtags.map((tag) => (
            <span key={tag} className="text-primary text-xs hover:underline cursor-pointer">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-5 pt-3 border-t border-white/5 text-zinc-500 text-xs">
        <button className="flex items-center gap-1.5 hover:text-red-400 transition-colors">
          <Heart className="w-3.5 h-3.5" />
          {formatNumber(post.likes)}
        </button>
        <button className="flex items-center gap-1.5 hover:text-blue-400 transition-colors">
          <MessageCircle className="w-3.5 h-3.5" />
          {formatNumber(post.comments)}
        </button>
        <button className="flex items-center gap-1.5 hover:text-primary transition-colors">
          <Bookmark className="w-3.5 h-3.5" />
          {formatNumber(post.bookmarks)}
        </button>
      </div>
    </div>
  );
}