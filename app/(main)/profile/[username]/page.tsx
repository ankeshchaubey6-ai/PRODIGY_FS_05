import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/clerk";
import { ProfileHeader } from "@/features/profile/components/ProfileHeader";
import { ProfileTabs } from "@/features/profile/components/ProfileTabs";

interface ProfilePageProps {
  params: { username: string };
}

export async function generateMetadata({
  params,
}: ProfilePageProps): Promise<Metadata> {
  const user = await prisma.user.findUnique({
    where: { username: params.username },
  });

  if (!user) return { title: "User not found" };

  return {
    title: `${user.name} (@${user.username})`,
    description: user.bio ?? `Check out ${user.name}'s profile on SMP`,
    openGraph: {
      title: `${user.name} (@${user.username})`,
      description: user.bio ?? "",
      images: user.avatarUrl ? [user.avatarUrl] : [],
    },
  };
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const [profileUser, me] = await Promise.all([
    prisma.user.findUnique({
      where: { username: params.username },
      include: {
        _count: {
          select: {
            posts: { where: { isDraft: false } },
            sentFollows: true,
            recvFollows: true,
          },
        },
      },
    }),
    getCurrentUser(),
  ]);

  if (!profileUser) notFound();

  const isOwnProfile = me?.id === profileUser.id;

  // Check if current user follows this profile
  let isFollowing = false;
  let isFollowedBy = false;

  if (me && !isOwnProfile) {
    const [followingRecord, followedByRecord] = await Promise.all([
      prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: me.id,
            followingId: profileUser.id,
          },
        },
      }),
      prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: profileUser.id,
            followingId: me.id,
          },
        },
      }),
    ]);
    isFollowing = !!followingRecord;
    isFollowedBy = !!followedByRecord;
  }

  return (
    <div className="min-h-screen">
      <ProfileHeader
        user={profileUser}
        isOwnProfile={isOwnProfile}
        isFollowing={isFollowing}
        isFollowedBy={isFollowedBy}
        currentUserId={me?.id}
      />
      <ProfileTabs
        user={profileUser}
        isOwnProfile={isOwnProfile}
        currentUserId={me?.id ?? ""}
      />
    </div>
  );
}