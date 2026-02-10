import api from "@/api/api";

export const AuthService = api.injectEndpoints({
  endpoints: (build) => ({
    logIn: build.mutation<any, any>({
      query: (body) => ({
        url: "pub/login",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      }),
      invalidatesTags: ["AUTH"],
    }),
  }),
});

export const { useLogInMutation } = AuthService;
