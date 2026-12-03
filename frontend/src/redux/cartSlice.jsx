
import { createSlice } from "@reduxjs/toolkit";

// Get the correct storage key for each visitor
const getCartKey = (userId) => {
    return userId ? `cartItems_${userId}` : 'guest_cartItems';
};

// Load cart from localStorage
const loadCart = (userId) => {
    try {
        return JSON.parse(
            localStorage.getItem(getCartKey(userId))
        ) || [];
    } catch {
        return [];
    }
};

const initialState = {
    cartItems: loadCart(null),
    userId: null
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,

    reducers: {

        // Switch between guest and logged-in user carts
        setCartUser: (state, action) => {
            state.userId = action.payload || null;
            state.cartItems = loadCart(state.userId);
        },

        addToCart: (state, action) => {
            const item = action.payload;

            const existItem = state.cartItems.find(
                x => x._id === item._id
            );

            if (existItem) {
                state.cartItems = state.cartItems.map(x =>
                    x._id === item._id ? item : x
                );
            } else {
                state.cartItems.push(item);
            }

            localStorage.setItem(
                getCartKey(state.userId),
                JSON.stringify(state.cartItems)
            );
        },

        removeFromCart: (state, action) => {
            const itemId = action.payload;

            state.cartItems = state.cartItems.filter(
                x => x._id !== itemId
            );

            localStorage.setItem(
                getCartKey(state.userId),
                JSON.stringify(state.cartItems)
            );
        },

        clearCart: (state) => {
            state.cartItems = [];

            localStorage.removeItem(
                getCartKey(state.userId)
            );
        }
    }
});

export const {
    addToCart,
    removeFromCart,
    clearCart,
    setCartUser
} = cartSlice.actions;

export const cartReducer = cartSlice.reducer;
