import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type CreatePharmacyRequest } from "@shared/routes";

export function useMyPharmacy() {
  return useQuery({
    queryKey: [api.pharmacies.myPharmacy.path],
    queryFn: async () => {
      const res = await fetch(api.pharmacies.myPharmacy.path, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch pharmacy");
      return api.pharmacies.myPharmacy.responses[200].parse(await res.json());
    },
    retry: false,
  });
}

export function useCreatePharmacy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreatePharmacyRequest) => {
      const res = await fetch(api.pharmacies.create.path, {
        method: api.pharmacies.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.pharmacies.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create pharmacy");
      }
      return api.pharmacies.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.pharmacies.myPharmacy.path] });
    },
  });
}
