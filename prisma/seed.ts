import {
  MediaType,
  Prisma,
  NotificationType,
  PrismaClient,
  ReportReason,
  ReportStatus,
  Role,
  Visibility,
} from "@prisma/client";
import { createHash } from "crypto";

const prisma = new PrismaClient();

type SeedUser = {
  key: string;
  id: string;
  clerkId: string;
  username: string;
  email: string;
  name: string;
  bio: string;
  website?: string;
  location?: string;
  role: Role;
  isVerified: boolean;
  isPrivate: boolean;
  createdAt: Date;
  avatarUrl: string;
  coverUrl: string;
};

type SeedPost = {
  key: string;
  id: string;
  authorKey: string;
  content: string;
  visibility: Visibility;
  location?: string;
  isPinned?: boolean;
  isDraft?: boolean;
  createdAt: Date;
  media?: {
    id: string;
    url: string;
    type: MediaType;
    order: number;
  }[];
};

type SeedComment = {
  key: string;
  id: string;
  postKey: string;
  authorKey: string;
  content: string;
  createdAt: Date;
};

type SeedReply = {
  key: string;
  id: string;
  commentKey: string;
  authorKey: string;
  content: string;
  createdAt: Date;
};

type SeedNotification = {
  key: string;
  id: string;
  recipientKey: string;
  triggerKey?: string;
  type: NotificationType;
  postKey?: string;
  commentKey?: string;
  isRead: boolean;
  createdAt: Date;
};

type SeedReport = {
  key: string;
  id: string;
  reporterKey: string;
  postKey?: string;
  reason: ReportReason;
  details: string;
  status: ReportStatus;
  createdAt: Date;
};

const now = new Date();

function makeId(label: string) {
  return `c${createHash("sha1").update(label).digest("hex").slice(0, 24)}`;
}

function daysAgo(days: number, hour = 12, minute = 0) {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date;
}

function svgDataUrl(svg: string) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function avatarSvg(name: string, from: string, to: string) {
  const label = initials(name);
  return svgDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${from}" />
          <stop offset="100%" stop-color="${to}" />
        </linearGradient>
      </defs>
      <rect width="256" height="256" rx="128" fill="url(#g)" />
      <circle cx="128" cy="102" r="48" fill="rgba(255,255,255,0.18)" />
      <path d="M58 214c18-33 46-50 70-50s52 17 70 50" fill="rgba(255,255,255,0.18)" />
      <text x="128" y="140" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="72" font-weight="700" fill="#ffffff">${label}</text>
    </svg>
  `);
}

function coverSvg(title: string, subtitle: string, from: string, to: string) {
  return svgDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 420">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${from}" />
          <stop offset="100%" stop-color="${to}" />
        </linearGradient>
      </defs>
      <rect width="1200" height="420" fill="url(#g)" />
      <circle cx="1060" cy="80" r="140" fill="rgba(255,255,255,0.10)" />
      <circle cx="1020" cy="250" r="220" fill="rgba(255,255,255,0.07)" />
      <circle cx="140" cy="330" r="190" fill="rgba(255,255,255,0.08)" />
      <text x="64" y="152" font-family="Arial, Helvetica, sans-serif" font-size="62" font-weight="700" fill="#ffffff">${title}</text>
      <text x="64" y="214" font-family="Arial, Helvetica, sans-serif" font-size="28" fill="rgba(255,255,255,0.85)">${subtitle}</text>
    </svg>
  `);
}

