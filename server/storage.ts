import { db } from "./db";
import { 
  profiles, serviceRequests, reviews, users,
  type Profile, type InsertProfile, 
  type ServiceRequest, type InsertServiceRequest, type UpdateServiceRequest,
  type Review, type InsertReview,
  type User
} from "@shared/schema";
import { eq, like, or, and, desc } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth";

export interface IStorage {
  // Profiles
  getProfile(userId: string): Promise<Profile | undefined>;
  getProfileByAuthId(authId: string): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile>;
  searchWorkers(query?: string, location?: string): Promise<Profile[]>;
  
  // Service Requests
  getServiceRequest(id: number): Promise<ServiceRequest | undefined>;
  listServiceRequests(filters: { customerId?: string, workerId?: string, status?: string }): Promise<ServiceRequest[]>;
  createServiceRequest(request: InsertServiceRequest): Promise<ServiceRequest>;
  updateServiceRequest(id: number, updates: UpdateServiceRequest): Promise<ServiceRequest>;
  
  // Reviews
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByWorker(workerId: string): Promise<Review[]>;
}

export class DatabaseStorage implements IStorage {
  // Profiles
  async getProfile(userId: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return profile;
  }

  async getProfileByAuthId(authId: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, authId));
    return profile;
  }

  async createProfile(profile: InsertProfile): Promise<Profile> {
    const [newProfile] = await db.insert(profiles).values(profile).returning();
    return newProfile;
  }

  async updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile> {
    const [updated] = await db.update(profiles)
      .set(updates)
      .where(eq(profiles.userId, userId))
      .returning();
    return updated;
  }

  async searchWorkers(query?: string, location?: string): Promise<Profile[]> {
    let conditions = [eq(profiles.role, "worker")];
    
    if (query) {
      conditions.push(or(
        like(profiles.bio, `%${query}%`),
        // like(profiles.skills, `%${query}%`) // Array searching is tricky with simple 'like', simplified for now
      ));
    }
    
    if (location) {
      conditions.push(like(profiles.location, `%${location}%`));
    }

    return await db.select().from(profiles).where(and(...conditions));
  }

  // Service Requests
  async getServiceRequest(id: number): Promise<ServiceRequest | undefined> {
    const [req] = await db.select().from(serviceRequests).where(eq(serviceRequests.id, id));
    return req;
  }

  async listServiceRequests(filters: { customerId?: string, workerId?: string, status?: string }): Promise<ServiceRequest[]> {
    const conditions = [];
    if (filters.customerId) conditions.push(eq(serviceRequests.customerId, filters.customerId));
    if (filters.workerId) conditions.push(eq(serviceRequests.workerId, filters.workerId));
    if (filters.status) conditions.push(eq(serviceRequests.status, filters.status as any));
    
    return await db.select().from(serviceRequests)
      .where(and(...conditions))
      .orderBy(desc(serviceRequests.createdAt));
  }

  async createServiceRequest(request: InsertServiceRequest): Promise<ServiceRequest> {
    const [req] = await db.insert(serviceRequests).values(request).returning();
    return req;
  }

  async updateServiceRequest(id: number, updates: UpdateServiceRequest): Promise<ServiceRequest> {
    const [req] = await db.update(serviceRequests)
      .set(updates)
      .where(eq(serviceRequests.id, id))
      .returning();
    return req;
  }

  // Reviews
  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    
    // Update worker stats
    const workerReviews = await this.getReviewsByWorker(review.workerId);
    const totalRating = workerReviews.reduce((sum, r) => sum + r.rating, 0) + review.rating;
    const count = workerReviews.length + 1;
    const newAverage = (totalRating / count).toFixed(2);
    
    await db.update(profiles)
      .set({ rating: newAverage, completedJobs: sql`completed_jobs + 1` } as any) // Type casting for ease
      .where(eq(profiles.userId, review.workerId));

    return newReview;
  }

  async getReviewsByWorker(workerId: string): Promise<Review[]> {
    return await db.select().from(reviews).where(eq(reviews.workerId, workerId));
  }
}

export const storage = new DatabaseStorage();
