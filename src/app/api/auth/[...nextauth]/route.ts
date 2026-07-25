import CredentialsProvider from "next-auth/providers/credentials";
import NextAuth, { NextAuthOptions } from "next-auth";
import User_Shop from "@/models/User";
import connectDB from "@/utils/connectDB";
import { comparePassword } from "@/utils/authPassword";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        if (!credentials) {
          throw new Error("لطفا اطلاعات معتبر وارد کنید");
        }

        const { email, password } = credentials;

        try {
          await connectDB();
        } catch (error) {
          throw new Error("مشکلی در سمت سرور رخ داد");
        }

        if (!email || !password) {
          throw new Error("لطفا اطلاعات معتبر وارد کنید");
        }

        const user = await User_Shop.findOne({ email });

        if (!user) throw new Error("کاربری با این ایمیل یافت نشد");

        const isValidPassword = await comparePassword(password, user.password);

        if (!isValidPassword) throw new Error("رمز عبور یا ایمیل اشتباه است");

        return { email: user.email, role: user.role, id: user._id };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id.toString();
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.role = token.role;
        session.user.id = token.id;
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
