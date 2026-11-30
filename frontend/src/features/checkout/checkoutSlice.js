import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const processCheckout = createAsyncThunk(
  'checkout/processCheckout',
  async (productIds, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/checkout', { productIds });
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Checkout failed. Please try again.'
      );
    }
  }
);

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState: {
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    receipt: null,
  },
  reducers: {
    resetCheckout: (state) => {
      state.status = 'idle';
      state.error = null;
      state.receipt = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(processCheckout.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(processCheckout.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.receipt = action.payload;
      })
      .addCase(processCheckout.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export const { resetCheckout } = checkoutSlice.actions;
export default checkoutSlice.reducer;
