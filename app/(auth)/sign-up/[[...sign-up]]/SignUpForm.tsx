"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SignUp } from "@clerk/nextjs";

export function SignUpForm() {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="mx-auto w-full max-w-[420px]">
        <SignUp
          routing="path"
          path="/sign-up"
          signInUrl="/sign-in"
          appearance={{
            variables: {
              colorBackground: "#08070d",
              colorInputBackground: "#111114",
              colorInputText: "#f5f5f5",
              colorText: "#f5f5f5",
              colorTextSecondary: "#a1a1aa",
              colorPrimary: "#8b5cf6",
              colorSuccess: "#22c55e",
              colorDanger: "#f43f5e",
              borderRadius: "1rem",
            },
            elements: {
              rootBox: "w-full mx-auto bg-transparent",
              card: "rounded-[24px] border-0 bg-transparent shadow-none p-0 w-full",
              headerTitle: "hidden",
              headerSubtitle: "hidden",
              socialButtonsBlockButton:
                "border border-white/10 bg-zinc-900/80 hover:bg-zinc-800 text-white rounded-2xl h-11 text-sm font-medium transition-colors",
              socialButtonsBlockButtonText: "font-medium",
              dividerLine: "bg-white/10",
              dividerText: "text-zinc-500 text-xs",
              formFieldLabel: "text-sm font-medium text-zinc-200",
              formFieldInput:
                "border border-white/10 bg-[#111114] rounded-2xl h-11 text-sm text-white placeholder:text-zinc-500 focus:ring-2 focus:ring-violet-500/50 focus:border-transparent",
              formButtonPrimary:
                "bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400 text-white rounded-2xl h-12 text-sm font-semibold transition-all shadow-lg shadow-violet-500/20",
              footerActionLink: "text-violet-400 hover:text-violet-300 font-medium",
              formFieldErrorText: "text-rose-400 text-xs",
              alertText: "text-rose-400 text-sm",
            },
            layout: {
              socialButtonsPlacement: "top",
            },
          }}
        />
      </div>

      <div className="flex items-center justify-between text-sm text-zinc-500">
        <span>Already have an account?</span>
        <Link
          href="/sign-in"
          className="inline-flex items-center gap-1 font-medium text-violet-400 transition hover:text-violet-300"
        >
          Sign in <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
