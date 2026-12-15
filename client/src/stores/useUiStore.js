import { create } from "zustand";

export const useUiStore = create((set) => ({
  searchQuery: "",
  isCartOpen: false,
  isAuthModalOpen: false,
  isCheckoutOpen: false,
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setCartOpen: (isCartOpen) => set({ isCartOpen }),
  setAuthModalOpen: (isAuthModalOpen) => set({ isAuthModalOpen }),
  setCheckoutOpen: (isCheckoutOpen) => set({ isCheckoutOpen }),
}));
