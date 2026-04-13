import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { toast } from "sonner";
import type { WishlistItem } from "../types";
import { wishlistApi, handleApiError } from "../services/api";
import { useAuth } from "./AuthContext";

interface WishlistContextType {
  wishlistItems: WishlistItem[];
  loading: {
    wishlist: boolean;
  };
  togglingIds: Set<string>;
  errors: {
    wishlist: string | null;
  };
  fetchWishlist: () => Promise<void>;
  addToWishlist: (carId: string) => Promise<boolean>;
  removeFromWishlist: (carId: string) => Promise<boolean>;
  checkWishlistStatus: (carId: string) => Promise<boolean>;
  toggleWishlist: (carId: string) => Promise<boolean>;
  clearError: (key: 'wishlist') => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState({ wishlist: false });
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState({
    wishlist: null as string | null,
  });

  const clearError = (key: 'wishlist') => {
    setErrors((prev) => ({ ...prev, [key]: null }));
  };

  const fetchWishlist = useCallback(async () => {
    setLoading((prev) => ({ ...prev, wishlist: true }));
    clearError("wishlist");

    try {
      const data = await wishlistApi.getAll();
      setWishlistItems(data || []);
    } catch (error) {
      setErrors((prev) => ({ ...prev, wishlist: handleApiError(error) }));
      setWishlistItems([]);
    } finally {
      setLoading((prev) => ({ ...prev, wishlist: false }));
    }
  }, []);

  const addToWishlist = useCallback(
    async (carId: string): Promise<boolean> => {
      setTogglingIds((prev) => new Set(prev).add(carId));

      try {
        const message = await wishlistApi.add(carId);
        await fetchWishlist();
        toast.success(message);
        return true;
      } catch (error) {
        toast.error(handleApiError(error));
        return false;
      } finally {
        setTogglingIds((prev) => { const next = new Set(prev); next.delete(carId); return next; });
      }
    },
    [fetchWishlist]
  );

  const removeFromWishlist = useCallback(
    async (carId: string): Promise<boolean> => {
      setTogglingIds((prev) => new Set(prev).add(carId));

      try {
        const message = await wishlistApi.remove(carId);
        await fetchWishlist();
        toast.success(message);
        return true;
      } catch (error) {
        toast.error(handleApiError(error));
        return false;
      } finally {
        setTogglingIds((prev) => { const next = new Set(prev); next.delete(carId); return next; });
      }
    },
    [fetchWishlist]
  );

  const checkWishlistStatus = useCallback(
    async (carId: string): Promise<boolean> => {
      try {
        const status = await wishlistApi.checkStatus(carId);
        return status.isInWishlist;
      } catch (error) {
        return false;
      }
    },
    []
  );

  const toggleWishlist = useCallback(
    async (carId: string): Promise<boolean> => {
      setTogglingIds((prev) => new Set(prev).add(carId));

      try {
        const isInWishlist = wishlistItems.some((item) => item.carId === carId);

        if (isInWishlist) {
          const message = await wishlistApi.remove(carId);
          toast.success(message);
        } else {
          const message = await wishlistApi.add(carId);
          toast.success(message);
        }
        await fetchWishlist();
        return true;
      } catch (error) {
        toast.error(handleApiError(error));
        return false;
      } finally {
        setTogglingIds((prev) => { const next = new Set(prev); next.delete(carId); return next; });
      }
    },
    [fetchWishlist, wishlistItems]
  );

  
  useEffect(() => {
    if (user) {
      fetchWishlist();
    } else {
      setWishlistItems([]);
    }
  }, [user, fetchWishlist]);

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        loading,
        togglingIds,
        errors,
        fetchWishlist,
        addToWishlist,
        removeFromWishlist,
        checkWishlistStatus,
        toggleWishlist,
        clearError,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
};
