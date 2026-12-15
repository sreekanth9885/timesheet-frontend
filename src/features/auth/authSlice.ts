import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "../../types";
import type { RootState } from "../../store";

interface AuthState {
  user: User | null;
  token: string | null;
  sessionExpiresAt: number | null;
}

interface CredentialsPayload {
  user: User;
  token: string;
  sessionExpiresAt: string;
}

interface AccessTokenPayload {
  token: string;
  sessionExpiresAt: string;
}

const savedExpiry = localStorage.getItem("sessionExpiresAt");

const initialState: AuthState = {
  user: JSON.parse(localStorage.getItem("user") || "null"),
  token: localStorage.getItem("token"),
  sessionExpiresAt: savedExpiry ? Number(savedExpiry) : null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    setCredentials: (state, action: PayloadAction<CredentialsPayload>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;

      state.sessionExpiresAt = new Date(
        action.payload.sessionExpiresAt,
      ).getTime();

      localStorage.setItem("user", JSON.stringify(action.payload.user));

      localStorage.setItem("token", action.payload.token);

      localStorage.setItem("sessionExpiresAt", String(state.sessionExpiresAt));
    },

    setAccessToken: (state, action: PayloadAction<AccessTokenPayload>) => {
      state.token = action.payload.token;

      // Preserve original absolute expiry.
      state.sessionExpiresAt = new Date(
        action.payload.sessionExpiresAt,
      ).getTime();

      localStorage.setItem("token", action.payload.token);

      localStorage.setItem("sessionExpiresAt", String(state.sessionExpiresAt));
    },

    logOut: (state) => {
      state.user = null;
      state.token = null;
      state.sessionExpiresAt = null;

      localStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.removeItem("sessionExpiresAt");
    },

    updateUser: (state, action: PayloadAction<Partial<User>>) => {
      if (!state.user) return;

      state.user = {
        ...state.user,
        ...action.payload,
      };

      localStorage.setItem("user", JSON.stringify(state.user));
    },
  },
});

export const { setCredentials, setAccessToken, logOut, updateUser } =
  authSlice.actions;

export default authSlice.reducer;

export const selectAuth = (state: RootState) => state.auth;
export const selectUser = (state: RootState) => state.auth.user;
export const selectToken = (state: RootState) => state.auth.token;

export const selectIsAuthenticated = (state: RootState) =>
  Boolean(state.auth.token);

export const selectIsAdmin = (state: RootState) =>
  state.auth.user?.role === "admin";
