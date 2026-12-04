import { useSyncExternalStore } from "react";
import { getAllLeads, subscribeToLeads } from "../services/leadStore.js";

export default function useLeads() {
  return useSyncExternalStore(subscribeToLeads, getAllLeads, getAllLeads);
}
