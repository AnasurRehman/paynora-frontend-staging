import api from "@/api/api";
import { cleanFilters } from "@/helper";

export const BrandService = api.injectEndpoints({
  endpoints: (build) => ({
    getAllBrand: build.query({
      query: (body) => {
        const cleanedFilters = cleanFilters(body?.filters || {});
        return {
          url: "pvt/brand",
          method: "GET",
          params: cleanedFilters,
        };
      },
      providesTags: ["BRAND"],
    }),
    getBrandById: build.query({
      query: (BrandID) => ({
        url: `pvt/brand/${BrandID}`,
        method: "GET",
      }),
      // providesTags: ["BRAND"],
    }),
    createBrand: build.mutation({
      query: (body) => ({
        url: "pvt/brand",
        method: "POST",
        body,
      }),
      invalidatesTags: ["BRAND"],
    }),
    updateBrand: build.mutation({
      query: ({ BrandID, ...body }) => ({
        url: `pvt/brand/${BrandID}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["BRAND"],
    }),
    changeBrandStatus: build.mutation({
      query: ({ BrandID, status }) => ({
        url: `pvt/brand/${BrandID}`,
        method: "PATCH",
        body: { Active: status },
      }),
      invalidatesTags: ["BRAND"],
    }),
    deleteBrand: build.mutation({
      query: (BrandID) => ({
        url: `pvt/brand/${BrandID}`,
        method: "DELETE",
      }),
      invalidatesTags: ["BRAND"],
    }),
  }),
});

export const {
  useGetAllBrandQuery,
  useGetBrandByIdQuery,
  useCreateBrandMutation,
  useUpdateBrandMutation,
  useChangeBrandStatusMutation,
  useDeleteBrandMutation,
} = BrandService;
