import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Import Auth tables (Replit Auth)
export * from "./models/auth";
import { users } from "./models/auth";

// === TABLE DEFINITIONS ===

// Extend users table via a separate profile table or just use metadata? 
// Replit Auth controls 'users' table structure. We should add a 'profiles' table or similar if we need more fields,
// OR we can rely on `users` table from auth model if we can extend it. 
// The auth model provided has: id, email, firstName, lastName, profileImageUrl, createdAt, updatedAt.
// The user wants: "role" (User, Worker, Admin), "bio", "skills", "location", "hourlyRate".
// We can't easily modify the `users` table from the blueprint without risking issues if the blueprint updates.
// Better to create a `profiles` table linked 1:1 to `users`.

export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(), // Foreign key to auth.users.id
  role: text("role", { enum: ["customer", "worker", "admin"] }).default("customer").notNull(),
  bio: text("bio"),
  location: text("location"),
  // Worker specific fields
  skills: text("skills").array(),
  hourlyRate: integer("hourly_rate"), // in cents
  availability: boolean("availability").default(true),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.0"), // 0.00 to 5.00
  completedJobs: integer("completed_jobs").default(0),
});

export const serviceRequests = pgTable("service_requests", {
  id: serial("id").primaryKey(),
  customerId: text("customer_id").notNull(), // FK to auth.users.id
  workerId: text("worker_id"), // FK to auth.users.id (nullable if not assigned)
  title: text("title").notNull(),
  description: text("description").notNull(),
  serviceType: text("service_type").notNull(), // e.g., "plumbing", "electrical"
  location: text("location").notNull(),
  status: text("status", { enum: ["pending", "accepted", "in_progress", "completed", "cancelled"] }).default("pending").notNull(),
  scheduledDate: timestamp("scheduled_date").notNull(),
  price: integer("price"), // Estimated or final price in cents
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  serviceRequestId: integer("service_request_id").notNull(),
  reviewerId: text("reviewer_id").notNull(), // FK to auth.users.id
  workerId: text("worker_id").notNull(), // FK to auth.users.id
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===
export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const serviceRequestsRelations = relations(serviceRequests, ({ one, many }) => ({
  customer: one(users, {
    fields: [serviceRequests.customerId],
    references: [users.id],
    relationName: "customer_requests"
  }),
  worker: one(users, {
    fields: [serviceRequests.workerId],
    references: [users.id],
    relationName: "worker_jobs"
  }),
  reviews: many(reviews),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  serviceRequest: one(serviceRequests, {
    fields: [reviews.serviceRequestId],
    references: [serviceRequests.id],
  }),
  worker: one(users, {
    fields: [reviews.workerId],
    references: [users.id],
  }),
}));

// === ZOD SCHEMAS ===
export const insertProfileSchema = createInsertSchema(profiles).omit({ id: true, rating: true, completedJobs: true });
export const insertServiceRequestSchema = createInsertSchema(serviceRequests).omit({ id: true, createdAt: true, updatedAt: true, status: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });

// === EXPLICIT TYPES ===
export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;

export type ServiceRequest = typeof serviceRequests.$inferSelect;
export type InsertServiceRequest = z.infer<typeof insertServiceRequestSchema>;

export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

// API Types
export type CreateServiceRequest = InsertServiceRequest;
export type UpdateServiceRequest = Partial<InsertServiceRequest> & { status?: "pending" | "accepted" | "in_progress" | "completed" | "cancelled" };
