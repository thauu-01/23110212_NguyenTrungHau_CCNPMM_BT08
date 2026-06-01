import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isAuthenticated: false,
  user: {
    email: '',
    name: '',
    role: ''
  },
  access_token: localStorage.getItem('access_token') || null,
  appLoading: true,
  loading: false,
  error: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Login actions
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.access_token = action.payload.access_token;
      localStorage.setItem('access_token', action.payload.access_token);
    },
    loginFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.isAuthenticated = false;
    },

    // Register actions
    registerStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    registerSuccess: (state) => {
      state.loading = false;
      state.error = null;
    },
    registerFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // Logout
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = { email: '', name: '' };
      state.access_token = null;
      localStorage.removeItem('access_token');
    },

    // Set app loading
    setAppLoading: (state, action) => {
      state.appLoading = action.payload;
    },

    // Update user info
    setUserInfo: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },

    // Get account
    getAccountStart: (state) => {
      state.appLoading = true;
    },
    getAccountSuccess: (state, action) => {
      state.appLoading = false;
      state.isAuthenticated = true;
      state.user = action.payload;
    },
    getAccountFailure: (state) => {
      state.appLoading = false;
      state.isAuthenticated = false;
    }
  }
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  registerStart,
  registerSuccess,
  registerFailure,
  logout,
  setAppLoading,
  setUserInfo,
  getAccountStart,
  getAccountSuccess,
  getAccountFailure
} = authSlice.actions;

export default authSlice.reducer;
