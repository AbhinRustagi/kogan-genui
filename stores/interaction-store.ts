import { create } from "zustand";

interface InteractionState {
  expandedCardId: string | null;
  setExpandedCard: (id: string | null) => void;

  activeFilters: string[];
  toggleFilter: (filter: string) => void;
  clearFilters: () => void;

  interestedProductIds: string[];
  markInterested: (id: string) => void;

  cartItems: Array<{ id: string; name: string; price: number }>;
  addToCart: (item: { id: string; name: string; price: number }) => void;
  removeFromCart: (id: string) => void;
  cartTotal: () => number;

  boardScrollPositions: Record<string, number>;
  saveBoardScroll: (messageId: string, position: number) => void;
  getBoardScroll: (messageId: string) => number;

  reset: () => void;
}

export const useInteractionStore = create<InteractionState>((set, get) => ({
  expandedCardId: null,
  setExpandedCard: (id) => set({ expandedCardId: id }),

  activeFilters: [],
  toggleFilter: (filter) =>
    set((state) => ({
      activeFilters: state.activeFilters.includes(filter)
        ? state.activeFilters.filter((f) => f !== filter)
        : [...state.activeFilters, filter],
    })),
  clearFilters: () => set({ activeFilters: [] }),

  interestedProductIds: [],
  markInterested: (id) =>
    set((state) => ({
      interestedProductIds: state.interestedProductIds.includes(id)
        ? state.interestedProductIds
        : [...state.interestedProductIds, id],
    })),

  cartItems: [],
  addToCart: (item) =>
    set((state) => ({
      cartItems: state.cartItems.some((i) => i.id === item.id)
        ? state.cartItems
        : [...state.cartItems, item],
    })),
  removeFromCart: (id) =>
    set((state) => ({
      cartItems: state.cartItems.filter((i) => i.id !== id),
    })),
  cartTotal: () => get().cartItems.reduce((sum, item) => sum + item.price, 0),

  boardScrollPositions: {},
  saveBoardScroll: (messageId, position) =>
    set((state) => ({
      boardScrollPositions: { ...state.boardScrollPositions, [messageId]: position },
    })),
  getBoardScroll: (messageId) => get().boardScrollPositions[messageId] ?? 0,

  reset: () =>
    set({
      expandedCardId: null,
      activeFilters: [],
      interestedProductIds: [],
      cartItems: [],
      boardScrollPositions: {},
    }),
}));
