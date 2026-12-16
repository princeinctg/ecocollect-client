import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

// Lazy client: constructing MongoClient does not connect, so `next build`
// succeeds without a live database. Connection happens on first auth request.
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/ecocollect";
declare global { var _ecoMongo: MongoClient | undefined; }
if (!global._ecoMongo) global._ecoMongo = new MongoClient(mongoUri);
const db = global._ecoMongo.db(process.env.MONGODB_DB_NAME || undefined);

const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
  database: mongodbAdapter(db),
  secret: process.env.BETTER_AUTH_SECRET || "dev-only-change-me-secret-32chars!!",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  trustedOrigins: ["http://localhost:3000", ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : [])],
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
