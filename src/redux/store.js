import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./authSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer
  }
});

store.subscribe(() => {
  const auth = store.getState().auth;

  if (auth.token) {
    localStorage.setItem(
      "smartdesk-session",
      JSON.stringify(auth)
    );
  } else {
    localStorage.removeItem("smartdesk-session");
  }
});