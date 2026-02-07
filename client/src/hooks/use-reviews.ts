import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertReview } from "@shared/schema";

export function useWorkerReviews(workerId: string) {
  return useQuery({
    queryKey: [api.reviews.listByWorker.path, workerId],
    queryFn: async () => {
      const url = buildUrl(api.reviews.listByWorker.path, { workerId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch reviews");
      return api.reviews.listByWorker.responses[200].parse(await res.json());
    },
    enabled: !!workerId,
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertReview) => {
      const payload = { ...data, rating: Number(data.rating) };
      const res = await fetch(api.reviews.create.path, {
        method: api.reviews.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to create review");
      return api.reviews.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.reviews.listByWorker.path, variables.workerId] });
      queryClient.invalidateQueries({ queryKey: [api.serviceRequests.get.path] }); // To update UI if review linked to request
    },
  });
}
