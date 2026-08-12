import dns from "node:dns";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config({ path: [".env.local", ".env"] });

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
    console.error("Usage: npm run promote-admin -- user@example.com");
    process.exit(1);
}

try {
    await mongoose.connect(process.env.MONGO_URL);
    const user = await User.findOneAndUpdate({ email }, { role: "admin" }, { new: true });
    if (!user) throw new Error(`No account found for ${email}. Sign up first.`);
    console.log(`${email} is now an administrator.`);
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
