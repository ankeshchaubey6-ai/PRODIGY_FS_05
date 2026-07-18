"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    question: "Is SMP free to use?",
    answer:
      "Yes! SMP is completely free to join and use. Create an account, build your profile, post content, follow creators, and engage with the community — all at no cost.",
  },
  {
    question: "How do I get started?",
    answer:
      "Click 'Get started' and create your account using email or a social login (Google, GitHub). Once signed in, you'll be taken to your feed where you can start exploring and posting.",
  },
  {
    question: "What kind of content can I share?",
    answer:
      "You can share text posts, images (up to 4 per post), and videos. Posts support hashtags and @mentions, and you can set visibility to public, followers-only, or private.",
  },
  {
    question: "How does the follow system work?",
    answer:
      "Follow any creator to see their posts in your personalized home feed. You can view a user's followers and following lists on their profile page. Suggested users based on your interests appear in the sidebar.",
  },
  {
    question: "Can I edit or delete my posts?",
    answer:
      "Yes. You can edit the content and visibility of your posts at any time, or delete them permanently. Deleted posts remove all associated likes, comments, and media.",
  },
  {
    question: "How does post visibility work?",
    answer:
      "Public posts are visible to everyone including non-members. Followers-only posts are visible to your approved followers. Private posts are visible only to you — great for drafts.",
  },
  {
    question: "What are hashtags used for?",
    answer:
      "Hashtags categorize your content and make it discoverable in the Explore page and search. Trending hashtags surface the most active topics across the platform.",
  },
  {
    question: "Is there a mobile app?",
    answer:
      "SMP is a fully responsive web application that works beautifully on any device — desktop, tablet, or mobile. A native app may be coming in the future.",
  },
  {
    question: "How do notifications work?",
    answer:
      "You receive notifications for likes on your posts, new comments and replies, new followers, and @mentions. An unread count badge keeps you informed at a glance.",
  },
  {
    question: "How do I report inappropriate content?",
    answer:
      "Every post has a report option in its menu. Choose a reason (spam, harassment, etc.) and our moderation team will review it promptly.",
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-32 px-4 relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-zinc-400 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            FAQ
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Common questions
          </h2>
          <p className="text-zinc-400 text-lg">
            Everything you need to know about SMP.
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {FAQS.map((faq, index) => (
            <div
              key={index}
              className={cn(
                "border rounded-2xl overflow-hidden transition-all duration-200",
                openIndex === index
                  ? "border-brand-500/30 bg-zinc-900/60"
                  : "border-white/5 bg-zinc-900/20 hover:border-white/10"
              )}
            >
              <button
                className="w-full flex items-center justify-between gap-4 p-5 text-left"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <span
                  className={cn(
                    "text-sm font-medium transition-colors",
                    openIndex === index ? "text-white" : "text-zinc-300"
                  )}
                >
                  {faq.question}
                </span>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 shrink-0 text-zinc-500 transition-transform duration-200",
                    openIndex === index && "rotate-180 text-primary"
                  )}
                />
              </button>

              <div
                className={cn(
                  "overflow-hidden transition-all duration-200",
                  openIndex === index ? "max-h-48" : "max-h-0"
                )}
              >
                <p className="px-5 pb-5 text-zinc-400 text-sm leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}