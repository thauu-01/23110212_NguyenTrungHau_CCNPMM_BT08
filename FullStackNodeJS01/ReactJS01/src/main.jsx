import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/global.css'
import './styles/tailwind.css'

import {
  createBrowserRouter,
  RouterProvider,
} from 'react-router-dom'
import RegisterPage from './pages/register.jsx'
import UserPage from './pages/user.jsx'
import HomePage from './pages/home.jsx'
import LoginPage from './pages/login.jsx'
import ProductDetailPage from './pages/product.jsx'
import SearchPage from './pages/search.jsx'
import CategoryPage from './pages/category.jsx'
import CartPage from './pages/cart.jsx'
import CheckoutPage from './pages/checkout.jsx'
import OrderHistoryPage from './pages/orderHistory.jsx'
import AdminPage from './pages/admin.jsx'
import AdminChat from './pages/adminChat.jsx'
import { Provider } from 'react-redux'
import store from './store/store.js'

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <HomePage />
      },
      {
        path: "user",
        element: <UserPage />
      },
      {
        path: "product/:id",
        element: <ProductDetailPage />
      },
      {
        path: "search",
        element: <SearchPage />
      },
      {
        path: "category/:category",
        element: <CategoryPage />
      },
      {
        path: "cart",
        element: <CartPage />
      },
      {
        path: "checkout",
        element: <CheckoutPage />
      },
      {
        path: "orders",
        element: <OrderHistoryPage />
      }
    ]
  },
  {
    path: "login",
    element: <LoginPage />
  },
  {
    path: "register",
    element: <RegisterPage />
  },
  {
    path: "admin",
    element: <AdminPage />
  },
  {
    path: "admin/chat",
    element: <AdminChat />
  }
], {
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true,
    v7_fetcherPersist: true,
    v7_normalizeFormMethod: true,
    v7_partialHydration: true,
    v7_skipActionErrorRevalidation: true,
  }
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <RouterProvider 
      router={router} 
      future={{
        v7_startTransition: true
      }}
    />
  </Provider>,
)
