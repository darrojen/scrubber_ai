// import NextAuth from "next-auth"
// import DiscordProvider from "next-auth/providers/discord"

// const handler = NextAuth({
//   providers: [
//     DiscordProvider({
//       clientId: process.env.DISCORD_CLIENT_ID!,
//       clientSecret: process.env.DISCORD_CLIENT_SECRET!
//     })
//   ]
// })

// export { handler as GET, handler as POST }

// // app/api/auth/[...nextauth]/route.ts
// import NextAuth from "next-auth";
// import Discord from "next-auth/providers/discord";

// export const { handlers, auth, signIn, signOut } = NextAuth({
//   providers: [
//     Discord({
//       clientId: process.env.AUTH_DISCORD_ID!,
//       clientSecret: process.env.AUTH_DISCORD_SECRET!,
//       // Optional – most common scopes for basic user info
//       authorization: {
//         params: {
//           scope: "identify email",
//         },
//       },
//     }),
//   ],

//   // Optional but strongly recommended in production
//   secret: process.env.AUTH_SECRET,

//   // You can add callbacks, pages, etc. later if needed
//   // callbacks: { ... },
//   // pages: { signIn: "/signin" },
// });

// // Export the handlers for GET and POST
// export const { GET, POST } = handlers;



// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth";
import DiscordProvider from "next-auth/providers/discord"; // ← note the Provider suffix

const handler = NextAuth({
  providers: [
    DiscordProvider({
      clientId: process.env.AUTH_DISCORD_ID!,
      clientSecret: process.env.AUTH_DISCORD_SECRET!,
      authorization: {
        params: {
          scope: "identify email", // add more if needed (space separated)
        },
      },
    }),
  ],

  // Strongly recommended – generate with: openssl rand -base64 32
  secret: process.env.AUTH_SECRET,

  // Optional: add debug, callbacks, pages, etc. later
  // debug: process.env.NODE_ENV === "development",
  // callbacks: { ... },
  // pages: { signIn: "/signin" },
});

export { handler as GET, handler as POST };