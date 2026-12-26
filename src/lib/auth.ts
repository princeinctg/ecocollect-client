import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

// --- Environment hardening (2026-12-27 auth audit) ---------------------------
// Live evidence: /api/auth/ok and get-session returned 200 while every
// database-touching Better Auth endpoint (sign-in/social google,
// sign-in/email, jwks) returned a fast empty 500, and an unconfigured
// provider (github) correctly returned 404 PROVIDER_NOT_FOUND. That proved
// Google IS configured and the crash is the Better Auth MongoDB connection
// in this (client) deployment — not the OAuth client, callback URI, or UI.
// The old code silently fell back to mongodb://127.0.0.1 and a public
// dev secret when env vars were missing, hiding the real cause and, for
// the secret, making sessions forgeable. Fail closed with the missing
// key names in the log instead. Build phase is exempt so a missing env
// var can never block an unrelated deploy; runtime requests fail clearly.
const isProd = process.env.NODE_ENV === "production";
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
const normUrl = (u?: string) => (u ? u.trim().replace(/\/+$/, "") : undefined);

const mongoUri = process.env.MONGODB_URI;
const authSecret = process.env.BETTER_AUTH_SECRET;
if (isProd && !isBuildPhase) {
  const missing = [
    ...(!mongoUri ? ["MONGODB_URI"] : []),
    ...(!authSecret || authSecret.length < 32 ? ["BETTER_AUTH_SECRET (min 32 chars)"] : []),
  ];
  if (missing.length) {
    throw new Error(
      `EcoCollect auth misconfigured: missing/invalid env in the ecocollect-client deployment: ${missing.join(", ")}`
    );
  }
}

// Lazy client: constructing MongoClient does not connect, so `next build`
// succeeds without a live database. Connection happens on first auth request.
declare global { var _ecoMongo: MongoClient | undefined; }
if (!global._ecoMongo) {
  global._ecoMongo = new MongoClient(mongoUri || "mongodb://127.0.0.1:27017/ecocollect", {
    // Fail in seconds with a clear log line instead of hanging ~30s
    // (driver default) on a wrong/unreachable URI.
    serverSelectionTimeoutMS: 8000,
    maxPoolSize: 10,
  });
}
const db = global._ecoMongo.db(process.env.MONGODB_DB_NAME || undefined);

const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;
if (!!googleId !== !!googleSecret) {
  console.error(
    `EcoCollect auth: Google sign-in disabled — ${!googleId ? "GOOGLE_CLIENT_ID" : "GOOGLE_CLIENT_SECRET"} is missing in this deployment`
  );
}

// BETTER_AUTH_URL wins; on Vercel the production domain is provided
// automatically, so a missing/duplicated env var cannot silently point
// OAuth callbacks and JWT issuer at localhost or the API backup project.
const baseURL =
  normUrl(process.env.BETTER_AUTH_URL) ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
const trustedOrigins = Array.from(
  new Set(
    [
      baseURL,
      normUrl(process.env.NEXT_PUBLIC_BETTER_AUTH_URL),
      ...(isProd ? [] : ["http://localhost:3000"]),
    ].filter(Boolean) as string[]
  )
);

export const auth = betterAuth({
  database: mongodbAdapter(db),
  secret: authSecret || "dev-only-change-me-secret-32chars!!",
  baseURL,
  trustedOrigins,
  emailAndPassword: { enabled: true, minPasswordLength: 6 },
  ...(googleId && googleSecret
    ? { socialProviders: { google: { clientId: googleId, clientSecret: googleSecret } } }
    : {}),
  user: {
    additionalFields: {
      // input:false — public registration can never choose a role.
      role: { type: "string", defaultValue: "customer", input: false },
      phone: { type: "string", defaultValue: "", required: false },
    },
  },
  plugins: [
    jwt({
      jwt: {
        expirationTime: "1h",
        definePayload: ({ user }) => ({ email: user.email, name: user.name, role: (user as any).role ?? "customer", phone: (user as any).phone ?? "" }),
      },
    }),
  ],
});
export type Auth = typeof auth;
