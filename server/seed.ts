import { storage } from "./storage";
import { db } from "./db";
import { users, profiles } from "@shared/schema";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  // Create some users first via direct DB insert (simulating auth users)
  // In Replit Auth, users are created on login, but for seeding we need them to exist.
  // We'll create mock users in the `users` table.

  const mockUsers = [
    {
      username: "worker1", // Replit auth uses username/email
      email: "worker1@example.com",
      firstName: "John",
      lastName: "Plumber",
    },
    {
      username: "worker2",
      email: "worker2@example.com",
      firstName: "Jane",
      lastName: "Sparky",
    },
    {
      username: "customer1",
      email: "customer1@example.com",
      firstName: "Alice",
      lastName: "Homeowner",
    }
  ];

  for (const u of mockUsers) {
    // Check if user exists
    let user = await db.query.users.findFirst({
        where: eq(users.email, u.email)
    });

    if (!user) {
        [user] = await db.insert(users).values(u as any).returning();
        console.log(`Created user: ${u.username}`);
    }

    // Create profile
    const existingProfile = await storage.getProfile(user.id);
    if (!existingProfile) {
        if (u.username.startsWith("worker")) {
            await storage.createProfile({
                userId: user.id,
                role: "worker",
                bio: `Experienced ${u.username === "worker1" ? "Plumber" : "Electrician"} with 10 years of experience.`,
                location: "New York, NY",
                skills: u.username === "worker1" ? ["Plumbing", "Pipe Fitting"] : ["Electrical", "Wiring"],
                hourlyRate: u.username === "worker1" ? 8500 : 9500, // cents
                rating: "4.8",
                completedJobs: 12
            });
        } else {
            await storage.createProfile({
                userId: user.id,
                role: "customer",
                bio: "Just a homeowner looking for repairs.",
                location: "New York, NY"
            });
        }
        console.log(`Created profile for: ${u.username}`);
    }
  }

  console.log("Seeding complete!");
}

seed().catch(console.error);
