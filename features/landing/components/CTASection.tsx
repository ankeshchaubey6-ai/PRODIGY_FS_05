"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap } from "lucide-react";

export function CTASection() {
  return (
    <section className="py-32 px-4 relative">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      <div className="max-w-4xl mx-auto relative">
        {/* Glow effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-brand-500/20 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[200px] h-[200px] bg-purple-500/15 blur-[80px] rounded-full pointer-events-none" />

        <div className="relative border border-white/10 rounded-3xl p-10 sm:p-16 text-center bg-zinc-900/40 backdrop-blur-sm overflow-hidden">
          {/* Decorative corner gradients */}
          <div className="absolute top-0 left-0 w-48 h-48 bg-brand-500/10 blur-3xl rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-48 h-48 bg-purple-500/10 blur-3xl rounded-full translate-x-1/2 translate-y-1/2" />

          <div className="relative">
            {/* Icon */}
            <div className="w-16 h-16 rounded-2xl bg-brand-gradient flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-primary/30">
              <Zap className="w-7 h-7 text-white" />
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              Ready to join
              <br />
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage: "linear-gradient(135deg, #a78bfa 0%, #7c6ff7 40%, #c084fc 100%)",
                }}
              >
                the community?
              </span>
            </h2>

            <p className="text-zinc-400 text-lg max-w-xl mx-auto mb-10 leading-relaxed">
              Join over 50,000 creators already sharing their work, building
              their audience, and making meaningful connections on SMP.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                asChild
                size="xl"
                className="bg-brand-gradient hover:opacity-90 text-white shadow-2xl shadow-primary/30 rounded-2xl"
              >
                <Link href="/sign-up">
                  Create your account
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button
                asChild
                size="xl"
                variant="outline"
                className="border-white/10 text-white hover:bg-white/5 rounded-2xl"
              >
                <Link href="/sign-in">Sign in instead</Link>
              </Button>
            </div>

            <p className="mt-6 text-zinc-600 text-sm">
              Free forever · No credit card required · Set up in 30 seconds
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}