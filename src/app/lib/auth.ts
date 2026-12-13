import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI as string);
export const db = client.db("wed_paln");

export const auth = betterAuth({
  baseURL: process.env.NEXT_PUBLIC_CLIENT_BASE_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
        google: { 
            clientId: process.env.GOOGLE_CLIENT_ID as string, 
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string, 
        }, 
    },
   user: {
    // Allow users to change their sign-in email from the profile settings page.
    // Email verification is not configured in this project, so unverified
    // accounts can update their email immediately.
    changeEmail: {
      enabled: true,
      updateEmailWithoutVerification: true,
    },
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "customer",
        input: true,
      },
      isBlocked: {
        type: "boolean",
        defaultValue: false,
        },
        subscriptionPlan: {
          type: "string",
          defaultValue: "free",
        },
         location: {
      type: "string",
      required: false,
      input: true,
      defaultValue: "",
    },
    phone: {
      type: "string",
      required: false,
      input: true,
      defaultValue: "",
    },
    bio: {
      type: "string",
      required: false,
      input: true,
      defaultValue: "",
    },
    },
  },
});