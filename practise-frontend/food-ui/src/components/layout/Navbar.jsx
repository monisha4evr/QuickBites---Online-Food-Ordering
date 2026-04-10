import { Link, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import logo from "../../assets/images/logo.jpg";
import "./navbar.css";
import api from "../../api/axios";

export default function Navbar() {
  const navigate = useNavigate();

  const [authState, setAuthState] = useState({
    token: localStorage.getItem("access"),
    user: JSON.parse(localStorage.getItem("user") || "null"),
  });

  const [cartCount, setCartCount] = useState(0);

  const syncAuthState = () => {
    setAuthState({
      token: localStorage.getItem("access"),
      user: JSON.parse(localStorage.getItem("user") || "null"),
    });
  };

  const fetchCartCount = async () => {
    try {
      const token = localStorage.getItem("access");

      if (!token) {
        setCartCount(0);
        return;
      }

      const response = await api.get("cart/");
      const items = response.data?.items || [];

      setCartCount(items.length);
    } catch (error) {
      setCartCount(0);
      console.error("Cart count error:", error);
    }
  };

  useEffect(() => {
    syncAuthState();
    fetchCartCount();

    const handleAuthChanged = () => {
      syncAuthState();
      fetchCartCount();
    };

    const handleCartUpdated = () => {
      fetchCartCount();
    };

    window.addEventListener("authChanged", handleAuthChanged);
    window.addEventListener("cartUpdated", handleCartUpdated);

    return () => {
      window.removeEventListener("authChanged", handleAuthChanged);
      window.removeEventListener("cartUpdated", handleCartUpdated);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");

    setCartCount(0);
    setAuthState({
      token: null,
      user: null,
    });

    window.dispatchEvent(new Event("authChanged"));
    navigate("/");
  };

  const activeStyle = ({ isActive }) => ({
    color: isActive ? "#f97316" : "#1f2937",
    fontWeight: isActive ? 700 : 500,
    textDecoration: "none",
  });

  const { token, user } = authState;

  const isCustomer = !!token && user?.role === "customer";
  const isRestaurantOwner = !!token && user?.role === "restaurant_owner";
  const isAdmin = !!token && user?.role === "admin";

  return (
    <header className="site-header">
      <div className="container nav-container">
        <Link to="/" className="brand">
          <img src={logo} alt="logo" className="logo-img" />
          <span className="brand-text">QuickBites</span>
        </Link>

        <nav className="nav-links">
          {!token && (
            <>
              <NavLink to="/partner" style={activeStyle}>
                Partner With Us
              </NavLink>

              <NavLink to="/auth" className="login-btn">
                Login
              </NavLink>
            </>
          )}

          {isCustomer && (
            <>
              <NavLink to="/customer/profile" style={activeStyle}>
                Profile
              </NavLink>

              <NavLink to="/customer/restaurants" style={activeStyle}>
                Restaurants
              </NavLink>

              <NavLink to="/customer/addresses" style={activeStyle}>
                Addresses
              </NavLink>

              <NavLink to="/orders" style={activeStyle}>
                My Orders
              </NavLink>

              <NavLink to="/cart" style={activeStyle} className="cart-link">
                Cart
                {cartCount > 0 && (
                  <span className="cart-badge">{cartCount}</span>
                )}
              </NavLink>

              <span className="nav-user-name">
                Hi, {user?.name || "Customer"}
              </span>

              <button type="button" className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}

          {isRestaurantOwner && (
            <>
              <NavLink to="/restaurant/dashboard" style={activeStyle}>
                Dashboard
              </NavLink>

              <span className="nav-user-name">
                Hi, {user?.name || "Owner"}
              </span>

              <button type="button" className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}

          {isAdmin && (
            <>
              <NavLink to="/admin/dashboard" style={activeStyle}>
                Admin Dashboard
              </NavLink>

              <span className="nav-user-name">
                Hi, {user?.name || "Admin"}
              </span>

              <button type="button" className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}