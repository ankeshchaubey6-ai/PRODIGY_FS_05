"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const CREATORS = [
  {
    name: "Alex Morgan",
    username: "alex_morgan",
    role: "Product Designer",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=alex",
    followers: "12.4K",
    posts: 248,
    verified: true,
    gradient: "from-violet-500 to-purple-600",
    tags: ["Design", "UX", "Figma"],
  },
  {
    name: "Priya Sharma",
    username: "priya_sharma",
    role: "Full-Stack Engineer",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=priya",
    followers: "9.1K",
    posts: 183,
    verified: true,
    gradient: "from-blue-500 to-cyan-500",
    tags: ["Next.js", "TypeScript", "OSS"],
  },
  {
    name: "James Chen",
    username: "james_chen",
    role: "AI Researcher",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=james",
    followers: "21.7K",
    posts: 312,
    verified: false,
    gradient: "from-emerald-500 to-teal-500",
    tags: ["AI", "ML", "Research"],
  },
  {
    name: "Sofia Diaz",
    username: "sofia_diaz",
    role: "UI/UX Designer",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sofia",
    followers: "15.3K",
    posts: 197,
    verified: true,
    gradient: "from-pink-500 to-rose-500",
    tags: ["UI", "Branding", "Motion"],
  },
  {
    name: "Marcus Williams",
    username: "marcus_williams",
    role: "Entrepreneur & Investor",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=marcus",
    followers: "38.2K",
    posts: 145,
    verified: false,
    gradient: "from-amber-500 to-orange-500",
    tags: ["Startups", "VC", "Growth"],
  },
  {
    name: "Emma Okonkwo",
    username: "emma_okonkwo",
    role: "Content Creator",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=emma",
    followers: "44.6K",
    posts: 521,
    verified: true,
    gradient: "from-red-500 to-pink-500",
    tags: ["Photography", "Travel", "Stories"],
  },
];

export function PopularCreators() {
  return (
    <section id="creators" className="py-32 px-4 relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-16">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-zinc-400 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Popular creators
            </div>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-3">
              Meet the community
            </h2>
            <p className="text-zinc-400 text-lg max-w-xl">
              Join thousands of creators already sharing their best work on SMP.
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            className="border-white/10 text-white hover:bg-white/5 shrink-0"
          >
            <Link href="/sign-up">
              View all creators
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>

        {/* Creator cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CREATORS.map((creator) => (
            <CreatorCard key={creator.username} creator={creator} />
          ))}
        </div>
      </div>
    </section>
  );
}

function CreatorCard({ creator }: { creator: (typeof CREATORS)[0] }) {
  return (
    <div className="group relative bg-zinc-900/40 border border-white/5 rounded-2xl p-6 hover:bg-zinc-900/70 hover:border-white/10 transition-all duration-300 overflow-hidden">
      {/* Background gradient */}
      <div
        className={`absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-br ${creator.gradient} opacity-10 blur-3xl -translate-y-1/2 translate-x-1/4 group-hover:opacity-20 transition-opacity`}
      />

      <div className="relative">
        {/* Avatar + verified */}
        <div className="flex items-start justify-between mb-4">
          <div className="relative">
            <div
              className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${creator.gradient} p-0.5`}
            >
              <div className="w-full h-full rounded-[14px] overflow-hidden bg-zinc-900">
                <img
                  src={creator.avatar}
                  alt={creator.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            {creator.verified && (
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center ring-2 ring-zinc-900">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 12 12">
                  <path d="M10.28 2.28L3.989 8.575 1.695 6.28A1 1 0 00.28 7.695l3 3a1 1 0 001.414 0l7-7A1 1 0 0010.28 2.28z" />
                </svg>
              </div>
            )}
          </div>

          <Button
            asChild
            size="sm"
            className="h-8 text-xs px-3 bg-white/10 hover:bg-white/20 text-white border-0"
          >
            <Link href="/sign-up">Follow</Link>
          </Button>
        </div>

        {/* Info */}
        <h3 className="text-white font-semibold text-base mb-0.5">{creator.name}</h3>
        <p className="text-zinc-500 text-xs mb-1">@{creator.username}</p>
        <p className="text-zinc-400 text-xs mb-4">{creator.role}</p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {creator.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 text-[10px] rounded-full bg-white/5 border border-white/10 text-zinc-400"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Stats */}
        <div className="flex gap-5 pt-4 border-t border-white/5">
          <div>
            <p className="text-white font-bold text-sm">{creator.followers}</p>
            <p className="text-zinc-600 text-[10px] uppercase tracking-wider">Followers</p>
          </div>
          <div>
            <p className="text-white font-bold text-sm">{creator.posts}</p>
            <p className="text-zinc-600 text-[10px] uppercase tracking-wider">Posts</p>
          </div>
        </div>
      </div>
    </div>
  );
}