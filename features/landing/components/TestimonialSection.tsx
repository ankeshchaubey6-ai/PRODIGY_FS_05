"use client";

import { Star, Quote } from "lucide-react";

const TESTIMONIALS = [
  {
    content:
      "SMP has completely transformed how I share my work. The community here is genuinely supportive — I've gotten more meaningful feedback in a week than in months on other platforms.",
    author: {
      name: "Priya Sharma",
      role: "Full-Stack Engineer",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=priya",
      followers: "9.1K followers",
    },
    rating: 5,
    featured: true,
  },
  {
    content:
      "The UI is incredibly clean and fast. I love how everything just works — from uploading media to the notification system. The dark mode is chef's kiss.",
    author: {
      name: "Sofia Diaz",
      role: "UI/UX Designer",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sofia",
      followers: "15.3K followers",
    },
    rating: 5,
    featured: false,
  },
  {
    content:
      "As an AI researcher, I need a platform that can handle rich text, code snippets, and long-form content. SMP delivers all of that with a community that actually engages.",
    author: {
      name: "James Chen",
      role: "AI Researcher",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=james",
      followers: "21.7K followers",
    },
    rating: 5,
    featured: false,
  },
  {
    content:
      "Switched from three different platforms to just SMP. The follow system, hashtags, and explore page give me everything I need to grow my audience organically.",
    author: {
      name: "Emma Okonkwo",
      role: "Content Creator",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=emma",
      followers: "44.6K followers",
    },
    rating: 5,
    featured: false,
  },
  {
    content:
      "The notification center alone is worth switching. Likes, comments, follows — all in one clean feed. And the unread count badge never lets me miss anything.",
    author: {
      name: "Liam Foster",
      role: "Backend Engineer",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=liam",
      followers: "4.2K followers",
    },
    rating: 5,
    featured: false,
  },
  {
    content:
      "Built my entire personal brand on SMP. The profile pages are beautiful, followers/following system is intuitive, and the bookmarks feature keeps me organized.",
    author: {
      name: "Marcus Williams",
      role: "Entrepreneur",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=marcus",
      followers: "38.2K followers",
    },
    rating: 5,
    featured: false,
  },
];

export function TestimonialsSection() {
  const featured = TESTIMONIALS.find((t) => t.featured)!;
  const rest = TESTIMONIALS.filter((t) => !t.featured);

  return (
    <section id="testimonials" className="py-32 px-4 relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-zinc-400 mb-6">
            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
            What creators are saying
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Loved by creators
          </h2>
          <p className="text-zinc-400 text-lg max-w-xl mx-auto">
            Don't just take our word for it. Here's what our community has to say.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Featured testimonial */}
          <div className="lg:col-span-1 bg-gradient-to-br from-brand-500/15 to-purple-600/15 border border-brand-500/20 rounded-2xl p-7 flex flex-col justify-between">
            <div>
              <Quote className="w-8 h-8 text-primary mb-6 opacity-60" />
              <p className="text-white text-base leading-relaxed mb-6">
                "{featured.content}"
              </p>
              <div className="flex gap-1 mb-6">
                {[...Array(featured.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-zinc-800">
                <img src={featured.author.avatar} alt={featured.author.name} className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-white font-semibold text-sm">{featured.author.name}</p>
                <p className="text-zinc-400 text-xs">{featured.author.role}</p>
                <p className="text-zinc-600 text-xs">{featured.author.followers}</p>
              </div>
            </div>
          </div>

          {/* Grid testimonials */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {rest.map((testimonial) => (
              <TestimonialCard key={testimonial.author.name} testimonial={testimonial} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({ testimonial }: { testimonial: (typeof TESTIMONIALS)[0] }) {
  return (
    <div className="bg-zinc-900/40 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-colors flex flex-col justify-between">
      <div>
        <div className="flex gap-1 mb-3">
          {[...Array(testimonial.rating)].map((_, i) => (
            <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
          ))}
        </div>
        <p className="text-zinc-300 text-sm leading-relaxed mb-4">
          "{testimonial.content}"
        </p>
      </div>
      <div className="flex items-center gap-2.5 pt-4 border-t border-white/5">
        <div className="w-8 h-8 rounded-full overflow-hidden bg-zinc-800 shrink-0">
          <img src={testimonial.author.avatar} alt={testimonial.author.name} className="w-full h-full object-cover" />
        </div>
        <div>
          <p className="text-white font-medium text-xs">{testimonial.author.name}</p>
          <p className="text-zinc-500 text-[10px]">{testimonial.author.role} · {testimonial.author.followers}</p>
        </div>
      </div>
    </div>
  );
}