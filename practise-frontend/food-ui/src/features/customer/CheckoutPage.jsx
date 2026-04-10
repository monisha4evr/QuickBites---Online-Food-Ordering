import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCartDetails } from "../../api/cartApi";
import { createOrderFromCart } from "../../api/orderApi";
import { getAddresses, getDefaultAddress } from "../../api/customerApi";
import "./checkout-page.css";

const formatAddress = (address) => {
  if (!address) return "";

  return [
    address.house_no,
    address.floor_no ? `Floor ${address.floor_no}` : "",
    address.street,
    address.city,
    address.pincode,
  ]
    .filter(Boolean)
    .join(", ");
};

export default function CheckoutPage() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [showManualAddress, setShowManualAddress] = useState(false);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    address: "",
    notes: "",
    payment_method: "cod",
  });

  useEffect(() => {
    loadCheckoutData();
  }, []);

  const loadCheckoutData = async () => {
    try {
      setLoading(true);
      setError("");

      const [cartData, addressList, defaultAddress] = await Promise.all([
        getCartDetails(),
        getAddresses(),
        getDefaultAddress(),
      ]);

      if (cartData.message === "Cart is empty") {
        setCart(null);
      } else {
        setCart(cartData);
      }

      setAddresses(Array.isArray(addressList) ? addressList : []);

      if (defaultAddress && !defaultAddress.message) {
        setSelectedAddressId(defaultAddress.id);
        setFormData((prev) => ({
          ...prev,
          address: formatAddress(defaultAddress),
        }));
      }
    } catch (err) {
      if (err?.response?.status === 401) {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        navigate("/auth", { replace: true });
        return;
      }

      setError(err?.response?.data?.error || "Failed to load checkout details");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddressSelect = (e) => {
    const addressId = e.target.value;
    setSelectedAddressId(addressId);

    if (!addressId) {
      setFormData((prev) => ({
        ...prev,
        address: "",
      }));
      return;
    }

    const selected = addresses.find((item) => String(item.id) === String(addressId));

    setFormData((prev) => ({
      ...prev,
      address: formatAddress(selected),
    }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!formData.address.trim()) {
      setError("Address is required");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      const response = await createOrderFromCart({
        address: formData.address.trim(),
        notes: formData.notes.trim(),
        payment_method: formData.payment_method,
      });
      window.dispatchEvent(new Event("cartUpdated"));
      setMessage(response.message || "Order placed successfully");

      setTimeout(() => {
        navigate("/orders");
      }, 1000);
    } catch (err) {
      if (err?.response?.status === 401) {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        navigate("/auth", { replace: true });
        return;
      }

      setError(err?.response?.data?.error || "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="checkout-page">
        <div className="container">
          <p className="checkout-state-text">Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (!cart) {
    return (
      <div className="checkout-page">
        <div className="container">
          <div className="checkout-empty-box">
            <h1>Your cart is empty</h1>
            <p>Please add items to cart before checkout.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <div className="checkout-header">
          <h1>Checkout</h1>
          <p>Review your order and complete the purchase</p>
        </div>

        {message ? (
          <div className="checkout-alert success-alert">{message}</div>
        ) : null}

        {error ? (
          <div className="checkout-alert error-alert">{error}</div>
        ) : null}

        <div className="checkout-layout">
          <form className="checkout-form-card" onSubmit={handlePlaceOrder}>
            <h2>Delivery Details</h2>

            {addresses.length > 0 ? (
              <div className="form-group">
                <label htmlFor="saved_address">Saved Addresses</label>
                <select
                  id="saved_address"
                  value={selectedAddressId}
                  onChange={handleAddressSelect}
                >
                  <option value="">Select Address</option>
                  {addresses.map((item) => (
                    <option key={item.id} value={item.id}>
                      {formatAddress(item)} {item.is_default ? "(Default)" : ""}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div className="checkout-address-actions">
              <button
                type="button"
                className="checkout-address-btn"
                onClick={() => setShowManualAddress((prev) => !prev)}
              >
                {showManualAddress ? "Hide Manual Address" : "Change Address Manually"}
              </button>

              <button
                type="button"
                className="checkout-address-btn secondary"
                onClick={() => navigate("/customer/addresses")}
              >
                Manage Addresses
              </button>
            </div>

            {showManualAddress || addresses.length === 0 ? (
              <div className="form-group">
                <label htmlFor="address">Delivery Address</label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter full delivery address"
                  rows="5"
                />
              </div>
            ) : (
              <div className="form-group">
                <label>Selected Delivery Address</label>
                <div className="selected-address-preview">
                  {formData.address || "No address selected"}
                </div>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Add delivery notes (optional)"
                rows="4"
              />
            </div>

            <div className="form-group">
              <label htmlFor="payment_method">Payment Method</label>
              <select
                id="payment_method"
                name="payment_method"
                value={formData.payment_method}
                onChange={handleChange}
              >
                <option value="cod">Cash on Delivery</option>
                <option value="online">Online Payment</option>
              </select>
            </div>

            <button
              type="submit"
              className="place-order-btn"
              disabled={submitting}
            >
              {submitting ? "Placing Order..." : "Place Order"}
            </button>
          </form>

          <aside className="checkout-summary-card">
            <h2>Order Summary</h2>

            <div className="summary-restaurant">
              <h3>{cart.restaurant_name}</h3>
            </div>

            <div className="checkout-items-list">
              {cart.items.map((item) => (
                <div className="checkout-item-row" key={item.id}>
                  <div>
                    <p className="item-name">{item.menu_item_name}</p>
                    <p className="item-qty">Qty: {item.quantity}</p>
                  </div>
                  <span>₹{item.total_price}</span>
                </div>
              ))}
            </div>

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
          </aside>
        </div>
      </div>
    </div>
  );
}