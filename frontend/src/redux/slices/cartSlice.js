import { createSlice } from '@reduxjs/toolkit';

// Retrieve cached cart items and shipping details from local storage
const cartItemsFromStorage = localStorage.getItem('cartItems')
  ? JSON.parse(localStorage.getItem('cartItems'))
  : [];

const shippingAddressFromStorage = localStorage.getItem('shippingAddress')
  ? JSON.parse(localStorage.getItem('shippingAddress'))
  : {};

const addDecimals = (num) => {
  return (Math.round(num * 100) / 100).toFixed(2);
};

/**
 * Calculates current price metrics: subtotal, shipping, 18% tax, and absolute total.
 * Updates state fields automatically.
 */
const calcPrices = (state) => {
  // Items price
  const itemsPrice = state.cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
  state.itemsPrice = addDecimals(itemsPrice);

  // Shipping cost (Free if total subtotal > ₹500, else flat fee of ₹100)
  const shippingPrice = itemsPrice > 500 || itemsPrice === 0 ? 0 : 100;
  state.shippingPrice = addDecimals(shippingPrice);

  // Tax cost (18% standard GST)
  const taxPrice = 0.18 * itemsPrice;
  state.taxPrice = addDecimals(taxPrice);

  // Grand total
  const totalPrice = itemsPrice + shippingPrice + taxPrice;
  state.totalPrice = addDecimals(totalPrice);
};

const initialState = {
  cartItems: cartItemsFromStorage,
  shippingAddress: shippingAddressFromStorage,
  paymentMethod: 'Razorpay',
  itemsPrice: '0.00',
  shippingPrice: '0.00',
  taxPrice: '0.00',
  totalPrice: '0.00',
};

// Seed initial prices
const initialPrices = { cartItems: cartItemsFromStorage };
calcPrices(initialPrices);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    ...initialState,
    ...initialPrices,
  },
  reducers: {
    /**
     * Add a product to the cart or modify its quantity if it already exists
     */
    addToCart: (state, action) => {
      const item = action.payload;
      const existItem = state.cartItems.find((x) => x.product === item.product);

      if (existItem) {
        state.cartItems = state.cartItems.map((x) =>
          x.product === existItem.product ? item : x
        );
      } else {
        state.cartItems.push(item);
      }

      calcPrices(state);
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    /**
     * Remove an item from the cart
     */
    removeFromCart: (state, action) => {
      state.cartItems = state.cartItems.filter((x) => x.product !== action.payload);
      calcPrices(state);
      localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
    },
    /**
     * Store delivery shipping address
     */
    saveShippingAddress: (state, action) => {
      state.shippingAddress = action.payload;
      localStorage.setItem('shippingAddress', JSON.stringify(action.payload));
    },
    /**
     * Clear all products and reset prices (triggered post successful payment)
     */
    clearCartItems: (state) => {
      state.cartItems = [];
      calcPrices(state);
      localStorage.removeItem('cartItems');
    },
  },
});

export const { addToCart, removeFromCart, saveShippingAddress, clearCartItems } = cartSlice.actions;
export default cartSlice.reducer;
