import type { Metadata } from "next";
import {
  Bell,
  Eye,
  Lock,
  MoonStar,
  Paintbrush,
  ShieldCheck,
  UserCircle2,
} from "lucide-react";
import { SettingsActionRow } from "@/features/settings/components/SettingsActionRow";
import { SettingsSectionCard } from "@/features/settings/components/SettingsSectionCard";
import { SettingsToggleRow } from "@/features/settings/components/SettingsToggleRow";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your account preferences",
};

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-background p-4 sm:p-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Personalize your SMP experience and control how your account behaves.
          </p>
        </div>

        <SettingsSectionCard
          title="Account"
          description="Manage the basics of your profile and account access."
          icon={<UserCircle2 className="h-5 w-5" />}
        >
          <SettingsActionRow
            title="Profile details"
            description="Edit your name, bio, username, and photo."
            icon={<UserCircle2 className="h-4 w-4" />}
            actionLabel="Edit"
          />
          <SettingsActionRow
            title="Security"
            description="Update your password or review sign-in methods."
            icon={<Lock className="h-4 w-4" />}
            actionLabel="Manage"
          />
        </SettingsSectionCard>

        <SettingsSectionCard
          title="Privacy"
          description="Control who can see your content and interact with you."
          icon={<ShieldCheck className="h-5 w-5" />}
        >
          <SettingsToggleRow
            title="Private account"
            description="Only approved followers can see your posts."
            icon={<Eye className="h-4 w-4" />}
          />
          <SettingsToggleRow
            title="Show activity status"
            description="Let others know when you are active."
            icon={<Bell className="h-4 w-4" />}
          />
        </SettingsSectionCard>

        <SettingsSectionCard
          title="Notifications"
          description="Choose what gets surfaced to you in-app."
          icon={<Bell className="h-5 w-5" />}
        >
          <SettingsToggleRow
            title="Likes and comments"
            description="Receive updates when people interact with your posts."
            icon={<Bell className="h-4 w-4" />}
          />
          <SettingsToggleRow
            title="Mentions and follows"
            description="See when someone mentions you or follows your account."
            icon={<Bell className="h-4 w-4" />}
          />
        </SettingsSectionCard>

        <SettingsSectionCard
          title="Appearance"
          description="Customize how SMP looks and feels on your device."
          icon={<Paintbrush className="h-5 w-5" />}
        >
          <SettingsToggleRow
            title="Dark mode"
            description="Use the darker color palette by default."
            icon={<MoonStar className="h-4 w-4" />}
          />
          <SettingsActionRow
            title="Theme preview"
            description="Preview available color themes and display options."
            icon={<Paintbrush className="h-4 w-4" />}
            actionLabel="Preview"
          />
        </SettingsSectionCard>
      </div>
    </div>
  );
}
