import {
  createSlice,
  createAsyncThunk,
  isPending,
  isRejected,
} from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (
    {
      category,
      minPrice,
      maxPrice,
      search,
      sort = "newest",
      page = 1,
      limit = 8,
    } = {},
    { rejectWithValue }
  ) => {
    try {
      const params = new URLSearchParams();
      if (category && category !== "All") {
        params.append("category", category);
      }
      if (minPrice) params.append("minPrice", minPrice);
      if (maxPrice) params.append("maxPrice", maxPrice);
      if (search?.trim()) params.append("search", search.trim());
      if (sort) params.append("sort", sort);
      params.append("page", String(page));
      params.append("limit", String(limit));

      const { data } = await api.get(`/products?${params.toString()}`);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch products"
      );
    }
  }
);

export const fetchProductById = createAsyncThunk(
  "products/fetchProductById",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/products/${id}`);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to load product details"
      );
    }
  }
);

export const fetchMyListings = createAsyncThunk(
  "products/fetchMyListings",
  async ({ page = 1, limit = 6, status = "All" } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        status,
      });
      const { data } = await api.get(`/products/my-listings?${params.toString()}`);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to load your listings"
      );
    }
  }
);

export const fetchMyOrders = createAsyncThunk(
  "products/fetchMyOrders",
  async ({ page = 1, limit = 6 } = {}, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      const { data } = await api.get(`/products/my-orders?${params.toString()}`);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to load your orders"
      );
    }
  }
);

export const createProduct = createAsyncThunk(
  "products/createProduct",
  async (productData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/products", productData);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to create listing"
      );
    }
  }
);

export const updateProduct = createAsyncThunk(
  "products/updateProduct",
  async ({ id, productData }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/products/${id}`, productData);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to update listing"
      );
    }
  }
);

const initialState = {
  items: [],
  selectedProduct: null,
  loading: false,
  error: null,
  filters: {
    category: "All",
    minPrice: "",
    maxPrice: "",
    search: "",
    sort: "newest",
  },
  pagination: {
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 1,
  },
  myListings: [],
  myListingsPagination: {
    page: 1,
    limit: 6,
    total: 0,
    totalPages: 1,
  },
  myListingsSummary: {
    totalCount: 0,
    soldCount: 0,
    availableCount: 0,
  },
  myListingsStatus: "All",
  myOrders: [],
  myOrdersPagination: {
    page: 1,
    limit: 6,
    total: 0,
    totalPages: 1,
  },
  myOrdersSummary: {
    totalOrders: 0,
    totalSpent: 0,
  },
};

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.page = 1;
    },
    resetFilters: (state) => {
      state.filters = initialState.filters;
      state.pagination.page = 1;
    },
    setPage: (state, action) => {
      state.pagination.page = action.payload;
    },
    setMyListingsPage: (state, action) => {
      state.myListingsPagination.page = action.payload;
    },
    setMyListingsStatus: (state, action) => {
      state.myListingsStatus = action.payload;
      state.myListingsPagination.page = 1;
    },
    setMyOrdersPage: (state, action) => {
      state.myOrdersPagination.page = action.payload;
    },
    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.products;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchMyListings.fulfilled, (state, action) => {
        state.loading = false;
        state.myListings = action.payload.products;
        state.myListingsPagination = action.payload.pagination;
        state.myListingsSummary = action.payload.summary;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.myOrders = action.payload.products;
        state.myOrdersPagination = action.payload.pagination;
        state.myOrdersSummary = action.payload.summary;
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload);
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.items.findIndex((p) => p._id === action.payload._id);
        if (idx !== -1) state.items[idx] = action.payload;
        state.selectedProduct = action.payload;
      })
      .addMatcher(
        isPending(
          fetchProducts,
          fetchProductById,
          fetchMyListings,
          fetchMyOrders,
          createProduct,
          updateProduct
        ),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        isRejected(
          fetchProducts,
          fetchProductById,
          fetchMyListings,
          fetchMyOrders,
          createProduct,
          updateProduct
        ),
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  },
});

export const {
  setFilters,
  resetFilters,
  setPage,
  setMyListingsPage,
  setMyListingsStatus,
  setMyOrdersPage,
  clearSelectedProduct,
} = productsSlice.actions;
export default productsSlice.reducer;
