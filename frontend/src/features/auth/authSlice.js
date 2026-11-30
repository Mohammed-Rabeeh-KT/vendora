import {
  createSlice,
  createAsyncThunk,
  isPending,
  isRejected,
} from "@reduxjs/toolkit";
import api from "../../api/axios";

const loadSavedUser = () => {
  try {
    const raw = localStorage.getItem("vendora_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem("vendora_user");
    return null;
  }
};

const initialState = {
  user: loadSavedUser(),
  token: localStorage.getItem("vendora_token") || null,
  loading: false,
  error: null,
  successMessage: null,
};

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/auth/login", credentials);
      localStorage.setItem("vendora_token", data.token);
      localStorage.setItem("vendora_user", JSON.stringify(data.user));
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Login failed");
    }
  }
);

export const adminLoginUser = createAsyncThunk(
  "auth/adminLogin",
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/admin/login", credentials);
      localStorage.setItem("vendora_token", data.token);
      localStorage.setItem("vendora_user", JSON.stringify(data.user));
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Admin login failed"
      );
    }
  }
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/auth/register", userData);
      localStorage.setItem("vendora_token", data.token);
      localStorage.setItem("vendora_user", JSON.stringify(data.user));
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Registration failed"
      );
    }
  }
);

export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (profileData, { rejectWithValue }) => {
    try {
      const { data } = await api.put("/auth/profile", profileData);
      localStorage.setItem("vendora_token", data.token);
      localStorage.setItem("vendora_user", JSON.stringify(data.user));
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to update profile"
      );
    }
  }
);

export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  try {
    await api.post("/auth/logout");
  } catch {
    // Clear local session even if server request fails
  } finally {
    localStorage.removeItem("vendora_token");
    localStorage.removeItem("vendora_user");
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.error = null;
      state.successMessage = null;
      localStorage.removeItem("vendora_token");
      localStorage.removeItem("vendora_user");
    },
    setCredentials: (state, action) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
    clearAuthSuccess: (state) => {
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.successMessage =
          action.payload.message || "Logged in successfully!";
      })
      .addCase(adminLoginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.successMessage =
          action.payload.message || "Welcome to Admin Portal!";
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.successMessage =
          action.payload.message || "Account created successfully!";
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.successMessage =
          action.payload.message || "Profile updated successfully!";
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.error = null;
        state.successMessage = "Logged out successfully.";
      })
      .addMatcher(
        isPending(loginUser, adminLoginUser, registerUser, updateProfile),
        (state) => {
          state.loading = true;
          state.error = null;
          state.successMessage = null;
        }
      )
      .addMatcher(
        isRejected(loginUser, adminLoginUser, registerUser, updateProfile),
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  },
});

export const {
  logout,
  setCredentials,
  clearAuthError,
  clearAuthSuccess,
} = authSlice.actions;
export default authSlice.reducer;
