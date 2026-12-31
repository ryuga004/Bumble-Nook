import { createApi } from "@reduxjs/toolkit/query/react";
import type {
  AdminCategoryDto,
  AdminListingDto,
  AdminOverviewDto,
  AdminListingRowDto,
  AdminMeDto,
  CategoryDto,
  Paginated,
  UploadedAssetDto,
  UploadTicketDto,
} from "@/lib/api-types";
import type {
  CategoryInput,
  ListingInput,
  ListingStatus,
  ListingType,
  UploadRole,
} from "@/lib/validation";
import { createBaseQuery } from "./base-query";

export type AdminListingsParams = {
  status?: ListingStatus;
  type?: ListingType;
  q?: string;
  page?: number;
  limit?: number;
};

export type UploadRequest = {
  role: UploadRole;
  contentType: string;
  size: number;
  filename: string;
};

const listingList = { type: "Listing", id: "LIST" } as const;
const categoryList = { type: "Category", id: "LIST" } as const;

export const adminApi = createApi({
  reducerPath: "adminApi",
  baseQuery: createBaseQuery("/api/admin"),
  tagTypes: ["Listing", "Category", "Me"],
  endpoints: (build) => ({
    getMe: build.query<AdminMeDto, void>({
      query: () => "/me",
      providesTags: ["Me"],
    }),
    getAdminOverview: build.query<AdminOverviewDto, void>({
      query: () => "/overview",
      providesTags: [listingList, categoryList],
    }),
    getAdminListings: build.query<Paginated<AdminListingRowDto>, AdminListingsParams>({
      query: (params) => ({ url: "/listings", params }),
      providesTags: (result) => [
        listingList,
        ...(result?.items.map(({ id }) => ({ type: "Listing" as const, id })) ?? []),
      ],
    }),
    getAdminListing: build.query<AdminListingDto, string>({
      query: (id) => `/listings/${id}`,
      providesTags: (_result, _error, id) => [{ type: "Listing", id }],
    }),
    createListing: build.mutation<AdminListingDto, ListingInput>({
      query: (body) => ({ url: "/listings", method: "POST", body }),
      invalidatesTags: [listingList],
    }),
    updateListing: build.mutation<AdminListingDto, { id: string; body: ListingInput }>({
      query: ({ id, body }) => ({ url: `/listings/${id}`, method: "PUT", body }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "Listing", id }, listingList],
    }),
    setListingStatus: build.mutation<AdminListingDto, { id: string; status: ListingStatus }>({
      query: ({ id, status }) => ({ url: `/listings/${id}/status`, method: "PUT", body: { status } }),
      invalidatesTags: (_result, _error, { id }) => [{ type: "Listing", id }, listingList],
    }),
    deleteListing: build.mutation<{ id: string; filesPendingCleanup: number }, string>({
      query: (id) => ({ url: `/listings/${id}`, method: "DELETE" }),
      invalidatesTags: (_result, _error, id) => [{ type: "Listing", id }, listingList],
    }),
    getAdminCategories: build.query<AdminCategoryDto[], void>({
      query: () => "/categories",
      providesTags: [categoryList],
    }),
    createCategory: build.mutation<CategoryDto, CategoryInput>({
      query: (body) => ({ url: "/categories", method: "POST", body }),
      invalidatesTags: [categoryList],
    }),
    updateCategory: build.mutation<CategoryDto, { id: string; body: CategoryInput }>({
      query: ({ id, body }) => ({ url: `/categories/${id}`, method: "PUT", body }),
      invalidatesTags: [categoryList, listingList],
    }),
    deleteCategory: build.mutation<{ id: string }, string>({
      query: (id) => ({ url: `/categories/${id}`, method: "DELETE" }),
      invalidatesTags: [categoryList, listingList],
    }),
    createUpload: build.mutation<UploadTicketDto, UploadRequest>({
      query: (body) => ({ url: "/uploads", method: "POST", body }),
    }),
    confirmUpload: build.mutation<UploadedAssetDto, string>({
      query: (id) => ({ url: `/uploads/${id}/confirm`, method: "POST" }),
    }),
    discardUpload: build.mutation<{ id: string }, string>({
      query: (id) => ({ url: `/uploads/${id}`, method: "DELETE" }),
    }),
  }),
});

export const {
  useGetMeQuery,
  useGetAdminOverviewQuery,
  useGetAdminListingsQuery,
  useGetAdminListingQuery,
  useCreateListingMutation,
  useUpdateListingMutation,
  useSetListingStatusMutation,
  useDeleteListingMutation,
  useGetAdminCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useCreateUploadMutation,
  useConfirmUploadMutation,
  useDiscardUploadMutation,
} = adminApi;
