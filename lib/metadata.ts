import type { Metadata } from "next";
import { APP_NAME, APP_DESCRIPTION } from "@/lib/constants";

interface GenerateMetadataOptions {
  title?: string;
  description?: string;
  image?: string;
  noIndex?: boolean;
  type?: "website" | "article" | "profile";
  username?: string;
}

export function generatePageMetadata(
  options: GenerateMetadataOptions = {}
): Metadata {
  const {
    title,
    description = APP_DESCRIPTION,
    image,
    noIndex = false,
    type = "website",
    username,
  } = options;

  const fullTitle = title ? `${title} | ${APP_NAME}` : APP_NAME;
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const ogImage = image ?? `${baseUrl}/og-image.png`;

  return {
    title: fullTitle,
    description,
    ...(noIndex && { robots: { index: false, follow: false } }),
    openGraph: {
      type,
      title: fullTitle,
      description,
      url: baseUrl,
      siteName: APP_NAME,
      images: [{ url: ogImage, width: 1200, height: 630, alt: fullTitle }],
      ...(username && { profile: { username } }),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
      creator: username ? `@${username}` : undefined,
    },
    alternates: {
      canonical: baseUrl,
    },
  };
}