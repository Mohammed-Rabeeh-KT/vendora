import {
  createSlice,
  createAsyncThunk,
  isPending,
  isRejected,
} from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchAdminUsers = createAsyncThunk(
  "admin/fetchUsers",
  async ({ page = 1, limit = 8, search = "" } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (search.trim()) params.append("search", search.trim());
      const { data } = await api.get(`/admin/users?${params.toString()}`);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to load users"
      );
    }
  }
);

export const createAdminUser = createAsyncThunk(
  "admin/createUser",
  async (userData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/admin/users", userData);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to create user"
      );
    }
  }
);

export const updateAdminUser = createAsyncThunk(
  "admin/updateUser",
  async ({ id, userData }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/admin/users/${id}`, userData);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to update user"
      );
    }
  }
);

export const deleteAdminUser = createAsyncThunk(
  "admin/deleteUser",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.delete(`/admin/users/${id}`);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to delete user"
      );
    }
  }
);

export const fetchAdminProducts = createAsyncThunk(
  "admin/fetchProducts",
  async (
    {
      page = 1,
      limit = 8,
      search = "",
      category = "All",
      status = "All",
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        category,
        status,
      });
      if (search.trim()) params.append("search", search.trim());
      const { data } = await api.get(`/admin/products?${params.toString()}`);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to load products"
      );
    }
  }
);

export const updateAdminProduct = createAsyncThunk(
  "admin/updateProduct",
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/admin/products/${id}`, productData);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to update product"
      );
    }
  }
);

export const deleteAdminProduct = createAsyncThunk(
  "admin/deleteProduct",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.delete(`/admin/products/${id}`);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to delete product"
      );
    }
  }
);

const adminSlice = createSlice({
  name: "admin",
  initialState: {
    users: [],
    pagination: {
      page: 1,
      limit: 8,
      total: 0,
      totalPages: 1,
    },
    search: "",
    products: [],
    productPagination: {
      page: 1,
      limit: 8,
      total: 0,
      totalPages: 1,
    },
    productFilters: {
      search: "",
      category: "All",
      status: "All",
    },
    loading: false,
    actionLoading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    setAdminSearch: (state, action) => {
      state.search = action.payload;
      state.pagination.page = 1;
    },
    setAdminPage: (state, action) => {
      state.pagination.page = action.payload;
    },
    setAdminProductFilters: (state, action) => {
      state.productFilters = { ...state.productFilters, ...action.payload };
      state.productPagination.page = 1;
    },
    setAdminProductPage: (state, action) => {
      state.productPagination.page = action.payload;
    },
    clearAdminMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.users;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products;
        state.productPagination = action.payload.pagination;
      })
      .addCase(createAdminUser.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.successMessage = action.payload.message;
      })
      .addCase(updateAdminUser.fulfilled, (state, action) => {
        state.actionLoading = false;
        const idx = state.users.findIndex(
          (u) => u.id === action.payload.user.id
        );
        if (idx !== -1) state.users[idx] = action.payload.user;
        state.successMessage = action.payload.message;
      })
      .addCase(deleteAdminUser.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.users = state.users.filter(
          (u) => u.id !== action.payload.deletedId
        );
        state.pagination.total = Math.max(0, state.pagination.total - 1);
        state.successMessage = action.payload.message;
      })
      .addCase(updateAdminProduct.fulfilled, (state, action) => {
        state.actionLoading = false;
        const idx = state.products.findIndex(
          (p) => p._id === action.payload.product._id
        );
        if (idx !== -1) state.products[idx] = action.payload.product;
        state.successMessage = action.payload.message;
      })
      .addCase(deleteAdminProduct.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.products = state.products.filter(
          (p) => p._id !== action.payload.deletedId
        );
        state.productPagination.total = Math.max(
          0,
          state.productPagination.total - 1
        );
        state.successMessage = action.payload.message;
      })
      .addMatcher(
        isPending(fetchAdminUsers, fetchAdminProducts),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        isRejected(fetchAdminUsers, fetchAdminProducts),
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      )
      .addMatcher(
        isPending(
          createAdminUser,
          updateAdminUser,
          deleteAdminUser,
          updateAdminProduct,
          deleteAdminProduct
        ),
        (state) => {
          state.actionLoading = true;
          state.error = null;
          state.successMessage = null;
        }
      )
      .addMatcher(
        isRejected(
          createAdminUser,
          updateAdminUser,
          deleteAdminUser,
          updateAdminProduct,
          deleteAdminProduct
        ),
        (state, action) => {
          state.actionLoading = false;
          state.error = action.payload;
        }
      );
  },
});

export const {
  setAdminSearch,
  setAdminPage,
  setAdminProductFilters,
  setAdminProductPage,
  clearAdminMessages,
} = adminSlice.actions;
export default adminSlice.reducer;
