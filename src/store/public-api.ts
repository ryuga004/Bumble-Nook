import { createApi } from "@reduxjs/toolkit/query/react";
import type {
  CategoryWithCountDto,
  HomeDto,
  ListingCardDto,
  Paginated,
  PublicListingDetailDto,
} from "@/lib/api-types";
import type { ListingType } from "@/lib/validation";
import { createBaseQuery } from "./base-query";

export type PublicListingsParams = {
  type?: ListingType;
  category?: string;
  q?: string;
  page?: number;
  limit?: number;
};

export const publicApi = createApi({
  reducerPath: "publicApi",
  baseQuery: createBaseQuery("/api/public"),
  tagTypes: ["Listing", "Category"],
  endpoints: (build) => ({
    getHome: build.query<HomeDto, void>({
      query: () => "/home",
      providesTags: [{ type: "Listing", id: "LIST" }],
    }),
    getCategories: build.query<CategoryWithCountDto[], void>({
      query: () => "/categories",
      providesTags: [{ type: "Category", id: "LIST" }],
    }),
    getListings: build.query<Paginated<ListingCardDto>, PublicListingsParams>({
      query: (params) => ({ url: "/listings", params }),
      providesTags: [{ type: "Listing", id: "LIST" }],
    }),
    getListing: build.query<PublicListingDetailDto, string>({
      query: (slug) => `/listings/${encodeURIComponent(slug)}`,
      providesTags: (result) => (result ? [{ type: "Listing", id: result.id }] : []),
    }),
  }),
});

export const { useGetHomeQuery, useGetCategoriesQuery, useGetListingsQuery, useGetListingQuery } =
  publicApi;
