import api from "@/api/api";
import { cleanFilters } from "@/helper";

export const PurchaseOrdersService = api.injectEndpoints({
  endpoints: (build) => ({
    getAllPurchaseOrders: build.query({
      query: (body) => {
        const cleanedFilters = cleanFilters(body?.filters || {});
        return {
          url: "pvt/purchase-orders",
          method: "GET",
          params: cleanedFilters,
        };
      },
      providesTags: ["PURCHASE-ORDER"],
    }),
    getPurchaseOrdersById: build.query({
      query: (PurchaseOrdersID) => ({
        url: `pvt/purchase-orders/${PurchaseOrdersID}`,
        method: "GET",
      }),
      // providesTags: ["PURCHASE-ORDER"],
    }),
    createPurchaseOrders: build.mutation({
      query: (body) => ({
        url: "pvt/purchase-orders",
        method: "POST",
        body,
      }),
      invalidatesTags: ["PURCHASE-ORDER"],
    }),
    updatePurchaseOrders: build.mutation({
      query: ({ PurchaseOrderID, ...body }) => ({
        url: `pvt/purchase-orders/${PurchaseOrderID}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["PURCHASE-ORDER"],
    }),
    changePurchaseOrdersStatus: build.mutation({
      query: ({ PurchaseOrderID, status }) => ({
        url: `pvt/purchase-orders/${PurchaseOrderID}`,
        method: "PATCH",
        body: { Active: status },
      }),
      invalidatesTags: ["PURCHASE-ORDER"],
    }),
    deletePurchaseOrders: build.mutation({
      query: (PurchaseOrderID) => ({
        url: `pvt/purchase-orders/${PurchaseOrderID}`,
        method: "DELETE",
      }),
      invalidatesTags: ["PURCHASE-ORDER"],
    }),
    receivePurchaseOrdersStatus: build.mutation({
      query: ({ PurchaseOrderID, body }) => ({
        url: `pvt/purchase-orders/receive/${PurchaseOrderID}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["PURCHASE-ORDER"],
    }),
  }),
});

export const {
  useGetAllPurchaseOrdersQuery,
  useGetPurchaseOrdersByIdQuery,
  useCreatePurchaseOrdersMutation,
  useUpdatePurchaseOrdersMutation,
  useChangePurchaseOrdersStatusMutation,
  useReceivePurchaseOrdersStatusMutation,
  useDeletePurchaseOrdersMutation,
} = PurchaseOrdersService;
