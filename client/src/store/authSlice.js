import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api } from "../services/api";

// Fetch the logged-in user using the HTTP-only session cookie
export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/api/auth/me");
      return response.data?.user || null;
    } catch (error) {
      if (error.response?.status === 401) {
        return rejectWithValue(null);
      }
      return rejectWithValue(
        error.response?.data?.message || "Unable to verify session."
      );
    }
  }
);

// Verify Google ID token on the backend and store the returned profile
export const loginWithGoogle = createAsyncThunk(
  "auth/loginWithGoogle",
  async (credential, { rejectWithValue }) => {
    try {
      const loginResponse = await api.post("/api/auth/google", { credential });

      try {
        const meResponse = await api.get("/api/auth/me");
        if (meResponse.data?.user) {
          return meResponse.data.user;
        }
      } catch {
        // Fall back to user object returned by Google auth response
      }

      return loginResponse.data?.user || null;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Authentication failed. Please try again."
      );
    }
  }
);

export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  try {
    await api.post("/api/auth/logout", {});
  } catch {
    // Clear local session state regardless of network result
  }
  return null;
});

const initialState = {
  userData: null,
  loading: true,
  authLoading: false,
  initialized: false,
  authModalOpen: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    openAuthModal(state) {
      state.authModalOpen = true;
      state.error = null;
    },
    closeAuthModal(state) {
      state.authModalOpen = false;
      state.error = null;
    },
    setUserData(state, action) {
      state.userData = action.payload;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.userData = action.payload;
        state.loading = false;
        state.initialized = true;
        state.error = null;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.userData = null;
        state.loading = false;
        state.initialized = true;
        state.error = action.payload || null;
      })
      .addCase(loginWithGoogle.pending, (state) => {
        state.authLoading = true;
        state.error = null;
      })
      .addCase(loginWithGoogle.fulfilled, (state, action) => {
        state.userData = action.payload;
        state.authLoading = false;
        state.initialized = true;
        state.authModalOpen = false;
        state.error = null;
      })
      .addCase(loginWithGoogle.rejected, (state, action) => {
        state.authLoading = false;
        state.error = action.payload || "Authentication failed.";
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.userData = null;
        state.authModalOpen = false;
        state.error = null;
      });
  },
});

export const { openAuthModal, closeAuthModal, setUserData, clearAuthError } =
  authSlice.actions;

export default authSlice.reducer;
