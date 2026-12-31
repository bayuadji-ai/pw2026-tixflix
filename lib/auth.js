import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "./prisma";
import { APIError, createAuthMiddleware } from "better-auth/api";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true },
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "user", input: false },
    },
  },
  plugins: [nextCookies()],
  hooks: {
  before: createAuthMiddleware(async (ctx) => {
    const daftar = ctx.path === "/sign-up/email";
    const ubah = ctx.path === "/update-user" && ctx.body?.name !== undefined;
    if (!daftar && !ubah) return;
    const nama = String(ctx.body?.name ?? "").trim();
    if (nama.length < 3 || nama.length > 50) {
      throw new APIError("BAD_REQUEST", { message: "Nama harus 3–50 karakter" });
    }
  }),
},
});
