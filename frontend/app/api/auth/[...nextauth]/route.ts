import NextAuth from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });
          const data = await res.json();
          if (res.ok && data.user) {
            return {
              id: data.user._id,
              name: data.user.name,
              email: data.user.email,
              role: data.user.role,
              backendToken: data.token,
            } as any;
          }
          return null;
        } catch (err) {
          return null;
        }
      },
    }),
  ],
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async jwt({ token, account, profile, user }) {
      if (user) {
        if (account?.provider === 'credentials') {
          token.backendToken = (user as any).backendToken
          token.userId = (user as any).id
          token.role = (user as any).role
        }
      }
      // On initial sign-in, fetch/create user from our backend
      if (account?.provider === 'google') {
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/google-signin`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              googleId: profile?.sub,
              email: token.email,
              name: token.name,
              avatar: token.picture,
            }),
          })
          const data = await res.json()
          if (data.token) {
            token.backendToken = data.token
            token.userId = data.user._id
            token.role = data.user.role
          }
        } catch (err) {
          console.error('Backend sync error:', err)
        }
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session as any).backendToken = token.backendToken
        ;(session.user as any).id = token.userId
        ;(session.user as any).role = token.role
      }
      return session
    },
  },
})

export { handler as GET, handler as POST }
