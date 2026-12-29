import { useDispatch, useSelector } from "react-redux";
import type { AdminDispatch, AdminState } from "./admin-store";
import type { PublicDispatch, PublicState } from "./public-store";

export const usePublicDispatch = useDispatch.withTypes<PublicDispatch>();
export const usePublicSelector = useSelector.withTypes<PublicState>();
export const useAdminDispatch = useDispatch.withTypes<AdminDispatch>();
export const useAdminSelector = useSelector.withTypes<AdminState>();
