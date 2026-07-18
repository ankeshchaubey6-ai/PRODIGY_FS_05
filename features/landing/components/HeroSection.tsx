"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles, Star } from "lucide-react";

const AVATARS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=hero1",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=hero2",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=hero3",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=hero4",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=hero5",
];

export function HeroSection() {
  const gradientRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      if (!gradientRef.current) return;
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      const x = (clientX / innerWidth) * 100;
      const y = (clientY / innerHeight) * 100;
      gradientRef.current.style.background = `radial-gradient(ellipse at ${x}% ${y}%, rgba(124, 111, 247, 0.15) 0%, transparent 60%)`;
    };
    window.addEventListener("mousemove", handleMouse);
    return () => window.removeEventListener("mousemove", handleMouse);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-24 pb-16 px-4 overflow-hidden">
      {/* Background elements */}
      <div ref={gradientRef} className="absolute inset-0 transition-all duration-300 pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto text-center">
        {/* Announcement badge */}
        <div className="inline-flex items-center gap-2 mb-8 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm text-sm text-zinc-300">
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>Introducing SMP — The next-gen social platform</span>
          <ArrowRight className="w-3.5 h-3.5 text-zinc-500" />
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-[0.95] tracking-tight mb-8">
          <span className="text-white">Where Ideas</span>
          <br />
          <span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage: "linear-gradient(135deg, #a78bfa 0%, #7c6ff7 40%, #c084fc 100%)",
            }}
          >
            Come Alive
          </span>
        </h1>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed mb-10">
          Connect with creators, share your journey, and discover content that
          inspires. SMP is the modern social platform built for thinkers, builders,
          and storytellers.
        </p>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
          <Button
            asChild
            size="xl"
            className="bg-brand-gradient hover:opacity-90 text-white shadow-2xl shadow-primary/30 rounded-2xl w-full sm:w-auto"
          >
            <Link href="/sign-up">
              Start for free
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
          <Button
            asChild
            size="xl"
            variant="outline"
            className="border-white/10 text-white hover:bg-white/5 rounded-2xl w-full sm:w-auto"
          >
            <Link href="#features">See how it works</Link>
          </Button>
        </div>

        {/* Social proof */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm">
          {/* Avatar stack */}
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {AVATARS.map((src, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full border-2 border-[#050508] bg-zinc-800 overflow-hidden"
                  style={{ zIndex: AVATARS.length - i }}
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1 mb-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-zinc-400">
                <span className="text-white font-semibold">50,000+</span> creators joined
              </p>
            </div>
          </div>

          <div className="hidden sm:block w-px h-8 bg-white/10" />

          <div className="flex items-center gap-4 text-zinc-400">
            <div className="text-center">
              <p className="text-white font-bold text-lg">2M+</p>
              <p className="text-xs">Posts shared</p>
            </div>
            <div className="text-center">
              <p className="text-white font-bold text-lg">180+</p>
              <p className="text-xs">Countries</p>
            </div>
            <div className="text-center">
              <p className="text-white font-bold text-lg">99.9%</p>
              <p className="text-xs">Uptime</p>
            </div>
          </div>
        </div>
      </div>

      {/* Floating post cards */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 hidden xl:block opacity-40 hover:opacity-60 transition-opacity">
        <FloatingCard
          avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=float1"
          name="Alex Morgan"
          username="alex_morgan"
          content="Just shipped a feature I've been working on all week! The grind is real 🚀"
          likes={248}
          comments={32}
        />
      </div>
      <div className="absolute right-4 top-1/3 hidden xl:block opacity-40 hover:opacity-60 transition-opacity">
        <FloatingCard
          avatar="https://api.dicebear.com/7.x/avataaars/svg?seed=float2"
          name="Priya Sharma"
          username="priya_sharma"
          content="Hot take: dark mode isn't just a preference, it's a personality trait. ☕"
          likes={512}
          comments={89}
        />
      </div>
    </section>
  );
}

function FloatingCard({
  avatar,
  name,
  username,
  content,
  likes,
  comments,
}: {
  avatar: string;
  name: string;
  username: string;
  content: string;
  likes: number;
  comments: number;
}) {
  return (
    <div className="w-72 bg-zinc-900/80 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-xl">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-full overflow-hidden bg-zinc-700">
          <img src={avatar} alt={name} className="w-full h-full object-cover" />
        </div>
        <div>
          <p className="text-white text-xs font-semibold">{name}</p>
          <p className="text-zinc-500 text-[10px]">@{username}</p>
        </div>
      </div>
      <p className="text-zinc-300 text-xs leading-relaxed mb-3">{content}</p>
      <div className="flex items-center gap-3 text-zinc-500 text-xs">
        <span className="flex items-center gap-1">
          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
          </svg>
          {likes}
        </span>
        <span className="flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          {comments}
        </span>
      </div>
    </div>
  );
}