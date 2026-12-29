import { createSlice } from "@reduxjs/toolkit";

const ticketSlice = createSlice({

  name: "tickets",

  initialState: {
    items: []
  },

  reducers: {
    setTickets: (state, action) => {
      state.items = action.payload;
    }
  }
});

export const {
  setTickets
} = ticketSlice.actions;

export default ticketSlice.reducer;