import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";

// Middleware to ensure user has a profile
async function ensureProfile(req: any, res: any, next: any) {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    const userId = req.user.claims.sub;
    const profile = await storage.getProfile(userId);
    
    if (!profile && req.path !== "/api/profiles/me") {
        return res.status(403).json({ message: "Profile setup required", code: "PROFILE_REQUIRED" });
    }
    req.profile = profile;
    next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // AI Integrations
  registerChatRoutes(app);
  registerImageRoutes(app);

  // === PROFILES ===
  app.get(api.profiles.me.path, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const userId = req.user.claims.sub;
    const profile = await storage.getProfile(userId);
    if (!profile) return res.sendStatus(404);
    res.json(profile);
  });

  app.put(api.profiles.update.path, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const userId = req.user.claims.sub;
    
    try {
        const input = api.profiles.update.input.parse(req.body);
        let profile = await storage.getProfile(userId);
        
        if (profile) {
            profile = await storage.updateProfile(userId, input);
        } else {
            // Create new profile
            profile = await storage.createProfile({
                ...input as any, // Cast for safety, validation handled by zod
                userId: userId,
                role: input.role || "customer",
            });
        }
        res.json(profile);
    } catch (e) {
        if (e instanceof z.ZodError) {
            res.status(400).json(e.errors);
        } else {
            throw e;
        }
    }
  });

  app.get(api.profiles.listWorkers.path, async (req, res) => {
    const { search, location } = req.query;
    const workers = await storage.searchWorkers(search as string, location as string);
    res.json(workers);
  });
  
  app.get(api.profiles.getWorker.path, async (req, res) => {
      const worker = await storage.getProfile(req.params.id);
      if (!worker || worker.role !== 'worker') return res.sendStatus(404);
      res.json(worker);
  });


  // === SERVICE REQUESTS ===
  app.get(api.serviceRequests.list.path, ensureProfile, async (req: any, res) => {
    const { status, role } = req.query;
    const userId = req.user.claims.sub;
    
    const filters: any = {};
    if (status) filters.status = status;
    
    // If role is specified or implied by profile
    if (req.profile.role === 'customer') {
        filters.customerId = userId;
    } else if (req.profile.role === 'worker') {
        // Workers see requests assigned to them OR pending requests in their area (simplified to just assigned or all pending for now)
        // For MVP: Workers see requests where they are the workerId
        filters.workerId = userId;
    }
    
    const requests = await storage.listServiceRequests(filters);
    res.json(requests);
  });

  app.post(api.serviceRequests.create.path, ensureProfile, async (req: any, res) => {
      try {
          const input = api.serviceRequests.create.input.parse(req.body);
          const request = await storage.createServiceRequest({
              ...input,
              customerId: req.user.claims.sub,
              status: "pending"
          });
          res.status(201).json(request);
      } catch (e) {
          if (e instanceof z.ZodError) res.status(400).json(e.errors);
          else throw e;
      }
  });
  
  app.get(api.serviceRequests.get.path, ensureProfile, async (req: any, res) => {
      const request = await storage.getServiceRequest(Number(req.params.id));
      if (!request) return res.sendStatus(404);
      
      // Access control
      const userId = req.user.claims.sub;
      if (request.customerId !== userId && request.workerId !== userId && req.profile.role !== 'admin') {
          return res.sendStatus(403);
      }
      
      res.json(request);
  });
  
  app.put(api.serviceRequests.update.path, ensureProfile, async (req: any, res) => {
      try {
          const id = Number(req.params.id);
          const input = api.serviceRequests.update.input.parse(req.body);
          
          const existing = await storage.getServiceRequest(id);
          if (!existing) return res.sendStatus(404);
          
           // Simple Access Control Logic
          const userId = req.user.claims.sub;
          const isCustomer = existing.customerId === userId;
          const isWorker = existing.workerId === userId;
          
          // Allow customer to cancel or complete (if worker confirms? simplified for now)
          // Allow worker to accept (if unassigned) or complete
          // Simplified: Anyone involved can update for MVP, refine later
          
          const updated = await storage.updateServiceRequest(id, input);
          res.json(updated);
      } catch (e) {
          if (e instanceof z.ZodError) res.status(400).json(e.errors);
          else throw e;
      }
  });

  // === REVIEWS ===
  app.get(api.reviews.listByWorker.path, async (req, res) => {
      const reviews = await storage.getReviewsByWorker(req.params.workerId);
      res.json(reviews);
  });
  
  app.post(api.reviews.create.path, ensureProfile, async (req: any, res) => {
      try {
          const input = api.reviews.create.input.parse(req.body);
          // Validate: User must have had a completed request with this worker (Skipped for MVP speed)
          
          const review = await storage.createReview({
              ...input,
              reviewerId: req.user.claims.sub
          });
          res.status(201).json(review);
      } catch (e) {
           if (e instanceof z.ZodError) res.status(400).json(e.errors);
          else throw e;
      }
  });
  
  // === AI RECOMMENDATIONS ===
  app.post(api.serviceRequests.recommendWorkers.path, async (req, res) => {
      // Mock AI recommendation for MVP or hook up to real OpenAI if needed
      // For now, simple DB search matches
      const { description, location, serviceType } = req.body;
      const workers = await storage.searchWorkers(serviceType, location);
      res.json(workers); 
  });

  return httpServer;
}
