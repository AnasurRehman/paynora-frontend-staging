import api from "@/api/api";
import { cleanFilters } from "@/helper";

export const ProductsService = api.injectEndpoints({
  endpoints: (build) => ({
    getAllProducts: build.query({
      query: (body) => {
        const cleanedFilters = cleanFilters(body?.filters || {});
        return {
          url: "pvt/products",
          method: "GET",
          params: cleanedFilters,
        };
      },
      providesTags: ["PRODUCTS"],
    }),
    getProductsById: build.query({
      query: (ProductsID) => ({
        url: `pvt/products/${ProductsID}`,
        method: "GET",
      }),
      // providesTags: ["PRODUCTS"],
    }),
    createProducts: build.mutation({
      query: (body) => ({
        url: "pvt/products",
        method: "POST",
        body,
      }),
      invalidatesTags: ["PRODUCTS"],
    }),
    updateProducts: build.mutation({
      query: ({ ProductID, ...body }) => ({
        url: `pvt/products/${ProductID}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["PRODUCTS"],
    }),
    changeProductsStatus: build.mutation({
      query: ({ ProductID, status }) => ({
        url: `pvt/products/${ProductID}`,
        method: "PATCH",
        body: { Active: status },
      }),
      invalidatesTags: ["PRODUCTS"],
    }),
    deleteProducts: build.mutation({
      query: (ProductID) => ({
        url: `pvt/products/${ProductID}`,
        method: "DELETE",
      }),
      invalidatesTags: ["PRODUCTS"],
    }),
  }),
});

export const {
  useGetAllProductsQuery,
  useGetProductsByIdQuery,
  useCreateProductsMutation,
  useUpdateProductsMutation,
  useChangeProductsStatusMutation,
  useDeleteProductsMutation,
} = ProductsService;
