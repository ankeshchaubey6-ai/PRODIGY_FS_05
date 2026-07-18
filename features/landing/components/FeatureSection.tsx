"use client";

import {
  Zap,
  Shield,
  Users,
  Image,
  Bell,
  Search,
  Hash,
  Bookmark,
  Heart,
  MessageCircle,
  TrendingUp,
  Globe,
} from "lucide-react";

const FEATURES = [
  {
    icon: Zap,
    title: "Lightning Fast",
    description:
      "Built on Next.js 14 with server components for blazing-fast page loads and seamless navigation.",
    color: "text-yellow-400",
    bg: "bg-yellow-400/10",
    border: "border-yellow-400/20",
  },
  {
    icon: Shield,
    title: "Secure by Default",
    description:
      "Enterprise-grade auth via Clerk. Role-based access control. Your data stays yours.",
    color: "text-green-400",
    bg: "bg-green-400/10",
    border: "border-green-400/20",
  },
  {
    icon: Users,
    title: "Follow System",
    description:
      "Build your network. Follow creators, get followers, and see personalized feeds.",
    color: "text-blue-400",
    bg: "bg-blue-400/10",
    border: "border-blue-400/20",
  },
  {
    icon: Image,
    title: "Rich Media",
    description:
      "Upload images and videos. Multiple uploads, drag & drop, with instant preview.",
    color: "text-pink-400",
    bg: "bg-pink-400/10",
    border: "border-pink-400/20",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description:
      "Real-time alerts for likes, comments, follows, and mentions. Never miss what matters.",
    color: "text-purple-400",
    bg: "bg-purple-400/10",
    border: "border-purple-400/20",
  },
  {
    icon: Search,
    title: "Powerful Search",
    description:
      "Find users, posts, and hashtags instantly. Trending topics surface the best content.",
    color: "text-cyan-400",
    bg: "bg-cyan-400/10",
    border: "border-cyan-400/20",
  },
  {
    icon: Hash,
    title: "Hashtags & Mentions",
    description:
      "Tag topics and people. Hashtags power our explore page with trending content.",
    color: "text-orange-400",
    bg: "bg-orange-400/10",
    border: "border-orange-400/20",
  },
  {
    icon: Bookmark,
    title: "Save Posts",
    description:
      "Bookmark posts to revisit later. Your personal collection of the best content.",
    color: "text-indigo-400",
    bg: "bg-indigo-400/10",
    border: "border-indigo-400/20",
  },
  {
    icon: Heart,
    title: "Likes & Reactions",
    description:
      "Like posts and comments. Optimistic UI updates make interactions feel instant.",
    color: "text-red-400",
    bg: "bg-red-400/10",
    border: "border-red-400/20",
  },
  {
    icon: MessageCircle,
    title: "Nested Comments",
    description:
      "Rich threaded discussions. Comment on posts, reply to comments — full nesting support.",
    color: "text-teal-400",
    bg: "bg-teal-400/10",
    border: "border-teal-400/20",
  },
  {
    icon: TrendingUp,
    title: "Explore & Trending",
    description:
      "Discover trending posts, popular hashtags, and recommended creators tailored for you.",
    color: "text-brand-400",
    bg: "bg-brand-400/10",
    border: "border-brand-400/20",
  },
  {
    icon: Globe,
    title: "Post Visibility",
    description:
      "Public, followers-only, or private. Full control over who sees your content.",
    color: "text-emerald-400",
    bg: "bg-emerald-400/10",
    border: "border-emerald-400/20",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-32 px-4 relative">
      {/* Section glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-zinc-400 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            Everything you need
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Built for the modern web
          </h2>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
            Every feature you'd expect from a world-class social platform, plus
            the technical foundations to scale to millions.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className={`group relative p-5 rounded-2xl border bg-zinc-900/40 hover:bg-zinc-900/70 transition-all duration-300 hover:-translate-y-1 ${feature.border}`}
              >
                <div className={`w-10 h-10 rounded-xl ${feature.bg} flex items-center justify-center mb-4`}>
                  <Icon className={`w-5 h-5 ${feature.color}`} />
                </div>
                <h3 className="text-white font-semibold mb-2 text-sm">
                  {feature.title}
                </h3>
                <p className="text-zinc-500 text-xs leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}