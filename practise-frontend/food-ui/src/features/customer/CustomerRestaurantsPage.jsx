import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  getCustomerRestaurants,
  getCustomerMenuItems,
} from "../../api/customerApi";
import "./customer-restaurants.css";

const FALLBACK_RESTAURANT_IMAGE =
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80";

export default function CustomerRestaurantsPage() {
  const location = useLocation();
  const recognitionRef = useRef(null);

  const queryParams = new URLSearchParams(location.search);
  const initialLocation = queryParams.get("location") || "";
  const initialSearch = queryParams.get("search") || "";

  const [enrichedRestaurants, setEnrichedRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuLoading, setMenuLoading] = useState(true);
  const [error, setError] = useState("");

  const [locationInput, setLocationInput] = useState(initialLocation);
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    fetchRestaurantsWithMenus();
  }, []);

  const fetchRestaurantsWithMenus = async () => {
    try {
      setLoading(true);
      setMenuLoading(true);
      setError("");

      const restaurantData = await getCustomerRestaurants();
      const restaurantList = Array.isArray(restaurantData) ? restaurantData : [];

      const enrichedData = await Promise.all(
        restaurantList.map(async (restaurant) => {
          try {
            const menuItems = await getCustomerMenuItems(restaurant.id);
            const safeMenuItems = Array.isArray(menuItems) ? menuItems : [];

            const menuItemNames = safeMenuItems
              .map((item) => item?.name || "")
              .join(" ")
              .toLowerCase();

            const categoryNames = safeMenuItems
              .map((item) => item?.category_name || "")
              .join(" ")
              .toLowerCase();

            return {
              ...restaurant,
              menuSearchText: menuItemNames,
              categorySearchText: categoryNames,
            };
          } catch (menuErr) {
            return {
              ...restaurant,
              menuSearchText: "",
              categorySearchText: "",
            };
          }
        })
      );

      setEnrichedRestaurants(enrichedData);
    } catch (err) {
      setError(
        err?.response?.data?.error || err?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
      setMenuLoading(false);
    }
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice search is not supported in this browser.");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }

      setSearchInput(transcript.trim());
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const filteredRestaurants = useMemo(() => {
    return enrichedRestaurants.filter((restaurant) => {
      const restaurantName = (restaurant.name || "").toLowerCase();
      const restaurantCity = (restaurant.city || "").toLowerCase();
      const restaurantDescription = (restaurant.description || "").toLowerCase();
      const menuSearchText = (restaurant.menuSearchText || "").toLowerCase();
      const categorySearchText = (restaurant.categorySearchText || "").toLowerCase();

      const locationMatch = locationInput.trim()
        ? restaurantCity.includes(locationInput.toLowerCase().trim())
        : true;

      const searchValue = searchInput.toLowerCase().trim();

      const searchMatch = searchValue
        ? restaurantName.includes(searchValue) ||
          restaurantCity.includes(searchValue) ||
          restaurantDescription.includes(searchValue) ||
          menuSearchText.includes(searchValue) ||
          categorySearchText.includes(searchValue)
        : true;

      return locationMatch && searchMatch;
    });
  }, [enrichedRestaurants, locationInput, searchInput]);

  if (loading) {
    return (
      <div className="customer-restaurants-page">
        <div className="container">
          <p className="state-text">Loading restaurants...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="customer-restaurants-page">
        <div className="container">
          <p className="state-text error-text">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="customer-restaurants-page">
      <div className="container">
        <div className="page-header">
          <h1>Browse Restaurants</h1>
          <p>
            Search restaurants by location, dish name, menu item, or category
          </p>
        </div>

        <div className="restaurant-search-panel">
          <div className="restaurant-search-grid">
            <div className="restaurant-search-field">
              <label>Location</label>
              <input
                type="text"
                placeholder="Search by city"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
              />
            </div>

            <div className="restaurant-search-field restaurant-search-main">
              <label>Restaurant / Menu Item / Category</label>
              <div className="restaurant-search-input-wrap">
                <input
                  type="text"
                  placeholder="Try biryani, pizza, dosa, burger..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />

                <button
                  type="button"
                  className={`restaurant-voice-btn ${isListening ? "listening" : ""}`}
                  onClick={handleVoiceSearch}
                >
                  {isListening ? "Listening..." : "🎤 Voice"}
                </button>
              </div>
            </div>
          </div>

          {(locationInput || searchInput) && (
            <div className="active-filters">
              {locationInput && (
                <span className="filter-chip">Location: {locationInput}</span>
              )}
              {searchInput && (
                <span className="filter-chip">Search: {searchInput}</span>
              )}
            </div>
          )}

          {menuLoading ? (
            <p className="menu-index-note">
              Preparing menu item and category search...
            </p>
          ) : (
            <p className="menu-index-note">
              Voice search and text search work for restaurant name, city, menu item,
              and category.
            </p>
          )}
        </div>

        {filteredRestaurants.length === 0 ? (
          <p className="state-text">No matching restaurants found.</p>
        ) : (
          <div className="restaurant-grid">
            {filteredRestaurants.map((restaurant) => (
              <div className="restaurant-card" key={restaurant.id}>
                <img
                  src={restaurant.image || FALLBACK_RESTAURANT_IMAGE}
                  alt={restaurant.name}
                  className="restaurant-card-image"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_RESTAURANT_IMAGE;
                  }}
                />

                <div className="restaurant-card-body">
                  <div className="restaurant-card-top">
                    <h3>{restaurant.name}</h3>

                    <span className="restaurant-badge">
                      {restaurant.is_veg_only ? "Veg Only" : "Veg & Non-Veg"}
                    </span>
                  </div>

                  <p className="restaurant-city">{restaurant.city}</p>

                  <p className="restaurant-description">
                    {restaurant.description ||
                      "Fresh food, quick delivery, and great taste from your favorite restaurant."}
                  </p>

                  <Link
                    to={`/customer/restaurants/${restaurant.id}`}
                    className="view-menu-btn"
                  >
                    View Menu
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}