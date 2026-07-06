import { configureStore } from "@reduxjs/toolkit";
import themeReducer from "./themeSlice";
import groupsReducer from "./groupsSlice";

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    groups: groupsReducer,
  },
});
