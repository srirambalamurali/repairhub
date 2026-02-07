import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertProfile } from "@shared/schema";

export function useProfile() {
  return useQuery({
    queryKey: [api.profiles.me.path],
    queryFn: async () => {
      const res = await fetch(api.profiles.me.path, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch profile");
      return api.profiles.me.responses[200].parse(await res.json());
    },
    retry: false,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: Partial<InsertProfile>) => {
      const validated = api.profiles.update.input.parse(data);
      const res = await fetch(api.profiles.update.path, {
        method: api.profiles.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) {
           const error = api.profiles.update.responses[400].parse(await res.json());
           throw new Error(error.message);
        }
        throw new Error("Failed to update profile");
      }
      return api.profiles.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.profiles.me.path] });
    },
  });
}

export function useWorkers(filters?: { search?: string; location?: string }) {
  return useQuery({
    queryKey: [api.profiles.listWorkers.path, filters],
    queryFn: async () => {
      const url = filters 
        ? `${api.profiles.listWorkers.path}?${new URLSearchParams(filters as Record<string, string>)}`
        : api.profiles.listWorkers.path;
      
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch workers");
      return api.profiles.listWorkers.responses[200].parse(await res.json());
    },
  });
}

export function useWorker(id: string) {
  return useQuery({
    queryKey: [api.profiles.getWorker.path, id],
    queryFn: async () => {
      const url = buildUrl(api.profiles.getWorker.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch worker details");
      return api.profiles.getWorker.responses[200].parse(await res.json());
    },
  });
}
