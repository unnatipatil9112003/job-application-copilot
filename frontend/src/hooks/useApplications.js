import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
  updateApplicationStatus,
} from "../api/applications";

export const applicationKeys = {
  all: ["applications"],
  list: (filters) => ["applications", "list", filters],
  detail: (id) => ["applications", "detail", String(id)],
};

export function useApplications(filters = {}) {
  return useQuery({
    queryKey: applicationKeys.list(filters),
    queryFn: () => listApplications(filters),
  });
}

export function useApplication(id) {
  return useQuery({
    queryKey: applicationKeys.detail(id),
    queryFn: () => getApplication(id),
    enabled: Boolean(id),
  });
}

export function useCreateApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createApplication,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.all });
    },
  });
}

export function useUpdateApplication(id) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => updateApplication(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(applicationKeys.detail(id), (prev) =>
        prev ? { ...prev, ...updated } : updated
      );
      queryClient.invalidateQueries({ queryKey: applicationKeys.all });
    },
  });
}

export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }) => updateApplicationStatus(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: applicationKeys.all });
      const previousLists = queryClient.getQueriesData({
        queryKey: ["applications", "list"],
      });

      queryClient.setQueriesData(
        { queryKey: ["applications", "list"] },
        (old) => {
          if (!old || !Array.isArray(old.results)) return old;
          return {
            ...old,
            results: old.results.map((item) =>
              item.id === id ? { ...item, status } : item
            ),
          };
        }
      );

      return { previousLists };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([key, data]) => {
          queryClient.setQueryData(key, data);
        });
      }
    },
    onSettled: (_data, _err, { id }) => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.all });
      if (id) {
        queryClient.invalidateQueries({ queryKey: applicationKeys.detail(id) });
      }
    },
  });
}

export function useDeleteApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteApplication,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: applicationKeys.all });
    },
  });
}
