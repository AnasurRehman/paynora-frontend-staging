import api from "@/api/api";
import { cleanFilters } from "@/helper";

export const CustomersService = api.injectEndpoints({
  endpoints: (build) => ({
    getAllCustomers: build.query({
      query: (body) => {
        const cleanedFilters = cleanFilters(body?.filters || {});
        return {
          url: "pvt/customers",
          method: "GET",
          params: cleanedFilters,
        };
      },
      providesTags: ["CUSTOMERS"],
    }),
    getCustomersById: build.query({
      query: (CustomersID) => ({
        url: `pvt/customers/${CustomersID}`,
        method: "GET",
      }),
      providesTags: ["CUSTOMER"],
    }),
    createCustomers: build.mutation({
      query: (body) => ({
        url: "pvt/customers",
        method: "POST",
        body,
      }),
      invalidatesTags: ["CUSTOMERS"],
    }),
    payInstallment: build.mutation({
      query: ({ CustomerID, ...body }) => ({
        url: `pvt/customers/${CustomerID}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["CUSTOMER"],
    }),
    changeCustomersStatus: build.mutation({
      query: ({ CustomerID, status }) => ({
        url: `pvt/customers/${CustomerID}`,
        method: "PATCH",
        body: { Active: status },
      }),
      invalidatesTags: ["CUSTOMERS"],
    }),
    deleteCustomers: build.mutation({
      query: (CustomerID) => ({
        url: `pvt/customers/${CustomerID}`,
        method: "DELETE",
      }),
      invalidatesTags: ["CUSTOMERS"],
    }),
  }),
});

export const {
  useGetAllCustomersQuery,
  useLazyGetAllCustomersQuery,
  useGetCustomersByIdQuery,
  useCreateCustomersMutation,
  usePayInstallmentMutation,
  useChangeCustomersStatusMutation,
  useDeleteCustomersMutation,
} = CustomersService;
