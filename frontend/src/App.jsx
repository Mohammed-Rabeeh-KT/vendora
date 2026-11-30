import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";

// Lazy-loaded pages for better performance
const Products = lazy(() => import("./pages/Products"));
const Login = lazy(() => import("./pages/Login"));
const Sell = lazy(() => import("./pages/Sell"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="center-box">Loading Vendora...</div>}>
        <Routes>
          {/* Nested Routes sharing the Navbar Layout */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Products />} />
            <Route path="login" element={<Login />} />
            <Route path="sell" element={<Sell />} />
            <Route path="sell/:id" element={<Sell />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
          </Route>

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
