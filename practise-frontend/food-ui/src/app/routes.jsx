import { BrowserRouter, Routes, Route } from "react-router-dom";
import MainLayout from "../layouts/MainLayout_old";
import ProtectedRoute from "../components/ProtectedRoute";

import HomePage from "../features/home/pages/HomePage";
import AuthPage from "../features/auth/pages/AuthPage";
import RestaurantsPage from "../features/restaurants/pages/RestaurantsPage";
import PartnerPage from "../features/partner/pages/PartnerPage";
import AdminDashboard from "../features/dashboard/admin/AdminDashboard";
import RestaurantDashboard from "../features/dashboard/restaurant/RestaurantDashboard";
import SetPassword from "../features/SetPassword";
import CustomerRestaurantsPage from "../features/customer/CustomerRestaurantsPage";
import CartPage from "../features/customer/CartPage";
import CustomerRestaurantDetailsPage from "../features/customer/CustomerRestaurantDetailsPage";
import CheckoutPage from "../features/customer/CheckoutPage";
import OrdersPage from "../features/customer/OrdersPage";
import OrderDetailsPage from "../features/customer/OrderDetailsPage";
import AddressPage from "../features/customer/AddressPage";
import ProfilePage from "../features/customer/ProfilePage";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />

        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="restaurants" element={<RestaurantsPage />} />
          <Route path="partner" element={<PartnerPage />} />
          <Route path="admin/dashboard" element={<AdminDashboard />} />
          <Route path="restaurant/dashboard" element={<RestaurantDashboard />} />
         
          <Route path="set-password/:uid/:token" element={<SetPassword />} />

          
          <Route path="customer/restaurants" element={<CustomerRestaurantsPage />} />
          <Route path="customer/restaurants/:id" element={<CustomerRestaurantDetailsPage />} />
          <Route path="/customer/addresses" element={<AddressPage />} />
          <Route path="/customer/profile" element={<ProfilePage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />

            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:id" element={<OrderDetailsPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}