"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Course } from "@/types";

interface WishlistState {
  items: Course[];
  isLoading: boolean;

  // Actions
  addItem: (course: Course) => void;
  removeItem: (courseId: string) => void;
  clearWishlist: () => void;
  isInWishlist: (courseId: string) => boolean;
  toggleItem: (course: Course) => void;
  setLoading: (isLoading: boolean) => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,

      addItem: (course) => {
        const exists = get().items.some((item) => item._id === course._id);
        if (!exists) {
          set((state) => ({
            items: [...state.items, course],
          }));
        }
      },

      removeItem: (courseId) => {
        set((state) => ({
          items: state.items.filter((item) => item._id !== courseId),
        }));
      },

      clearWishlist: () => {
        set({ items: [] });
      },

      isInWishlist: (courseId) => {
        return get().items.some((item) => item._id === courseId);
      },

      toggleItem: (course) => {
        const exists = get().isInWishlist(course._id);
        if (exists) {
          get().removeItem(course._id);
        } else {
          get().addItem(course);
        }
      },

      setLoading: (isLoading) => {
        set({ isLoading });
      },
    }),
    {
      name: "dinhaohoc-wishlist",
    }
  )
);

// Cart Store
interface CartState {
  items: Course[];
  isLoading: boolean;

  // Actions
  addItem: (course: Course) => void;
  removeItem: (courseId: string) => void;
  clearCart: () => void;
  isInCart: (courseId: string) => boolean;
  getTotalPrice: () => number;
  setLoading: (isLoading: boolean) => void;
  setItems: (items: Course[]) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,

      addItem: (course) => {
        const exists = get().items.some((item) => item._id === course._id);
        if (!exists) {
          set((state) => ({
            items: [...state.items, course],
          }));
        }
      },

      removeItem: (courseId) => {
        set((state) => ({
          items: state.items.filter((item) => item._id !== courseId),
        }));
      },

      clearCart: () => {
        set({ items: [] });
      },

      isInCart: (courseId) => {
        return get().items.some((item) => item._id === courseId);
      },

      getTotalPrice: () => {
        return get().items.reduce((total, item) => total + item.price, 0);
      },

      setLoading: (isLoading) => {
        set({ isLoading });
      },

      setItems: (items) => {
        set({ items });
      },
    }),
    {
      name: "dinhaohoc-cart",
    }
  )
);

// Toast Notification Store
interface Toast {
  id: string;
  type: "success" | "error" | "warning" | "info";
  message: string;
  duration?: number;
}

interface ToastState {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, "id">) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  addToast: (toast) => {
    const id = Math.random().toString(36).substring(2);
    const newToast = { ...toast, id };

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));

    // Auto remove after duration
    const duration = toast.duration || 5000;
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, duration);
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  clearToasts: () => {
    set({ toasts: [] });
  },
}));
