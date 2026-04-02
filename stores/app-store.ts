import { create } from "zustand";

type AppView = "welcome" | "canvas";
type MobileTab = "matches" | "detail" | "brief";

export interface ExtractedProduct {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
}

interface AppState {
  view: AppView;
  setView: (view: AppView) => void;

  canvasMessageIndex: number | null;
  setCanvasMessageIndex: (index: number | null) => void;

  toolProgress: string | null;
  setToolProgress: (msg: string | null) => void;

  selectedProductId: string | null;
  setSelectedProductId: (id: string | null) => void;

  extractedProducts: ExtractedProduct[];
  setExtractedProducts: (products: ExtractedProduct[]) => void;

  userBrief: { budget?: string; needs: string[] };
  setUserBrief: (brief: { budget?: string; needs: string[] }) => void;

  mobileTab: MobileTab;
  setMobileTab: (tab: MobileTab) => void;

  queryContext: string;
  setQueryContext: (ctx: string) => void;

  reset: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  view: "welcome",
  setView: (view) => set({ view }),

  canvasMessageIndex: null,
  setCanvasMessageIndex: (index) => set({ canvasMessageIndex: index }),

  toolProgress: null,
  setToolProgress: (msg) => set({ toolProgress: msg }),

  selectedProductId: null,
  setSelectedProductId: (id) => set({ selectedProductId: id }),

  extractedProducts: [],
  setExtractedProducts: (products) => set({ extractedProducts: products }),

  userBrief: { needs: [] },
  setUserBrief: (brief) => set({ userBrief: brief }),

  mobileTab: "detail",
  setMobileTab: (tab) => set({ mobileTab: tab }),

  queryContext: "",
  setQueryContext: (ctx) => set({ queryContext: ctx }),

  reset: () =>
    set({
      view: "welcome",
      canvasMessageIndex: null,
      toolProgress: null,
      selectedProductId: null,
      extractedProducts: [],
      userBrief: { needs: [] },
      mobileTab: "detail",
      queryContext: "",
    }),
}));
