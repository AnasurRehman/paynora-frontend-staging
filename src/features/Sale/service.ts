import api from "@/api/api";

export const SaleService = api.injectEndpoints({
  endpoints: (build) => ({
    createSale: build.mutation({
      query: (body) => ({
        url: "pvt/sale",
        method: "POST",
        body,
      }),
      invalidatesTags: ["SALE"],
    }),
  }),
});

export const { useCreateSaleMutation } = SaleService;
