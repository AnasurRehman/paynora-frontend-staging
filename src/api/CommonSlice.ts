import { createSlice } from "@reduxjs/toolkit";

export interface InitialState {
  isOpen: boolean;
  id: string;
  isNavbarVisible: boolean;
  count: number;
}

const initialState: InitialState = {
  isOpen: true,
  id: "",
  isNavbarVisible: true,
  count: 0,
};

const CommonSlice = createSlice({
  name: "common",
  initialState,
  reducers: {
    toggleSidebar: (state, action) => {
      state.isOpen = action.payload;
    },
    navigatingId: (state, action) => {
      state.id = action.payload;
    },
    toggleNavbar: (state, action) => {
      state.isNavbarVisible = action.payload;
    },
  },
});

export const { toggleSidebar, navigatingId, toggleNavbar } =
  CommonSlice.actions;
export default CommonSlice.reducer;