function postMediaSvg(headline: string, subline: string, from: string, to: string) {
  return svgDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${from}" />
          <stop offset="100%" stop-color="${to}" />
        </linearGradient>
      </defs>
      <rect width="1200" height="800" rx="36" fill="url(#g)" />
      <rect x="64" y="72" width="420" height="20" rx="10" fill="rgba(255,255,255,0.22)" />
      <rect x="64" y="112" width="720" height="26" rx="13" fill="rgba(255,255,255,0.30)" />
      <rect x="64" y="156" width="540" height="18" rx="9" fill="rgba(255,255,255,0.18)" />
      <circle cx="946" cy="204" r="118" fill="rgba(255,255,255,0.16)" />
      <rect x="840" y="340" width="260" height="220" rx="28" fill="rgba(15,23,42,0.20)" stroke="rgba(255,255,255,0.20)" />
      <rect x="874" y="380" width="192" height="16" rx="8" fill="rgba(255,255,255,0.65)" />
      <rect x="874" y="412" width="156" height="16" rx="8" fill="rgba(255,255,255,0.45)" />
      <rect x="874" y="458" width="190" height="64" rx="18" fill="rgba(255,255,255,0.18)" />
      <text x="64" y="404" font-family="Arial, Helvetica, sans-serif" font-size="58" font-weight="700" fill="#ffffff">${headline}</text>
      <text x="64" y="468" font-family="Arial, Helvetica, sans-serif" font-size="28" fill="rgba(255,255,255,0.90)">${subline}</text>
    </svg>
  `);
}

const seedUsers: Omit<SeedUser, "avatarUrl" | "coverUrl">[] = [
  {
    key: "alex",
    id: makeId("user-alex"),
    clerkId: "demo-clerk-alex",
    username: "alex_morgan",
    email: "alex@example.com",
    name: "Alex Morgan",
    bio: "Product-minded builder sharing shipping notes, team lessons, and clean design systems.",
    website: "https://alexmorgan.dev",
    location: "San Francisco, CA",
    role: Role.ADMIN,
    isVerified: true,
    isPrivate: false,
    createdAt: daysAgo(24, 9),
  },
  {
    key: "priya",
    id: makeId("user-priya"),
    clerkId: "demo-clerk-priya",
    username: "priya_sharma",
    email: "priya@example.com",
    name: "Priya Sharma",
    bio: "Full-stack engineer focused on product velocity, TypeScript ergonomics, and thoughtful reviews.",
    website: "https://priyasharma.dev",
    location: "Bengaluru, IN",
    role: Role.USER,
    isVerified: true,
    isPrivate: false,
    createdAt: daysAgo(18, 10),
  },
  {
    key: "james",
    id: makeId("user-james"),
    clerkId: "demo-clerk-james",
    username: "james_chen",
    email: "james@example.com",
    name: "James Chen",
    bio: "AI researcher who likes practical demos, crisp docs, and small experiments that ship fast.",
    website: "https://jameschen.ai",
    location: "Austin, TX",
    role: Role.USER,
    isVerified: false,
    isPrivate: false,
    createdAt: daysAgo(13, 11),
  },
  {
    key: "sofia",
    id: makeId("user-sofia"),
    clerkId: "demo-clerk-sofia",
    username: "sofia_diaz",
    email: "sofia@example.com",
    name: "Sofia Diaz",
    bio: "Designer working on clearer flows, calmer interfaces, and better defaults for busy teams.",
    website: "https://sofiadiaz.design",
    location: "Miami, FL",
    role: Role.USER,
    isVerified: true,
    isPrivate: true,
    createdAt: daysAgo(9, 14),
  },
  {
    key: "marcus",
    id: makeId("user-marcus"),
    clerkId: "demo-clerk-marcus",
    username: "marcus_williams",
    email: "marcus@example.com",
    name: "Marcus Williams",
    bio: "Operator and investor. Present but intentionally low-activity so empty states stay honest.",
    website: "https://marcuswilliams.vc",
    location: "Chicago, IL",
    role: Role.USER,
    isVerified: false,
    isPrivate: true,
    createdAt: daysAgo(5, 16),
  },
  {
    key: "yuki",
    id: makeId("user-yuki"),
    clerkId: "demo-clerk-yuki",
    username: "yuki_tanaka",
    email: "yuki@example.com",
    name: "Yuki Tanaka",
    bio: "Backend and platform engineer who cares about speed, reliability, and clean data boundaries.",
    website: "https://yukitanaka.dev",
    location: "Seattle, WA",
    role: Role.USER,
    isVerified: false,
    isPrivate: false,
    createdAt: daysAgo(3, 9),
  },
  {
    key: "emma",
    id: makeId("user-emma"),
    clerkId: "demo-clerk-emma",
    username: "emma_okonkwo",
    email: "emma@example.com",
    name: "Emma Okonkwo",
    bio: "Creator and photographer documenting small moments, studio setups, and remote-work rituals.",
    website: "https://emmaokonkwo.com",
    location: "London, UK",
    role: Role.USER,
    isVerified: true,
    isPrivate: false,
    createdAt: daysAgo(1, 13),
  },
  {
    key: "liam",
    id: makeId("user-liam"),
    clerkId: "demo-clerk-liam",
    username: "liam_foster",
    email: "liam@example.com",
    name: "Liam Foster",
    bio: "Performance-focused engineer who likes small release notes, tight APIs, and useful tooling.",
    website: "https://liamfoster.io",
    location: "Boston, MA",
    role: Role.USER,
    isVerified: false,
    isPrivate: false,
    createdAt: daysAgo(6, 8),
  },
];

const avatarThemes = {
  alex: ["#0f172a", "#2563eb"],
  priya: ["#0f766e", "#06b6d4"],
  james: ["#312e81", "#7c3aed"],
  sofia: ["#7c2d12", "#f97316"],
  marcus: ["#1f2937", "#64748b"],
  yuki: ["#065f46", "#10b981"],
  emma: ["#831843", "#ec4899"],
  liam: ["#1e3a8a", "#38bdf8"],
} as const;

const userSeedData: SeedUser[] = seedUsers.map((user) => {
  const [from, to] = avatarThemes[user.key as keyof typeof avatarThemes];
  return {
    ...user,
    avatarUrl: avatarSvg(user.name, from, to),
    coverUrl: coverSvg(
      `@${user.username}`,
      user.bio.slice(0, 74),
      from,
      to
    ),
  };
});

const seedHashtags = [
  "buildinpublic",
  "productdesign",
  "nextjs",
  "typescript",
  "react",
  "coding",
  "developer",
  "productivity",
  "design",
  "ux",
  "ai",
  "engineering",
  "photography",
  "stories",
  "opensource",
  "devtools",
  "debugging",
  "remote",
  "leadership",
  "webapp",
];

const seedPosts: SeedPost[] = [
  {
    key: "alex-launch",
    id: makeId("post-alex-launch"),
    authorKey: "alex",
    content:
      "Just shipped a cleaner dashboard flow after a month of small iterations. Proud of the team for keeping the feedback loop tight. #buildinpublic #productdesign #nextjs",
    visibility: Visibility.PUBLIC,
    location: "San Francisco, CA",
    isPinned: true,
    createdAt: daysAgo(10, 8),
    media: [
      {
        id: makeId("media-alex-launch-0"),
        url: postMediaSvg(
          "Dashboard",
          "Faster onboarding, clearer metrics, tighter spacing.",
          "#0f172a",
          "#2563eb"
        ),
        type: MediaType.IMAGE,
        order: 0,
      },
    ],
  },
  {
    key: "alex-followers",
    id: makeId("post-alex-followers"),
    authorKey: "alex",
    content:
      "A good product review should leave the next person with one clear action, not ten opinions. Simplicity compounds. #leadership #productivity",
    visibility: Visibility.FOLLOWERS,
    location: "San Francisco, CA",
    createdAt: daysAgo(7, 11),
  },
  {
    key: "alex-mention",
    id: makeId("post-alex-mention"),
    authorKey: "alex",
    content:
      "Big thanks to @priya_sharma for pushing the refactor over the line and keeping the API predictable. #engineering #typescript",
    visibility: Visibility.PUBLIC,
    location: "San Francisco, CA",
    createdAt: daysAgo(4, 14),
    media: [
      {
        id: makeId("media-alex-mention-0"),
        url: postMediaSvg(
          "Refactor",
          "Cleaner contracts and fewer edge cases for the next release.",
          "#1d4ed8",
          "#22c55e"
        ),
        type: MediaType.IMAGE,
        order: 0,
      },
    ],
  },
  {
    key: "priya-ship",
    id: makeId("post-priya-ship"),
    authorKey: "priya",
    content:
      "Refactor complete. The API layer is smaller, the UI is calmer, and the edit form validation now matches the server action rules. #typescript #react #developer",
    visibility: Visibility.PUBLIC,
    location: "Bengaluru, IN",
    createdAt: daysAgo(9, 9),
    media: [
      {
        id: makeId("media-priya-ship-0"),
        url: postMediaSvg(
          "Validation",
          "Client and server rules now tell the same story.",
          "#0f766e",
          "#06b6d4"
        ),
        type: MediaType.IMAGE,
        order: 0,
      },
    ],
  },
  {
    key: "priya-learn",
    id: makeId("post-priya-learn"),
    authorKey: "priya",
    content:
      "Best way to learn a codebase: trace one real user journey end to end and note every assumption. It beats watching another tutorial. #coding #productivity",
    visibility: Visibility.PUBLIC,
    location: "Bengaluru, IN",
    createdAt: daysAgo(6, 15),
  },
  {
    key: "priya-draft",
    id: makeId("post-priya-draft"),
    authorKey: "priya",
    content:
      "Draft note for the next changelog. Needs a stronger headline and one screenshot before publishing.",
    visibility: Visibility.PRIVATE,
    isDraft: true,
    location: "Bengaluru, IN",
    createdAt: daysAgo(3, 13),
  },
  {
    key: "james-ai",
    id: makeId("post-james-ai"),
    authorKey: "james",
    content:
      "Applied a smaller context window to our internal assistant and the responses got faster without losing quality. #ai #engineering #webapp",
    visibility: Visibility.PUBLIC,
    location: "Austin, TX",
    createdAt: daysAgo(8, 10),
    media: [
      {
        id: makeId("media-james-ai-0"),
        url: postMediaSvg(
          "Assistant",
          "Smaller prompts, better answers, faster feedback.",
          "#312e81",
          "#7c3aed"
        ),
        type: MediaType.IMAGE,
        order: 0,
      },
    ],
  },
  {
    key: "james-private",
    id: makeId("post-james-private"),
    authorKey: "james",
    content:
      "Private notes for the next release. Keeping this out of the public feed until the numbers settle.",
    visibility: Visibility.PRIVATE,
    location: "Austin, TX",
    createdAt: daysAgo(4, 17),
  },
  {
    key: "sofia-design",
    id: makeId("post-sofia-design"),
    authorKey: "sofia",
    content:
      "A clearer empty-state pattern can make a low-data account feel intentional instead of broken. Design is often about reducing anxiety. #design #ux",
    visibility: Visibility.FOLLOWERS,
    location: "Miami, FL",
    createdAt: daysAgo(5, 12),
    media: [
      {
        id: makeId("media-sofia-design-0"),
        url: postMediaSvg(
          "Empty State",
          "Helpful copy turns a blank slate into guidance.",
          "#7c2d12",
          "#f97316"
        ),
        type: MediaType.IMAGE,
        order: 0,
      },
    ],
  },
  {
    key: "emma-photo",
    id: makeId("post-emma-photo"),
    authorKey: "emma",
    content:
      "Morning light and a quiet desk. Sometimes the best creative brief is simply to observe what is already there. #photography #stories #remote",
    visibility: Visibility.PUBLIC,
    location: "London, UK",
    createdAt: daysAgo(3, 7),
    media: [
      {
        id: makeId("media-emma-photo-0"),
        url: postMediaSvg(
          "Morning Light",
          "A calm frame, a clean desk, and a short list.",
          "#831843",
          "#ec4899"
        ),
        type: MediaType.IMAGE,
        order: 0,
      },
    ],
  },
  {
    key: "emma-ritual",
    id: makeId("post-emma-ritual"),
    authorKey: "emma",
    content:
      "Remote work ritual: coffee, one document, one task, and one short walk before the next meeting. Keeps the day from splintering. #productivity #remote",
    visibility: Visibility.PUBLIC,
    location: "London, UK",
    createdAt: daysAgo(1, 10),
  },
  {
    key: "yuki-devtools",
    id: makeId("post-yuki-devtools"),
    authorKey: "yuki",
    content:
      "Built a tiny CLI to generate local preview assets. The first pass saved a surprising amount of time during UI work. #opensource #devtools #debugging",
    visibility: Visibility.PUBLIC,
    location: "Seattle, WA",
    createdAt: daysAgo(2, 11),
    media: [
      {
        id: makeId("media-yuki-devtools-0"),
        url: postMediaSvg(
          "CLI Preview",
          "Useful tooling should remove friction, not add it.",
          "#065f46",
          "#10b981"
        ),
        type: MediaType.IMAGE,
        order: 0,
      },
    ],
  },
  {
    key: "liam-release",
    id: makeId("post-liam-release"),
    authorKey: "liam",
    content:
      "Small release note: reduced API latency by trimming one unnecessary query path and tightening the cache key. #engineering #performance",
    visibility: Visibility.PUBLIC,
    location: "Boston, MA",
    createdAt: daysAgo(6, 6),
  },
];

const followPairs = [
  ["alex", "priya"],
  ["alex", "james"],
  ["alex", "sofia"],
  ["alex", "emma"],
  ["priya", "alex"],
  ["priya", "emma"],
  ["priya", "yuki"],
  ["priya", "liam"],
  ["james", "alex"],
  ["james", "priya"],
  ["james", "emma"],
  ["sofia", "alex"],
  ["sofia", "priya"],
  ["emma", "alex"],
  ["emma", "priya"],
  ["emma", "yuki"],
  ["yuki", "alex"],
  ["yuki", "priya"],
  ["yuki", "emma"],
  ["liam", "priya"],
  ["liam", "emma"],
] as const;

const seedComments: SeedComment[] = [
  {
    key: "comment-1",
    id: makeId("comment-1"),
    postKey: "alex-launch",
    authorKey: "priya",
    content: "This flow feels much smoother. The spacing and hierarchy are both cleaner now.",
    createdAt: daysAgo(9, 10),
  },
  {
    key: "comment-2",
    id: makeId("comment-2"),
    postKey: "alex-launch",
    authorKey: "emma",
    content: "The before and after is easy to understand. Nice release note for the team.",
    createdAt: daysAgo(9, 11),
  },
  {
    key: "comment-3",
    id: makeId("comment-3"),
    postKey: "priya-ship",
    authorKey: "alex",
    content: "This is the kind of validation alignment that saves hours later. Great cleanup.",
    createdAt: daysAgo(8, 15),
  },
  {
    key: "comment-4",
    id: makeId("comment-4"),
    postKey: "priya-ship",
    authorKey: "yuki",
    content: "The server-action parity is the part that matters most. Nice to see it reflected here.",
    createdAt: daysAgo(8, 16),
  },
  {
    key: "comment-5",
    id: makeId("comment-5"),
    postKey: "james-ai",
    authorKey: "alex",
    content: "That is a great tradeoff. Faster responses are only useful if the answers stay reliable.",
    createdAt: daysAgo(7, 13),
  },
  {
    key: "comment-6",
    id: makeId("comment-6"),
    postKey: "sofia-design",
    authorKey: "liam",
    content: "This is the difference between a blank screen and a useful handoff. Strong example.",
    createdAt: daysAgo(4, 12),
  },
  {
    key: "comment-7",
    id: makeId("comment-7"),
    postKey: "emma-photo",
    authorKey: "priya",
    content: "The lighting is gorgeous. It feels calm without losing detail.",
    createdAt: daysAgo(3, 9),
  },
  {
    key: "comment-8",
    id: makeId("comment-8"),
    postKey: "emma-photo",
    authorKey: "james",
    content: "Really strong composition. The restraint makes the image work harder.",
    createdAt: daysAgo(3, 10),
  },
  {
    key: "comment-9",
    id: makeId("comment-9"),
    postKey: "yuki-devtools",
    authorKey: "emma",
    content: "Local preview assets are such a good dev-time optimization. Tiny tool, real payoff.",
    createdAt: daysAgo(2, 14),
  },
  {
    key: "comment-10",
    id: makeId("comment-10"),
    postKey: "liam-release",
    authorKey: "priya",
    content: "This is exactly the sort of optimization that keeps a product feeling responsive.",
    createdAt: daysAgo(5, 10),
  },
  {
    key: "comment-11",
    id: makeId("comment-11"),
    postKey: "alex-mention",
    authorKey: "emma",
    content: "Good callout. Cross-functional refactors usually live or die on communication.",
    createdAt: daysAgo(4, 18),
  },
  {
    key: "comment-12",
    id: makeId("comment-12"),
    postKey: "alex-followers",
    authorKey: "yuki",
    content: "That framing helps a lot. Fewer opinions, more clear action items.",
    createdAt: daysAgo(7, 18),
  },
];

const seedReplies: SeedReply[] = [
  {
    key: "reply-1",
    id: makeId("reply-1"),
    commentKey: "comment-1",
    authorKey: "alex",
    content: "That was the goal. We wanted the smallest possible change in the user flow.",
    createdAt: daysAgo(9, 12),
  },
  {
    key: "reply-2",
    id: makeId("reply-2"),
    commentKey: "comment-1",
    authorKey: "emma",
    content: "You can really feel the difference in the pacing now.",
    createdAt: daysAgo(9, 12, 30),
  },
  {
    key: "reply-3",
    id: makeId("reply-3"),
    commentKey: "comment-3",
    authorKey: "priya",
    content: "Exactly. It keeps the form simple while still being explicit about the rules.",
    createdAt: daysAgo(8, 17),
  },
  {
    key: "reply-4",
    id: makeId("reply-4"),
    commentKey: "comment-6",
    authorKey: "alex",
    content: "That is the kind of low-friction guidance we want on every empty state.",
    createdAt: daysAgo(4, 13),
  },
  {
    key: "reply-5",
    id: makeId("reply-5"),
    commentKey: "comment-7",
    authorKey: "james",
    content: "Agreed. The restraint makes the story feel more honest.",
    createdAt: daysAgo(3, 11),
  },
  {
    key: "reply-6",
    id: makeId("reply-6"),
    commentKey: "comment-11",
    authorKey: "alex",
    content: "Exactly. It saved us from having to revisit the same bug twice.",
    createdAt: daysAgo(4, 19),
  },
];

const postLikes = [
  ["priya", "alex-launch"],
  ["james", "alex-launch"],
  ["sofia", "alex-launch"],
  ["emma", "alex-launch"],
  ["yuki", "alex-launch"],
  ["liam", "alex-followers"],
  ["emma", "alex-followers"],
  ["alex", "priya-ship"],
  ["james", "priya-ship"],
  ["emma", "priya-ship"],
  ["yuki", "priya-ship"],
  ["alex", "priya-learn"],
  ["emma", "priya-learn"],
  ["alex", "james-ai"],
  ["priya", "james-ai"],
  ["sofia", "james-ai"],
  ["liam", "james-ai"],
  ["priya", "sofia-design"],
  ["alex", "sofia-design"],
  ["emma", "sofia-design"],
  ["alex", "emma-photo"],
  ["priya", "emma-photo"],
  ["james", "emma-photo"],
  ["yuki", "emma-photo"],
  ["alex", "emma-ritual"],
  ["priya", "emma-ritual"],
  ["alex", "yuki-devtools"],
  ["james", "yuki-devtools"],
  ["emma", "yuki-devtools"],
  ["priya", "liam-release"],
  ["emma", "liam-release"],
] as const;

const commentLikes = [
  ["alex", "comment-1"],
  ["emma", "comment-1"],
  ["james", "comment-1"],
  ["alex", "comment-3"],
  ["yuki", "comment-3"],
  ["liam", "comment-6"],
  ["alex", "comment-7"],
  ["priya", "comment-9"],
  ["emma", "comment-10"],
  ["james", "comment-11"],
  ["alex", "comment-12"],
] as const;

const replyLikes = [
  ["priya", "reply-1"],
  ["emma", "reply-1"],
  ["alex", "reply-2"],
  ["james", "reply-3"],
  ["liam", "reply-4"],
  ["priya", "reply-5"],
] as const;

const bookmarkPairs = [
  ["alex", "priya-ship"],
  ["alex", "emma-photo"],
  ["alex", "yuki-devtools"],
  ["priya", "alex-launch"],
  ["priya", "emma-photo"],
  ["emma", "alex-mention"],
  ["yuki", "sofia-design"],
  ["liam", "alex-launch"],
] as const;

const seedNotifications: SeedNotification[] = [
  {
    key: "notif-1",
    id: makeId("notif-1"),
    recipientKey: "alex",
    triggerKey: "priya",
    type: NotificationType.LIKE,
    postKey: "alex-launch",
    isRead: false,
    createdAt: daysAgo(8, 8),
  },
  {
    key: "notif-2",
    id: makeId("notif-2"),
    recipientKey: "alex",
    triggerKey: "emma",
    type: NotificationType.COMMENT,
    postKey: "alex-launch",
    commentKey: "comment-2",
    isRead: true,
    createdAt: daysAgo(8, 9),
  },
  {
    key: "notif-3",
    id: makeId("notif-3"),
    recipientKey: "alex",
    triggerKey: "priya",
    type: NotificationType.FOLLOW,
    isRead: false,
    createdAt: daysAgo(7, 12),
  },
  {
    key: "notif-4",
    id: makeId("notif-4"),
    recipientKey: "priya",
    triggerKey: "alex",
    type: NotificationType.MENTION,
    postKey: "alex-mention",
    isRead: false,
    createdAt: daysAgo(4, 15),
  },
  {
    key: "notif-5",
    id: makeId("notif-5"),
    recipientKey: "alex",
    triggerKey: "alex",
    type: NotificationType.REPLY,
    postKey: "alex-launch",
    commentKey: "comment-1",
    isRead: false,
    createdAt: daysAgo(9, 13),
  },
  {
    key: "notif-6",
    id: makeId("notif-6"),
    recipientKey: "emma",
    triggerKey: "alex",
    type: NotificationType.LIKE,
    postKey: "emma-photo",
    isRead: true,
    createdAt: daysAgo(3, 12),
  },
  {
    key: "notif-7",
    id: makeId("notif-7"),
    recipientKey: "yuki",
    triggerKey: "emma",
    type: NotificationType.COMMENT,
    postKey: "yuki-devtools",
    commentKey: "comment-9",
    isRead: false,
    createdAt: daysAgo(2, 16),
  },
  {
    key: "notif-8",
    id: makeId("notif-8"),
    recipientKey: "alex",
    type: NotificationType.SYSTEM,
    isRead: true,
    createdAt: daysAgo(1, 8),
  },
];

const seedReports: SeedReport[] = [
  {
    key: "report-1",
    id: makeId("report-1"),
    reporterKey: "james",
    postKey: "alex-launch",
    reason: ReportReason.SPAM,
    details: "Needs a review for repeated promotional phrasing in the intro.",
    status: ReportStatus.PENDING,
    createdAt: daysAgo(3, 10),
  },
  {
    key: "report-2",
    id: makeId("report-2"),
    reporterKey: "alex",
    postKey: "james-ai",
    reason: ReportReason.MISINFORMATION,
    details: "The wording could be interpreted as a benchmark claim without context.",
    status: ReportStatus.REVIEWED,
    createdAt: daysAgo(5, 14),
  },
  {
    key: "report-3",
    id: makeId("report-3"),
    reporterKey: "priya",
    postKey: "liam-release",
    reason: ReportReason.OTHER,
    details: "Looks fine, but the post is missing a little more context for new users.",
    status: ReportStatus.RESOLVED,
    createdAt: daysAgo(2, 15),
  },
  {
    key: "report-4",
    id: makeId("report-4"),
    reporterKey: "emma",
    postKey: "sofia-design",
    reason: ReportReason.HARASSMENT,
    details: "No policy issue in the final copy, but this is useful for moderation testing.",
    status: ReportStatus.DISMISSED,
    createdAt: daysAgo(1, 17),
  },
];

const adminLogSeeds = [
  {
    key: "log-1",
    id: makeId("log-1"),
    action: "VERIFY_USER",
    targetKey: "priya",
    details: { reason: "Identity confirmed during onboarding" },
    createdAt: daysAgo(8, 8),
  },
  {
    key: "log-2",
    id: makeId("log-2"),
    action: "UPDATE_USER_ROLE",
    targetKey: "liam",
    details: { role: "USER", source: "admin-panel" },
    createdAt: daysAgo(6, 17),
  },
  {
    key: "log-3",
    id: makeId("log-3"),
    action: "UPDATE_REPORT_STATUS",
    targetKey: "report-2",
    details: { status: "REVIEWED" },
    createdAt: daysAgo(5, 16),
  },
  {
    key: "log-4",
    id: makeId("log-4"),
    action: "PLATFORM_SETTINGS_UPDATED",
    targetKey: null,
    details: { setting: "max_post_length", value: 2000 },
    createdAt: daysAgo(2, 10),
  },
  {
    key: "log-5",
    id: makeId("log-5"),
    action: "UPDATE_REPORT_STATUS",
    targetKey: "report-1",
    details: { status: "PENDING" },
    createdAt: daysAgo(3, 12),
  },
];

async function wipeExistingData() {
  console.log("Clearing existing data...");

  await prisma.$transaction([
    prisma.comment.deleteMany(),
    prisma.reply.deleteMany(),
    prisma.like.deleteMany(),
    prisma.bookmark.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.mention.deleteMany(),
    prisma.postHashtag.deleteMany(),
    prisma.media.deleteMany(),
    prisma.report.deleteMany(),
    prisma.adminLog.deleteMany(),
    prisma.follow.deleteMany(),
    prisma.post.deleteMany(),
    prisma.hashtag.deleteMany(),
    prisma.user.deleteMany(),
    prisma.conversationParticipant.deleteMany(),
    prisma.message.deleteMany(),
    prisma.conversation.deleteMany(),
  ]);
}

async function main() {
  console.log("Starting database seed...");

  await wipeExistingData();

  const createdUsers = await Promise.all(
    userSeedData.map((user) =>
      prisma.user.upsert({
        where: { clerkId: user.clerkId },
        create: {
          id: user.id,
          clerkId: user.clerkId,
          username: user.username,
          email: user.email,
          name: user.name,
          bio: user.bio,
          website: user.website ?? null,
          location: user.location ?? null,
          avatarUrl: user.avatarUrl,
          coverUrl: user.coverUrl,
          role: user.role,
          isVerified: user.isVerified,
          isPrivate: user.isPrivate,
          createdAt: user.createdAt,
        },
        update: {
          username: user.username,
          email: user.email,
          name: user.name,
          bio: user.bio,
          website: user.website ?? null,
          location: user.location ?? null,
          avatarUrl: user.avatarUrl,
          coverUrl: user.coverUrl,
          role: user.role,
          isVerified: user.isVerified,
          isPrivate: user.isPrivate,
          createdAt: user.createdAt,
        },
      })
    )
  );

  const usersByKey = new Map(
    userSeedData.map((user, index) => [user.key, createdUsers[index]])
  );
  const usersByUsername = new Map(
    userSeedData.map((user, index) => [user.username.toLowerCase(), createdUsers[index]])
  );

  const createdHashtags = await Promise.all(
    seedHashtags.map((name) =>
      prisma.hashtag.upsert({
        where: { name },
        create: {
          id: makeId(`hashtag-${name}`),
          name,
        },
        update: {},
      })
    )
  );

  const hashtagsByName = new Map(
    seedHashtags.map((name, index) => [name, createdHashtags[index]])
  );

  await Promise.all(
    followPairs.map(([followerKey, followingKey]) =>
      prisma.follow.upsert({
        where: {
          followerId_followingId: {
            followerId: usersByKey.get(followerKey)!.id,
            followingId: usersByKey.get(followingKey)!.id,
          },
        },
        create: {
          id: makeId(`follow-${followerKey}-${followingKey}`),
          followerId: usersByKey.get(followerKey)!.id,
          followingId: usersByKey.get(followingKey)!.id,
          createdAt: daysAgo(7, 12),
        },
        update: {},
      })
    )
  );

  const createdPosts = await Promise.all(
    seedPosts.map((post) => {
      const authorId = usersByKey.get(post.authorKey)!.id;
      return prisma.post.upsert({
        where: { id: post.id },
        create: {
          id: post.id,
          authorId,
          content: post.content,
          visibility: post.visibility,
          isPinned: post.isPinned ?? false,
          isDraft: post.isDraft ?? false,
          location: post.location ?? null,
          createdAt: post.createdAt,
          media: post.media?.length
            ? {
                create: post.media.map((media) => ({
                  id: media.id,
                  url: media.url,
                  type: media.type,
                  order: media.order,
                })),
              }
            : undefined,
        },
        update: {
          authorId,
          content: post.content,
          visibility: post.visibility,
          isPinned: post.isPinned ?? false,
          isDraft: post.isDraft ?? false,
          location: post.location ?? null,
          createdAt: post.createdAt,
        },
        include: { media: true },
      });
    })
  );

  const postsByKey = new Map(
    seedPosts.map((post, index) => [post.key, createdPosts[index]])
  );

  await Promise.all(
    seedPosts.flatMap((post) => {
      const postRecord = postsByKey.get(post.key)!;
      const hashtagNames = Array.from(
        new Set((post.content.match(/#(\w+)/g) ?? []).map((tag) => tag.slice(1).toLowerCase()))
      ).filter((name) => hashtagsByName.has(name));

      const mentionNames = Array.from(
        new Set((post.content.match(/@(\w+)/g) ?? []).map((tag) => tag.slice(1).toLowerCase()))
      );
      const mentionedUsers = mentionNames
        .map((username) => ({
          seed: userSeedData.find(
            (user) => user.username.toLowerCase() === username
          ),
          created: usersByUsername.get(username),
        }))
        .filter(
          (
            value
          ): value is {
            seed: (typeof userSeedData)[number];
            created: (typeof createdUsers)[number];
          } => !!value.seed && !!value.created
        );

      const operations: Prisma.PrismaPromise<unknown>[] = hashtagNames.map((name) =>
        prisma.postHashtag.upsert({
          where: {
            postId_hashtagId: {
              postId: postRecord.id,
              hashtagId: hashtagsByName.get(name)!.id,
            },
          },
          create: {
            postId: postRecord.id,
            hashtagId: hashtagsByName.get(name)!.id,
          },
          update: {},
        })
      );

      for (const mentionedUser of mentionedUsers) {
        operations.push(
          prisma.mention.upsert({
            where: {
              postId_userId: {
                postId: postRecord.id,
                userId: mentionedUser.created.id,
              },
            },
            create: {
              postId: postRecord.id,
              userId: mentionedUser.created.id,
            },
            update: {},
          }),
          prisma.notification.upsert({
            where: {
              id: makeId(`notif-mention-${post.key}-${mentionedUser.seed.key}`),
            },
            create: {
              id: makeId(`notif-mention-${post.key}-${mentionedUser.seed.key}`),
              recipientId: mentionedUser.created.id,
              triggerId: usersByKey.get(post.authorKey)!.id,
              type: NotificationType.MENTION,
              postId: postRecord.id,
              isRead: false,
              createdAt: post.createdAt,
            },
            update: {},
          })
        );
      }

      return operations;
    })
  );

  const createdComments = await Promise.all(
    seedComments.map((comment) =>
      prisma.comment.upsert({
        where: { id: comment.id },
        create: {
          id: comment.id,
          postId: postsByKey.get(comment.postKey)!.id,
          authorId: usersByKey.get(comment.authorKey)!.id,
          content: comment.content,
          createdAt: comment.createdAt,
        },
        update: {
          postId: postsByKey.get(comment.postKey)!.id,
          authorId: usersByKey.get(comment.authorKey)!.id,
          content: comment.content,
          createdAt: comment.createdAt,
        },
      })
    )
  );

  const commentsByKey = new Map(
    seedComments.map((comment, index) => [comment.key, createdComments[index]])
  );

  await Promise.all(
    seedReplies.map((reply) =>
      prisma.reply.upsert({
        where: { id: reply.id },
        create: {
          id: reply.id,
          commentId: commentsByKey.get(reply.commentKey)!.id,
          authorId: usersByKey.get(reply.authorKey)!.id,
          content: reply.content,
          createdAt: reply.createdAt,
        },
        update: {
          commentId: commentsByKey.get(reply.commentKey)!.id,
          authorId: usersByKey.get(reply.authorKey)!.id,
          content: reply.content,
          createdAt: reply.createdAt,
        },
      })
    )
  );

  await Promise.all(
    postLikes.map(([userKey, postKey]) =>
      prisma.like.upsert({
        where: {
          userId_postId: {
            userId: usersByKey.get(userKey)!.id,
            postId: postsByKey.get(postKey)!.id,
          },
        },
        create: {
          id: makeId(`like-post-${userKey}-${postKey}`),
          userId: usersByKey.get(userKey)!.id,
          postId: postsByKey.get(postKey)!.id,
          createdAt: daysAgo(3, 10),
        },
        update: {},
      })
    )
  );

  await Promise.all(
    commentLikes.map(([userKey, commentKey]) =>
      prisma.like.upsert({
        where: {
          userId_commentId: {
            userId: usersByKey.get(userKey)!.id,
            commentId: commentsByKey.get(commentKey)!.id,
          },
        },
        create: {
          id: makeId(`like-comment-${userKey}-${commentKey}`),
          userId: usersByKey.get(userKey)!.id,
          commentId: commentsByKey.get(commentKey)!.id,
          createdAt: daysAgo(2, 9),
        },
        update: {},
      })
    )
  );

  await Promise.all(
    replyLikes.map(([userKey, replyKey]) =>
      prisma.like.upsert({
        where: {
          userId_replyId: {
            userId: usersByKey.get(userKey)!.id,
            replyId: makeId(replyKey),
          },
        },
        create: {
          id: makeId(`like-reply-${userKey}-${replyKey}`),
          userId: usersByKey.get(userKey)!.id,
          replyId: makeId(replyKey),
          createdAt: daysAgo(1, 15),
        },
        update: {},
      })
    )
  );

  await Promise.all(
    bookmarkPairs.map(([userKey, postKey]) =>
      prisma.bookmark.upsert({
        where: {
          userId_postId: {
            userId: usersByKey.get(userKey)!.id,
            postId: postsByKey.get(postKey)!.id,
          },
        },
        create: {
          id: makeId(`bookmark-${userKey}-${postKey}`),
          userId: usersByKey.get(userKey)!.id,
          postId: postsByKey.get(postKey)!.id,
          createdAt: daysAgo(2, 14),
        },
        update: {},
      })
    )
  );

  await Promise.all(
    seedNotifications.map((notification) =>
      prisma.notification.upsert({
        where: { id: notification.id },
        create: {
          id: notification.id,
          recipientId: usersByKey.get(notification.recipientKey)!.id,
          triggerId: notification.triggerKey
            ? usersByKey.get(notification.triggerKey)!.id
            : null,
          type: notification.type,
          postId: notification.postKey
            ? postsByKey.get(notification.postKey)!.id
            : null,
          commentId: notification.commentKey
            ? commentsByKey.get(notification.commentKey)!.id
            : null,
          isRead: notification.isRead,
          createdAt: notification.createdAt,
        },
        update: {
          recipientId: usersByKey.get(notification.recipientKey)!.id,
          triggerId: notification.triggerKey
            ? usersByKey.get(notification.triggerKey)!.id
            : null,
          type: notification.type,
          postId: notification.postKey
            ? postsByKey.get(notification.postKey)!.id
            : null,
          commentId: notification.commentKey
            ? commentsByKey.get(notification.commentKey)!.id
            : null,
          isRead: notification.isRead,
          createdAt: notification.createdAt,
        },
      })
    )
  );

  const createdReports = await Promise.all(
    seedReports.map((report) =>
      prisma.report.upsert({
        where: { id: report.id },
        create: {
          id: report.id,
          reporterId: usersByKey.get(report.reporterKey)!.id,
          postId: report.postKey ? postsByKey.get(report.postKey)!.id : null,
          reason: report.reason,
          details: report.details,
          status: report.status,
          createdAt: report.createdAt,
        },
        update: {
          reporterId: usersByKey.get(report.reporterKey)!.id,
          postId: report.postKey ? postsByKey.get(report.postKey)!.id : null,
          reason: report.reason,
          details: report.details,
          status: report.status,
          createdAt: report.createdAt,
        },
      })
    )
  );

  const reportsByKey = new Map(
    seedReports.map((report, index) => [report.key, createdReports[index]])
  );

  await Promise.all(
    adminLogSeeds.map((log) =>
      prisma.adminLog.upsert({
        where: { id: log.id },
        create: {
          id: log.id,
          adminId: usersByKey.get("alex")!.id,
          action: log.action,
          targetId: log.targetKey
            ? (reportsByKey.get(log.targetKey)?.id ?? usersByKey.get(log.targetKey)?.id ?? null)
            : null,
          details: log.details,
          createdAt: log.createdAt,
        },
        update: {
          adminId: usersByKey.get("alex")!.id,
          action: log.action,
          targetId: log.targetKey
            ? (reportsByKey.get(log.targetKey)?.id ?? usersByKey.get(log.targetKey)?.id ?? null)
            : null,
          details: log.details,
          createdAt: log.createdAt,
        },
      })
    )
  );

  const [totalUsers, totalPosts, totalComments, totalLikes, totalBookmarks, totalFollows, pendingReports] =
    await Promise.all([
      prisma.user.count(),
      prisma.post.count({ where: { isDraft: false } }),
      prisma.comment.count(),
      prisma.like.count(),
      prisma.bookmark.count(),
      prisma.follow.count(),
      prisma.report.count({ where: { status: ReportStatus.PENDING } }),
    ]);

  const topHashtags = await prisma.hashtag.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { posts: { _count: "desc" } },
    take: 5,
  });

  const topUsers = await prisma.user.findMany({
    include: {
      _count: {
        select: {
          recvFollows: true,
          posts: true,
          likes: true,
        },
      },
    },
    orderBy: { recvFollows: { _count: "desc" } },
    take: 5,
  });

  const recentFeedCheck = await prisma.post.findMany({
    where: {
      isDraft: false,
      visibility: Visibility.PUBLIC,
      createdAt: { gte: daysAgo(7, 0) },
    },
    include: {
      author: true,
      media: { orderBy: { order: "asc" } },
      _count: {
        select: {
          likes: true,
          comments: true,
          bookmarks: true,
        },
      },
    },
    orderBy: { likes: { _count: "desc" } },
    take: 5,
  });

  console.log("Seed complete.");
  console.table({
    users: totalUsers,
    posts: totalPosts,
    comments: totalComments,
    likes: totalLikes,
    bookmarks: totalBookmarks,
    follows: totalFollows,
    pendingReports,
    topHashtags: topHashtags.map((h) => `#${h.name}(${h._count.posts})`).join(", "),
    topUsers: topUsers.map((u) => `${u.username}(${u._count.recvFollows})`).join(", "),
    recentFeedPosts: recentFeedCheck.length,
  });

  const emptyProfileUser = await prisma.user.findUnique({
    where: { username: "marcus_williams" },
    include: { _count: { select: { posts: true, sentFollows: true, recvFollows: true } } },
  });

  console.log(
    `Empty-state check: ${emptyProfileUser?.username} has ${emptyProfileUser?._count.posts ?? 0} visible posts and ${emptyProfileUser?._count.recvFollows ?? 0} followers.`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
