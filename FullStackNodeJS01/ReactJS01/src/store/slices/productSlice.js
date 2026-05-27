import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  products: [],
  newProducts: [],
  bestSellerProducts: [],
  promotionProducts: [],
  currentProduct: null,
  searchResults: [],
  categoryProducts: [],
  loading: false,
  error: null,
  currentPage: 1,
  totalPages: 1,
  paginationData: {
    total: 0,
    page: 1,
    limit: 6,
    totalPages: 1
  },
  filters: {
    search: '',
    category: '',
    sort: 'newest'
  }
};

const productSlice = createSlice({
  name: 'product',
  initialState,
  reducers: {
    // Fetch all products
    fetchProductsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchProductsSuccess: (state, action) => {
      state.loading = false;
      // Handle both paginated and non-paginated responses
      if (action.payload.products) {
        state.products = action.payload.products;
        state.paginationData = {
          total: action.payload.total || 0,
          page: action.payload.page || 1,
          limit: action.payload.limit || 6,
          totalPages: action.payload.totalPages || 1
        };
      } else {
        state.products = action.payload;
      }
    },
    fetchProductsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Fetch new products
    fetchNewProductsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchNewProductsSuccess: (state, action) => {
      state.loading = false;
      state.newProducts = action.payload;
    },
    fetchNewProductsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Fetch best seller products
    fetchBestSellerStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchBestSellerSuccess: (state, action) => {
      state.loading = false;
      state.bestSellerProducts = action.payload;
    },
    fetchBestSellerFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Fetch promotion products
    fetchPromotionStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchPromotionSuccess: (state, action) => {
      state.loading = false;
      state.promotionProducts = action.payload;
    },
    fetchPromotionFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Fetch product by ID
    fetchProductByIdStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchProductByIdSuccess: (state, action) => {
      state.loading = false;
      state.currentProduct = action.payload;
    },
    fetchProductByIdFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Search and filter products
    searchProductsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    searchProductsSuccess: (state, action) => {
      state.loading = false;
      // Handle both paginated and non-paginated responses
      if (action.payload.products) {
        state.searchResults = action.payload.products;
        state.paginationData = {
          total: action.payload.total || 0,
          page: action.payload.page || 1,
          limit: action.payload.limit || 6,
          totalPages: action.payload.totalPages || 1
        };
      } else {
        state.searchResults = action.payload;
      }
    },
    searchProductsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Get products by category
    fetchCategoryProductsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchCategoryProductsSuccess: (state, action) => {
      state.loading = false;
      state.categoryProducts = action.payload;
    },
    fetchCategoryProductsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Set filters
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },

    // Set pagination
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },

    // Clear current product
    clearCurrentProduct: (state) => {
      state.currentProduct = null;
    }
  }
});

export const {
  fetchProductsStart,
  fetchProductsSuccess,
  fetchProductsFailure,
  fetchNewProductsStart,
  fetchNewProductsSuccess,
  fetchNewProductsFailure,
  fetchBestSellerStart,
  fetchBestSellerSuccess,
  fetchBestSellerFailure,
  fetchPromotionStart,
  fetchPromotionSuccess,
  fetchPromotionFailure,
  fetchProductByIdStart,
  fetchProductByIdSuccess,
  fetchProductByIdFailure,
  searchProductsStart,
  searchProductsSuccess,
  searchProductsFailure,
  fetchCategoryProductsStart,
  fetchCategoryProductsSuccess,
  fetchCategoryProductsFailure,
  setFilters,
  setCurrentPage,
  clearCurrentProduct
} = productSlice.actions;

export default productSlice.reducer;
