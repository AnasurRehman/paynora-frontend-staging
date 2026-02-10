import api from "@/api/api";
import { cleanFilters } from "@/helper";

export const AccountsService = api.injectEndpoints({
  endpoints: (build) => ({
    getAllAccounts: build.query({
      query: (body) => {
        const cleanedFilters = cleanFilters(body?.filters || {});
        return {
          url: "pvt/accounts",
          method: "GET",
          params: cleanedFilters,
        };
      },
      providesTags: ["ACCOUNTS"],
    }),
    getAccountsById: build.query({
      query: (AccountsID) => ({
        url: `pvt/accounts/${AccountsID}`,
        method: "GET",
      }),
      // providesTags: ["ACCOUNTS"],
    }),
    createAccounts: build.mutation({
      query: (body) => ({
        url: "pvt/accounts",
        method: "POST",
        body,
      }),
      invalidatesTags: ["ACCOUNTS"],
    }),
    updateAccounts: build.mutation({
      query: ({ AccountID, ...body }) => ({
        url: `pvt/accounts/${AccountID}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["ACCOUNTS"],
    }),
    changeAccountsStatus: build.mutation({
      query: ({ AccountID, status }) => ({
        url: `pvt/accounts/${AccountID}`,
        method: "PATCH",
        body: { Active: status },
      }),
      invalidatesTags: ["ACCOUNTS"],
    }),
    deleteAccounts: build.mutation({
      query: (AccountID) => ({
        url: `pvt/accounts/${AccountID}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ACCOUNTS"],
    }),
    accountDetails: build.query({
      query: (AccountID) => ({
        url: `pvt/accounts/detail/${AccountID}`,
        method: "GET",
      }),
      providesTags: ["ACCOUNT"],
    }),
    depositAmount: build.mutation({
      query: ({ AccountID, ...body }) => ({
        url: `pvt/accounts/deposit/${AccountID}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["ACCOUNT"],
    }),
  }),
});

export const {
  useGetAllAccountsQuery,
  useGetAccountsByIdQuery,
  useCreateAccountsMutation,
  useUpdateAccountsMutation,
  useChangeAccountsStatusMutation,
  useDeleteAccountsMutation,
  useAccountDetailsQuery,
  useDepositAmountMutation,
} = AccountsService;
