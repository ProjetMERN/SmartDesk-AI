import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./authSlice.js";

import ticketReducer from "./ticketSlice.js";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    tickets: ticketReducer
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