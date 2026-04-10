import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  getCustomerRestaurantDetails,
  getCustomerMenuItems,
} from "../../api/customerApi";
import { addToCart } from "../../api/cartApi";
import "./customer-restaurant-details.css";

const FALLBACK_RESTAURANT_IMAGE =
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80";

const FALLBACK_MENU_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80";

export default function CustomerRestaurantDetailsPage() {
  const { id } = useParams();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartMessage, setCartMessage] = useState("");
  const [cartError, setCartError] = useState("");

  useEffect(() => {
    fetchRestaurantPageData();
  }, [id]);

  const fetchRestaurantPageData = async () => {
    try {
      setLoading(true);
      setError("");

      const [restaurantData, menuData] = await Promise.all([
        getCustomerRestaurantDetails(id),
        getCustomerMenuItems(id),
      ]);

      setRestaurant(restaurantData);
      setMenuItems(Array.isArray(menuData) ? menuData : []);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Failed to load restaurant details");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (item) => {
    try {
      setCartMessage("");
      setCartError("");

      const response = await addToCart({
        menu_item: item.id,
        quantity: 1,
      });

      window.dispatchEvent(new Event("cartUpdated"));
      setCartMessage(response.message || "Item added to cart");
    } catch (err) {
      setCartError(err?.response?.data?.error || "Failed to add item to cart");
    }
  };

  if (loading) {
    return (
      <div className="customer-restaurant-details-page">
        <div className="container">
          <p className="state-text">Loading restaurant details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="customer-restaurant-details-page">
        <div className="container">
          <p className="state-text error-text">{error}</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="customer-restaurant-details-page">
        <div className="container">
          <p className="state-text">Restaurant not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="customer-restaurant-details-page">
      <div className="container">
        <section className="restaurant-hero-card">
          <img
            src={restaurant.image_url || restaurant.image || FALLBACK_RESTAURANT_IMAGE}
            alt={restaurant.name}
            className="restaurant-hero-image"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_RESTAURANT_IMAGE;
            }}
          />

          <div className="restaurant-hero-content">
            <span className="restaurant-type-badge">
              {restaurant.is_veg_only ? "Veg Only" : "Veg & Non-Veg"}
            </span>

            <h1>{restaurant.name}</h1>

            <p className="restaurant-meta">
              <span>{restaurant.city}</span>
              <span className="meta-dot">•</span>
              <span>{restaurant.email}</span>
            </p>

            <p className="restaurant-description">
              {restaurant.description ||
                "Fresh meals, delicious taste, and fast delivery from your favorite restaurant."}
            </p>

            <Link to="/cart" className="go-cart-btn">
              Go to Cart
            </Link>
          </div>
        </section>

        {cartMessage ? (
          <div className="cart-feedback success-alert">{cartMessage}</div>
        ) : null}

        {cartError ? (
          <div className="cart-feedback error-alert">{cartError}</div>
        ) : null}

        <section className="menu-section">
          <div className="section-header">
            <h2>Menu Items</h2>
            <p>Explore the dishes available in this restaurant</p>
          </div>

          {menuItems.length === 0 ? (
            <p className="state-text">No menu items available right now.</p>
          ) : (
            <div className="menu-grid compact-menu-grid">
              {menuItems.map((item) => (
                <article className="menu-card compact-menu-card" key={item.id}>
                  <img
                    src={
                      item.menu_image_url ||
                      item.menu_image ||
                      item.category_image_url ||
                      FALLBACK_MENU_IMAGE
                    }
                    alt={item.name}
                    className="menu-card-image compact-menu-image"
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_MENU_IMAGE;
                    }}
                  />

                  <div className="menu-card-content compact-menu-content">
                    <div className="compact-menu-top">
                      <h3>{item.name}</h3>
                      <span className="menu-price">₹{item.price}</span>
                    </div>

                    <div className="menu-category-row compact-category-row">
                      {(item.category_image_url || item.category_image) ? (
                        <img
                          src={item.category_image_url || item.category_image}
                          alt={item.category_name || "Category"}
                          className="menu-category-image"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : null}

                      <p className="menu-category">
                        {item.category_name || "Food Item"}
                      </p>
                    </div>

                    <p className="menu-description compact-menu-description">
                      {item.description || "Tasty and freshly prepared food item."}
                    </p>

                    <button
                      className="add-cart-btn compact-add-cart-btn"
                      onClick={() => handleAddToCart(item)}
                    >
                      Add
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}