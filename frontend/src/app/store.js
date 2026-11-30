import { configureStore } from "@reduxjs/toolkit";

// Slices will be added here in Chapters 4, 5, and 6
export const store = configureStore({
  reducer: {
    appInfo: (state = { name: "Vendora" }) => state,
  },
  devTools: true, // Enables Redux DevTools browser extension
});
