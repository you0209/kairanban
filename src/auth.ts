import NextAuth from "next-auth"
import LineProvider from "next-auth/providers/line"

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    LineProvider({
      clientId: process.env.LINE_CLIENT_ID!,
      clientSecret: process.env.LINE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    jwt({ token, account, profile }) {
      if (account && profile) {
        token.lineUserId = (profile as { sub: string }).sub
        token.displayName = (profile as { name?: string }).name
      }
      return token
    },
    session({ session, token }) {
      session.lineUserId = token.lineUserId as string
      session.displayName = token.displayName as string | undefined
      return session
    },
  },
  pages: {
    signIn: "/login",
  },
})
