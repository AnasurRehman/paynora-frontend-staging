import api from "@/api/api";
import { cleanFilters } from "@/helper";

export const SupplierService = api.injectEndpoints({
  endpoints: (build) => ({
    getAllSuppliers: build.query({
      query: (body) => {
        const cleanedFilters = cleanFilters(body?.filters || {});
        return {
          url: "pvt/suppliers",
          method: "GET",
          params: cleanedFilters,
        };
      },
      providesTags: ["SUPPLIERS"],
    }),
    getSupplierById: build.query({
      query: (SupplierID) => ({
        url: `pvt/suppliers/${SupplierID}`,
        method: "GET",
      }),
      // providesTags: ["SUPPLIERS"],
    }),
    createSupplier: build.mutation({
      query: (body) => ({
        url: "pvt/suppliers",
        method: "POST",
        body,
      }),
      invalidatesTags: ["SUPPLIERS"],
    }),
    updateSupplier: build.mutation({
      query: ({ SupplierID, ...body }) => ({
        url: `pvt/suppliers/${SupplierID}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["SUPPLIERS"],
    }),
    changeSupplierStatus: build.mutation({
      query: ({ SupplierID, status }) => ({
        url: `pvt/suppliers/${SupplierID}`,
        method: "PATCH",
        body: { Active: status },
      }),
      invalidatesTags: ["SUPPLIERS"],
    }),
    deleteSupplier: build.mutation({
      query: (SupplierID) => ({
        url: `pvt/suppliers/${SupplierID}`,
        method: "DELETE",
      }),
      invalidatesTags: ["SUPPLIERS"],
    }),
    supplierDetails: build.query({
      query: (SupplierID) => ({
        url: `pvt/suppliers/detail/${SupplierID}`,
        method: "GET",
      }),
      providesTags: ["SUPPLIER"],
    }),
    transferToSupplier: build.mutation({
      query: ({ SupplierID, ...body }) => ({
        url: `pvt/suppliers/pay-supplier/${SupplierID}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["SUPPLIER"],
    }),
  }),
});

export const {
  useGetAllSuppliersQuery,
  useGetSupplierByIdQuery,
  useCreateSupplierMutation,
  useUpdateSupplierMutation,
  useChangeSupplierStatusMutation,
  useDeleteSupplierMutation,
  useSupplierDetailsQuery,
  useTransferToSupplierMutation,
} = SupplierService;
