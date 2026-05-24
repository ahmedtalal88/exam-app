// NextAuth route handler — handles GET and POST for all auth endpoints
import { authOptions } from "@/auth";
import NextAuth from "next-auth";

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };