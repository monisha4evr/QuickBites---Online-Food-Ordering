import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getOrderDetails } from "../../api/orderApi";
import "./order-details-page.css";

export default function OrderDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrderDetails();
  }, [id]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getOrderDetails(id);
      setOrder(data);
    } catch (err) {
      if (err?.response?.status === 401) {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        navigate("/auth", { replace: true });
        return;
      }

      setError(err?.response?.data?.error || "Failed to load order details");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  if (loading) {
    return (
      <div className="order-details-page">
        <div className="container">
          <p className="order-details-state-text">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="order-details-page">
        <div className="container">
          <div className="order-details-alert error-alert">{error}</div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="order-details-page">
        <div className="container">
          <p className="order-details-state-text">Order not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="order-details-page">
      <div className="container">
        <div className="order-details-header">
          <div>
            <h1>Order Details</h1>
            <p>Order #{order.order_number}</p>
          </div>

          <Link to="/orders" className="back-orders-btn">
            Back to Orders
          </Link>
        </div>

        <div className="order-details-layout">
          <section className="order-info-card">
            <h2>Order Summary</h2>

            <div className="details-grid">
              <div>
                <span className="details-label">Restaurant</span>
                <p>{order.restaurant_name}</p>
              </div>

              <div>
                <span className="details-label">Status</span>
                <p className="capitalize-text">{order.status}</p>
              </div>

              <div>
                <span className="details-label">Payment Method</span>
                <p>{order.payment_method}</p>
              </div>

              <div>
                <span className="details-label">Payment Status</span>
                <p className="capitalize-text">{order.payment_status}</p>
              </div>

              <div>
                <span className="details-label">Placed On</span>
                <p>{formatDate(order.created_at)}</p>
              </div>

              <div>
                <span className="details-label">Coupon</span>
                <p>{order.coupon_code || "-"}</p>
              </div>
            </div>

            <div className="address-box">
              <span className="details-label">Delivery Address</span>
              <p>{order.address || "-"}</p>
            </div>

            <div className="address-box">
              <span className="details-label">Notes</span>
              <p>{order.notes || "-"}</p>
            </div>
          </section>

          <aside className="order-items-card">
            <h2>Items</h2>

            <div className="order-items-list">
              {order.items.map((item) => (
                <div className="order-item-row" key={item.id}>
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
              <span>₹{order.total_price}</span>
            </div>

            <div className="summary-row">
              <span>Discount</span>
              <span>₹{order.discount_amount}</span>
            </div>

            <div className="summary-row">
              <span>Delivery Fee</span>
              <span>₹{order.delivery_fee}</span>
            </div>

            <div className="summary-row total-row">
              <span>Final Total</span>
              <span>₹{order.final_amount}</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}