import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  totalAmount: 0,
  totalItems: 0
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const existingItem = state.items.find(item => item._id === action.payload._id);

      if (!existingItem) {
        state.items.push({ ...action.payload, quantity: 1 });
        state.totalItems += 1;
        state.totalAmount += action.payload.price;
      }
    },
    removeFromCart: (state, action) => {
      const itemIndex = state.items.findIndex(item => item._id === action.payload);

      if (itemIndex !== -1) {
        state.totalAmount -= state.items[itemIndex].price;
        state.totalItems -= 1;
        state.items.splice(itemIndex, 1);
      }
    },
    clearCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
      state.totalItems = 0;
    }
  }
});

export const { addToCart, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
