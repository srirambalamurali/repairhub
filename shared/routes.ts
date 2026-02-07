import { z } from "zod";
import { insertProfileSchema, insertServiceRequestSchema, insertReviewSchema, profiles, serviceRequests, reviews } from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  // === PROFILES ===
  profiles: {
    me: {
      method: "GET" as const,
      path: "/api/profiles/me" as const,
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    update: {
      method: "PUT" as const,
      path: "/api/profiles/me" as const,
      input: insertProfileSchema.partial(),
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    listWorkers: {
      method: "GET" as const,
      path: "/api/workers" as const,
      input: z.object({
        search: z.string().optional(), // Search by skills or bio
        location: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof profiles.$inferSelect>()),
      }
    },
    getWorker: {
      method: "GET" as const,
      path: "/api/workers/:id" as const, // id is userId
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    }
  },

  // === SERVICE REQUESTS ===
  serviceRequests: {
    list: {
      method: "GET" as const,
      path: "/api/service-requests" as const,
      input: z.object({
        role: z.enum(["customer", "worker"]).optional(), // Filter by my role
        status: z.enum(["pending", "accepted", "in_progress", "completed", "cancelled"]).optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof serviceRequests.$inferSelect>()),
      }
    },
    create: {
      method: "POST" as const,
      path: "/api/service-requests" as const,
      input: insertServiceRequestSchema,
      responses: {
        201: z.custom<typeof serviceRequests.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    get: {
      method: "GET" as const,
      path: "/api/service-requests/:id" as const,
      responses: {
        200: z.custom<typeof serviceRequests.$inferSelect>(),
        404: errorSchemas.notFound,
      }
    },
    update: {
      method: "PUT" as const,
      path: "/api/service-requests/:id" as const,
      input: insertServiceRequestSchema.partial().extend({
        status: z.enum(["pending", "accepted", "in_progress", "completed", "cancelled"]).optional(),
      }),
      responses: {
        200: z.custom<typeof serviceRequests.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      }
    },
    recommendWorkers: {
        method: "POST" as const,
        path: "/api/service-requests/recommendations" as const,
        input: z.object({
            description: z.string(),
            location: z.string(),
            serviceType: z.string(),
        }),
        responses: {
            200: z.array(z.custom<typeof profiles.$inferSelect>()),
        }
    }
  },

  // === REVIEWS ===
  reviews: {
    listByWorker: {
      method: "GET" as const,
      path: "/api/workers/:workerId/reviews" as const,
      responses: {
        200: z.array(z.custom<typeof reviews.$inferSelect>()),
      }
    },
    create: {
      method: "POST" as const,
      path: "/api/reviews" as const,
      input: insertReviewSchema,
      responses: {
        201: z.custom<typeof reviews.$inferSelect>(),
        400: errorSchemas.validation,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
