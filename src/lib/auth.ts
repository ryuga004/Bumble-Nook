import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";

const adminUrl = process.env.BETTER_AUTH_URL;

export const auth = betterAuth({
  baseURL: adminUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: adminUrl ? [adminUrl] : [],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
    revokeSessionsOnPasswordReset: true,
  },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "user", input: false },
      disabled: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: { "/sign-in/email": { window: 60, max: 5 } },
  },
  advanced: {
    useSecureCookies: adminUrl?.startsWith("https://") ?? false,
    crossSubDomainCookies: { enabled: false },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const row = await db.query.user.findFirst({ where: eq(schema.user.id, session.userId) });
          if (!row || row.role !== "admin" || row.disabled) return false;
          return { data: session };
        },
      },
    },
  },
  plugins: [nextCookies()],
});
