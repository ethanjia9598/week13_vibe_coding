import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

type SeedUser = {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  password: string;
  createdAt: Date;
};

type SeedPost = {
  id: string;
  authorId: string;
  content: string;
  imagePath?: string | null;
  createdAt: Date;
  replyToPostId?: string;
};

type SeedLike = {
  userId: string;
  postId: string;
  createdAt: Date;
};

function daysAgo(n: number) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}

function hoursAgo(n: number) {
  return new Date(Date.now() - n * 60 * 60 * 1000);
}

function minutesAgo(n: number) {
  return new Date(Date.now() - n * 60 * 1000);
}

async function main() {
  const demoPassword = "qazwsx123";

  const users: SeedUser[] = [
    {
      id: "seed_user_example",
      username: "example@outlook.com",
      displayName: "Example",
      bio: "Demo account for CS846 microblog app.",
      password: demoPassword,
      createdAt: daysAgo(28),
    },
    {
      id: "seed_user_ethan",
      username: "ethan_jia",
      displayName: "Ethan Jia",
      bio: "Building small systems, one guideline at a time.",
      password: demoPassword,
      createdAt: daysAgo(54),
    },
    {
      id: "seed_user_alina",
      username: "alina_l",
      displayName: "Alina",
      bio: "I like clean APIs and sharp acceptance criteria.",
      password: demoPassword,
      createdAt: daysAgo(41),
    },
    {
      id: "seed_user_liliana",
      username: "liliana_h",
      displayName: "Liliana",
      bio: "Testing and QA enjoyer. Parametrize everything.",
      password: demoPassword,
      createdAt: daysAgo(36),
    },
    {
      id: "seed_user_sofiia",
      username: "sofiia_t",
      displayName: "Sofiia",
      bio: "Logs should be helpful and privacy-safe.",
      password: demoPassword,
      createdAt: daysAgo(33),
    },
    {
      id: "seed_user_taha",
      username: "taha_c",
      displayName: "Taha",
      bio: "Cursor pagination > offset pagination.",
      password: demoPassword,
      createdAt: daysAgo(20),
    },
    {
      id: "seed_user_maria",
      username: "maria",
      displayName: "Maria",
      bio: "Trying to keep the feed fast as it grows.",
      password: demoPassword,
      createdAt: daysAgo(18),
    },
    {
      id: "seed_user_kenji",
      username: "kenji",
      displayName: "Kenji",
      bio: "Here for the debugging war stories.",
      password: demoPassword,
      createdAt: daysAgo(12),
    },
    {
      id: "seed_user_noah",
      username: "noah",
      displayName: "Noah",
      bio: "Shipping beats polishing (most days).",
      password: demoPassword,
      createdAt: daysAgo(9),
    },
    {
      id: "seed_user_devon",
      username: "devon",
      displayName: "Devon",
      bio: "Small UX touches, big impact.",
      password: demoPassword,
      createdAt: daysAgo(7),
    },
  ];

  // Create/update users first.
  for (const u of users) {
    const passwordHash = await bcrypt.hash(u.password, 12);

    await db.user.upsert({
      where: { username: u.username },
      update: {
        displayName: u.displayName,
        bio: u.bio,
        passwordHash,
      },
      create: {
        id: u.id,
        username: u.username,
        displayName: u.displayName,
        bio: u.bio,
        passwordHash,
        createdAt: u.createdAt,
      },
      select: { id: true },
    });
  }

  // Resolve user IDs by username (in case an existing DB already has them).
  const userByUsername = new Map<string, string>();
  const dbUsers = await db.user.findMany({
    where: { username: { in: users.map((u) => u.username) } },
    select: { id: true, username: true },
  });
  for (const u of dbUsers) userByUsername.set(u.username, u.id);

  const U = (username: string) => {
    const id = userByUsername.get(username);
    if (!id) throw new Error(`Missing seeded user: ${username}`);
    return id;
  };

  const posts: SeedPost[] = [
    {
      id: "seed_post_001",
      authorId: U("kenji"),
      createdAt: hoursAgo(44),
      content: "ok wait… i actually got a decent pic today?? 😳📸",
      imagePath: "/seed-images/photo-camera.png",
    },
    {
      id: "seed_post_002",
      authorId: U("alina_l"),
      createdAt: hoursAgo(42),
      content: "this sunrise was lowkey healing 🌿🌅✨",
      imagePath: "/seed-images/sunrise-leaf.png",
    },
    {
      id: "seed_post_003",
      authorId: U("noah"),
      createdAt: hoursAgo(40),
      content: "found this bridge and it feels like a quest start lol 🌲🪵",
      imagePath: "/seed-images/forest-bridge.png",
    },
    {
      id: "seed_post_004",
      authorId: U("ethan_jia"),
      createdAt: hoursAgo(34),
      content: "me trying to make it through this week like… 😅🕳️➡️🕳️",
      imagePath: "/seed-images/cliff-jump.png",
    },
    {
      id: "seed_post_005",
      authorId: U("taha_c"),
      createdAt: hoursAgo(30),
      content: "taking pics while holding a phone is so meta 🤳📱",
      imagePath: "/seed-images/road-phone.png",
    },
    {
      id: "seed_post_006",
      authorId: U("maria"),
      createdAt: hoursAgo(22),
      content: "grindset but make it cozy ☕️💻✨",
      imagePath: "/seed-images/laptop-desk.png",
    },
    {
      id: "seed_post_007",
      authorId: U("devon"),
      createdAt: hoursAgo(16),
      content: "ocean at sunrise is literally a reset button 🌊🌞",
      imagePath: "/seed-images/ocean-sunrise.png",
    },
    {
      id: "seed_post_008",
      authorId: U("sofiia_t"),
      createdAt: hoursAgo(11),
      content: "pls stop logging secrets bestie 😭🔒 (IDs + outcomes only 🙏)",
    },
    {
      id: "seed_post_009",
      authorId: U("liliana_h"),
      createdAt: hoursAgo(9),
      content: "tests passed on the first run… suspicious 😂✅",
    },
    {
      id: "seed_post_010",
      authorId: U("example@outlook.com"),
      createdAt: hoursAgo(6),
      content: "hi i’m the demo account lol 👋 if u see this, the seed worked 😅",
    },
  ];

  const replies: SeedPost[] = [
    {
      id: "seed_reply_001",
      authorId: U("devon"),
      replyToPostId: "seed_post_001",
      createdAt: minutesAgo(60 * 6),
      content: "wait this is actually so aesthetic 😭🔥",
    },
    {
      id: "seed_reply_002",
      authorId: U("example@outlook.com"),
      replyToPostId: "seed_post_001",
      createdAt: minutesAgo(60 * 5 + 45),
      content: "ok photographer era?? 📷✨",
    },
    {
      id: "seed_reply_003",
      authorId: U("noah"),
      replyToPostId: "seed_post_002",
      createdAt: minutesAgo(60 * 5 + 10),
      content: "touching grass in 4K 😂",
    },
    {
      id: "seed_reply_004",
      authorId: U("sofiia_t"),
      replyToPostId: "seed_post_003",
      createdAt: minutesAgo(60 * 4 + 25),
      content: "this looks like a fantasy game map fr 😭🌲",
    },
    {
      id: "seed_reply_005",
      authorId: U("liliana_h"),
      replyToPostId: "seed_post_004",
      createdAt: minutesAgo(60 * 3 + 50),
      content: "mood 😭 pls don’t fall tho",
    },
    {
      id: "seed_reply_006",
      authorId: U("ethan_jia"),
      replyToPostId: "seed_post_005",
      createdAt: minutesAgo(60 * 2 + 35),
      content: "the perspective is kinda sick tho 👀",
    },
    {
      id: "seed_reply_007",
      authorId: U("taha_c"),
      replyToPostId: "seed_post_006",
      createdAt: minutesAgo(60 + 40),
      content: "that desk setup is clean ngl 😮‍💨💻",
    },
    {
      id: "seed_reply_008",
      authorId: U("alina_l"),
      replyToPostId: "seed_post_007",
      createdAt: minutesAgo(55),
      content: "ok now i wanna go to the beach 😩🌊",
    },
  ];

  // Upsert posts + replies (replies are also posts).
  for (const p of [...posts, ...replies]) {
    await db.post.upsert({
      where: { id: p.id },
      update: {
        authorId: p.authorId,
        content: p.content,
        imagePath: p.imagePath ?? null,
        createdAt: p.createdAt,
        replyToPostId: p.replyToPostId ?? null,
      },
      create: {
        id: p.id,
        authorId: p.authorId,
        content: p.content,
        imagePath: p.imagePath ?? null,
        createdAt: p.createdAt,
        replyToPostId: p.replyToPostId ?? null,
      },
      select: { id: true },
    });
  }

  const seededUserIds = users.map((u) => U(u.username));
  const seededPostIds = [...posts, ...replies].map((p) => p.id);

  // Keep seed re-runs stable: remove likes created by seeded users on seeded posts.
  await db.like.deleteMany({
    where: {
      userId: { in: seededUserIds },
      postId: { in: seededPostIds },
    },
  });

  const likes: SeedLike[] = [
    { userId: U("devon"), postId: "seed_post_001", createdAt: minutesAgo(280) },
    { userId: U("alina_l"), postId: "seed_post_001", createdAt: minutesAgo(275) },
    { userId: U("example@outlook.com"), postId: "seed_post_002", createdAt: minutesAgo(260) },
    { userId: U("noah"), postId: "seed_post_002", createdAt: minutesAgo(255) },
    { userId: U("sofiia_t"), postId: "seed_post_003", createdAt: minutesAgo(240) },
    { userId: U("kenji"), postId: "seed_post_003", createdAt: minutesAgo(235) },
    { userId: U("taha_c"), postId: "seed_post_004", createdAt: minutesAgo(220) },
    { userId: U("maria"), postId: "seed_post_005", createdAt: minutesAgo(210) },
    { userId: U("ethan_jia"), postId: "seed_post_006", createdAt: minutesAgo(180) },
    { userId: U("noah"), postId: "seed_post_006", createdAt: minutesAgo(175) },
    { userId: U("alina_l"), postId: "seed_post_007", createdAt: minutesAgo(140) },
    { userId: U("example@outlook.com"), postId: "seed_post_007", createdAt: minutesAgo(135) },

    // Likes on replies
    { userId: U("kenji"), postId: "seed_reply_001", createdAt: minutesAgo(90) },
    { userId: U("devon"), postId: "seed_reply_004", createdAt: minutesAgo(85) },
  ];

  for (const l of likes) {
    await db.like.upsert({
      where: { userId_postId: { userId: l.userId, postId: l.postId } },
      update: {},
      create: { userId: l.userId, postId: l.postId, createdAt: l.createdAt },
      select: { postId: true },
    });
  }

  const userCount = await db.user.count();
  const postCount = await db.post.count();
  const likeCount = await db.like.count();

  console.log(
    JSON.stringify(
      {
        ok: true,
        seeded: {
          users: users.length,
          posts: posts.length,
          replies: replies.length,
          likes: likes.length,
        },
        totals: { userCount, postCount, likeCount },
        demoLogin: {
          username: "example@outlook.com",
          password: demoPassword,
          note: "All seeded accounts use the same demo password.",
        },
      },
      null,
      2,
    ),
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
