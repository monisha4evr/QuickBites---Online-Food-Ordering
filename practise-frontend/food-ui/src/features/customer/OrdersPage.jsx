import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMyOrders } from "../../api/orderApi";
import "./orders-page.css";

export default function OrdersPage() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyOrders();
      setOrders(data);
    } catch (err) {
      if (err?.response?.status === 401) {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        navigate("/auth", { replace: true });
        return;
      }

      setError(err?.response?.data?.error || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (value) => {
  if (!value) return "-";

  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });
};

  if (loading) {
    return (
      <div className="orders-page">
        <div className="container">
          <p className="orders-state-text">Loading orders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-page">
        <div className="container">
          <div className="orders-alert error-alert">{error}</div>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="orders-page">
        <div className="container">
          <div className="orders-empty-box">
            <h1>No Orders Yet</h1>
            <p>You haven’t placed any orders yet.</p>
            <Link to="/customer/restaurants" className="browse-restaurants-btn">
              Browse Restaurants
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="container">
        <div className="orders-header">
          <h1>My Orders</h1>
          <p>Track all your placed orders here</p>
        </div>

        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card-top">
                <div>
                  <h3>{order.restaurant_name}</h3>
                  <p className="order-number">Order #{order.order_number}</p>
                </div>

                <span className={`status-badge status-${order.status}`}>
                  {order.status}
                </span>
              </div>

              <div className="order-meta-grid">
                <div>
                  <span className="meta-label">Final Amount</span>
                  <p>₹{order.final_amount}</p>
                </div>

                <div>
                  <span className="meta-label">Payment</span>
                  <p>{order.payment_method}</p>
                </div>

                <div>
                  <span className="meta-label">Payment Status</span>
                  <p>{order.payment_status}</p>
                </div>

                <div>
                  <span className="meta-label">Placed On</span>
                  <p>{formatDate(order.created_at)}</p>
                </div>
              </div>

              <div className="order-card-footer">
                <Link to={`/orders/${order.id}`} className="view-order-btn">
                  View Details
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}