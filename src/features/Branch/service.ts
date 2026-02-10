import api from "@/api/api";
import { cleanFilters } from "@/helper";

export const BranchService = api.injectEndpoints({
  endpoints: (build) => ({
    getAllBranches: build.query({
      query: (body) => {
        const cleanedFilters = cleanFilters(body?.filters || {});
        return {
          url: "pvt/branches",
          method: "GET",
          params: cleanedFilters,
        };
      },
      providesTags: ["BRANCHES"],
    }),
    getBranchById: build.query({
      query: (BranchID) => ({
        url: `pvt/branches/${BranchID}`,
        method: "GET",
      }),
      // providesTags: ["BRANCHES"],
    }),
    createBranch: build.mutation({
      query: (body) => ({
        url: "pvt/branches",
        method: "POST",
        body,
      }),
      invalidatesTags: ["BRANCHES"],
    }),
    updateBranch: build.mutation({
      query: ({ BranchID, ...body }) => ({
        url: `pvt/branches/${BranchID}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["BRANCHES"],
    }),
    changeBranchStatus: build.mutation({
      query: ({ BranchID, status }) => ({
        url: `pvt/branches/${BranchID}`,
        method: "PATCH",
        body: { Active: status },
      }),
      invalidatesTags: ["BRANCHES"],
    }),
    deleteBranch: build.mutation({
      query: (BranchID) => ({
        url: `pvt/branches/${BranchID}`,
        method: "DELETE",
      }),
      invalidatesTags: ["BRANCHES"],
    }),
    branchDetails: build.query({
      query: (BranchID) => ({
        url: `pvt/branches/detail/${BranchID}`,
        method: "GET",
      }),
      providesTags: ["BRANCH"],
    }),
    transferToClient: build.mutation({
      query: ({ BranchID, ...body }) => ({
        url: `pvt/branches/pay-client/${BranchID}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["BRANCH"],
    }),
  }),
});

export const {
  useGetAllBranchesQuery,
  useGetBranchByIdQuery,
  useCreateBranchMutation,
  useUpdateBranchMutation,
  useChangeBranchStatusMutation,
  useDeleteBranchMutation,
  useBranchDetailsQuery,
  useTransferToClientMutation,
} = BranchService;
