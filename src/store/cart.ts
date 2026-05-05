import { create } from 'zustand';
import { persist } from 'zustand/middleware'; // Thêm bùa Sống dai

interface CartItem {
  product: any;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  addToCart: (product: any) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
  getTotalCount: () => number;
  getTotalPrice: () => number;
}

// Bọc toàn bộ logic cũ vào trong persist()
const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      addToCart: (product) => {
        set((state) => {
          const existingItem = state.items.find(item => item.product.id === product.id);
          if (existingItem) {
            return {
              items: state.items.map(item => 
                item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
              )
            };
          }
          return { items: [...state.items, { product, quantity: 1 }] };
        });
      },
      updateQuantity: (productId, quantity) => {
        set((state) => ({
          items: state.items.map(item => item.product.id === productId ? { ...item, quantity } : item)
        }));
      },
      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter(item => item.product.id !== productId)
        }));
      },
      clearCart: () => set({ items: [] }),
      getTotalCount: () => get().items.reduce((total, item) => total + item.quantity, 0),
      getTotalPrice: () => get().items.reduce((total, item) => total + (item.product.price * item.quantity), 0)
    }),
    {
      name: 'phucstore-cart', // Tên giỏ hàng lưu dưới LocalStorage của trình duyệt
    }
  )
);

export default useCartStore;