import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertServiceRequest, type UpdateServiceRequest } from "@shared/schema";
import { z } from "zod";

export function useServiceRequests(filters?: { role?: "customer" | "worker"; status?: string }) {
  return useQuery({
    queryKey: [api.serviceRequests.list.path, filters],
    queryFn: async () => {
      let url = api.serviceRequests.list.path;
      if (filters) {
        const params = new URLSearchParams();
        if (filters.role) params.append("role", filters.role);
        if (filters.status) params.append("status", filters.status);
        url += `?${params.toString()}`;
      }
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch service requests");
      return api.serviceRequests.list.responses[200].parse(await res.json());
    },
  });
}

export function useServiceRequest(id: number) {
  return useQuery({
    queryKey: [api.serviceRequests.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.serviceRequests.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch service request");
      return api.serviceRequests.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateServiceRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertServiceRequest) => {
      // Need to coerce dates and numbers properly
      const payload = {
        ...data,
        price: Number(data.price),
        scheduledDate: new Date(data.scheduledDate).toISOString(),
      };
      
      const res = await fetch(api.serviceRequests.create.path, {
        method: api.serviceRequests.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.serviceRequests.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create request");
      }
      return api.serviceRequests.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.serviceRequests.list.path] });
    },
  });
}

export function useUpdateServiceRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & UpdateServiceRequest) => {
      const url = buildUrl(api.serviceRequests.update.path, { id });
      const res = await fetch(url, {
        method: api.serviceRequests.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        throw new Error("Failed to update request");
      }
      return api.serviceRequests.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.serviceRequests.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.serviceRequests.get.path, variables.id] });
    },
  });
}

export function useRecommendWorkers() {
  return useMutation({
    mutationFn: async (data: { description: string; location: string; serviceType: string }) => {
      const res = await fetch(api.serviceRequests.recommendWorkers.path, {
        method: api.serviceRequests.recommendWorkers.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to fetch recommendations");
      return api.serviceRequests.recommendWorkers.responses[200].parse(await res.json());
    }
  });
}
