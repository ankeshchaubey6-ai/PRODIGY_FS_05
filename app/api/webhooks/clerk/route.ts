import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { Webhook } from "svix";
import { prisma } from "@/lib/prisma";
import { generateUsername } from "@/lib/utils";

type ClerkEmailAddress = {
  id: string;
  email_address: string;
};

type ClerkWebhookUserData = {
  id: string;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  image_url: string | null;
  email_addresses: ClerkEmailAddress[];
  primary_email_address_id: string | null;
};

type ClerkWebhookEvent = {
  type: string;
  data: ClerkWebhookUserData;
};

export async function POST(req: Request) {
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("CLERK_WEBHOOK_SECRET is not set");
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 500 }
    );
  }

  // Get Svix headers for verification
  const headerPayload = headers();
  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json(
      { error: "Missing svix headers" },
      { status: 400 }
    );
  }

  // Verify webhook signature
  const payload = await req.text();
  const wh = new Webhook(webhookSecret);

  let event: ClerkWebhookEvent;

  try {
    event = wh.verify(payload, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as ClerkWebhookEvent;
  } catch (err) {
    console.error("Webhook verification failed:", err);
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  const { type, data } = event;

  try {
    switch (type) {
      case "user.created": {
        await handleUserCreated(data);
        break;
      }
      case "user.updated": {
        await handleUserUpdated(data);
        break;
      }
      case "user.deleted": {
        await handleUserDeleted(data.id);
        break;
      }
      default:
        console.log(`Unhandled webhook event: ${type}`);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`Error handling webhook event ${type}:`, error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

// ─── Handlers ──────────────────────────────────────────────────────────────────

async function handleUserCreated(data: ClerkWebhookUserData) {
  const email =
    data.email_addresses.find((e) => e.id === data.primary_email_address_id)
      ?.email_address ?? "";

  const name =
    [data.first_name, data.last_name].filter(Boolean).join(" ") || "User";

  const baseUsername =
    data.username ||
    email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "").slice(0, 20) ||
    "user";

  // Ensure username uniqueness
  let username = baseUsername;
  let attempt = 0;
  while (true) {
    const existing = await prisma.user.findUnique({ where: { username } });
    if (!existing) break;
    attempt++;
    username = `${baseUsername}${attempt}`;
  }

  // Fallback to generated username if still colliding
  if (!username) {
    username = generateUsername(name);
  }

  await prisma.user.create({
    data: {
      clerkId: data.id,
      username,
      email,
      name,
      avatarUrl: data.image_url || null,
    },
  });

  console.log(`✅ Created user: ${username} (${email})`);
}

async function handleUserUpdated(data: ClerkWebhookUserData) {
  const email =
    data.email_addresses.find((e) => e.id === data.primary_email_address_id)
      ?.email_address ?? "";

  const name =
    [data.first_name, data.last_name].filter(Boolean).join(" ") || "User";

  await prisma.user.update({
    where: { clerkId: data.id },
    data: {
      name,
      email,
      avatarUrl: data.image_url || null,
    },
  });

  console.log(`✅ Updated user: ${data.id}`);
}

async function handleUserDeleted(clerkId: string) {
  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) return;

  // Cascade delete handled by Prisma schema relations (onDelete: Cascade)
  await prisma.user.delete({ where: { clerkId } });

  console.log(`✅ Deleted user: ${clerkId}`);
}