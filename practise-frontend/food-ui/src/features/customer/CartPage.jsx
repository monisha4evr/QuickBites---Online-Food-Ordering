import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCartDetails,
  updateCartItem,
  deleteCartItem,
  clearCart,
  applyCoupon,
} from "../../api/cartApi";
import "./cart-page.css";

export default function CartPage() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [couponCode, setCouponCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getCartDetails();

      if (data.message === "Cart is empty") {
        setCart(null);
      } else {
        setCart(data);
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        navigate("/auth", { replace: true });
        return;
      }

      setError(err?.response?.data?.error || "Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (itemId, newQuantity) => {
    if (newQuantity <= 0) return;

    try {
      setError("");
      setMessage("");

      const response = await updateCartItem(itemId, {
        quantity: newQuantity,
      });

      await fetchCart();
      window.dispatchEvent(new Event("cartUpdated"));
      setMessage(response.message || "Cart updated successfully");
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to update cart item");
    }
  };

  const handleDeleteItem = async (itemId) => {
    try {
      setError("");
      setMessage("");

      const response = await deleteCartItem(itemId);
      await fetchCart();
      window.dispatchEvent(new Event("cartUpdated"));
      setMessage(response.message || "Item removed from cart");
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to remove item");
    }
  };

  const handleClearCart = async () => {
    try {
      setError("");
      setMessage("");

      const response = await clearCart();
      setCart(null);
      setCouponCode("");
      window.dispatchEvent(new Event("cartUpdated"));
      setMessage(response.message || "Cart cleared successfully");
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to clear cart");
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();

    if (!couponCode.trim()) {
      setError("Please enter coupon code");
      return;
    }

    try {
      setError("");
      setMessage("");

      const response = await applyCoupon({
        code: couponCode.trim(),
      });

      await fetchCart();
      setMessage(response.message || "Coupon applied successfully");
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to apply coupon");
    }
  };

  const handleCheckout = () => {
    navigate("/checkout");
  };

  if (loading) {
    return (
      <div className="cart-page">
        <div className="container">
          <p className="cart-state-text">Loading cart...</p>
        </div>
      </div>
    );
  }

  if (!cart) {
    return (
      <div className="cart-page">
        <div className="container">
          <div className="empty-cart-box">
            <h1>Your Cart is Empty</h1>
            <p>Add delicious food items from your favorite restaurant.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-header">
          <div>
            <h1>My Cart</h1>
            <p>{cart.restaurant_name}</p>
          </div>

          <button className="clear-cart-btn" onClick={handleClearCart}>
            Clear Cart
          </button>
        </div>

        {message ? <div className="cart-alert success-alert">{message}</div> : null}
        {error ? <div className="cart-alert error-alert">{error}</div> : null}

        <div className="cart-layout">
          <div className="cart-items-section">
            {cart.items.map((item) => (
              <article className="cart-item-card" key={item.id}>
                <div className="cart-item-info">
                  <h3>{item.menu_item_name}</h3>
                  <p className="item-price">₹{item.price}</p>
                  <p className="item-total">Total: ₹{item.total_price}</p>
                </div>

                <div className="cart-item-actions">
                  <div className="quantity-box">
                    <button
                      onClick={() =>
                        handleUpdateQuantity(item.id, item.quantity - 1)
                      }
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        handleUpdateQuantity(item.id, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>

                  <button
                    className="remove-btn"
                    onClick={() => handleDeleteItem(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>

          <aside className="cart-summary-card">
            <h2>Order Summary</h2>

            <form className="coupon-form" onSubmit={handleApplyCoupon}>
              <input
                type="text"
                placeholder="Enter coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
              />
              <button type="submit">Apply</button>
            </form>

            <div className="summary-row">
              <span>Total Price</span>
              <span>₹{cart.total_price}</span>
            </div>

            <div className="summary-row">
              <span>Discount</span>
              <span>₹{cart.discount_amount}</span>
            </div>

            <div className="summary-row">
              <span>Delivery Fee</span>
              <span>₹{cart.delivery_fee}</span>
            </div>

            <div className="summary-row total-row">
              <span>Final Total</span>
              <span>₹{cart.final_total}</span>
            </div>

            <button className="checkout-btn" onClick={handleCheckout}>
              Proceed to Checkout
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}