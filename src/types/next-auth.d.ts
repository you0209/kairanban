import type { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session extends DefaultSession {
    lineUserId: string
    displayName?: string
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    lineUserId?: string
    displayName?: string
  }
}
