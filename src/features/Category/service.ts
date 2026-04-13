import api from "@/api/api";
import { cleanFilters } from "@/helper";

export const CategoryService = api.injectEndpoints({
  endpoints: (build) => ({
    getAllCategory: build.query({
      query: (body) => {
        const cleanedFilters = cleanFilters(body?.filters || {});
        return {
          url: "pvt/category",
          method: "GET",
          params: cleanedFilters,
        };
      },
      providesTags: ["CATEGORY"],
    }),
    getCategoryById: build.query({
      query: (CategoryID) => ({
        url: `pvt/category/${CategoryID}`,
        method: "GET",
      }),
      // providesTags: ["CATEGORY"],
    }),
    createCategory: build.mutation({
      query: (body) => ({
        url: "pvt/category",
        method: "POST",
        body,
      }),
      invalidatesTags: ["CATEGORY"],
    }),
    updateCategory: build.mutation({
      query: ({ CategoryID, ...body }) => ({
        url: `pvt/category/${CategoryID}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["CATEGORY"],
    }),
    changeCategoryStatus: build.mutation({
      query: ({ CategoryID, status }) => ({
        url: `pvt/category/${CategoryID}`,
        method: "PATCH",
        body: { Active: status },
      }),
      invalidatesTags: ["CATEGORY"],
    }),
    deleteCategory: build.mutation({
      query: (CategoryID) => ({
        url: `pvt/category/${CategoryID}`,
        method: "DELETE",
      }),
      invalidatesTags: ["CATEGORY"],
    }),
  }),
});

export const {
  useGetAllCategoryQuery,
  useGetCategoryByIdQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useChangeCategoryStatusMutation,
  useDeleteCategoryMutation,
} = CategoryService;
