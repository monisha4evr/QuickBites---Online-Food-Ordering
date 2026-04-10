import { useNavigate } from "react-router-dom";
import "./cities-section.css";

export default function CitiesSection({ cities = [] }) {
  const navigate = useNavigate();

  const handleCityClick = (city) => {
    const params = new URLSearchParams();
    params.set("location", city);
    navigate(`/customer/restaurants?${params.toString()}`);
  };

  return (
    <section className="cities-section">
      <div className="container">
        <div className="section-heading">
          <h2>Cities with food delivery</h2>
          <p>Serving your cravings across major cities</p>
        </div>

        <div className="cities-grid">
          {cities.length > 0 ? (
            cities.map((city) => (
              <button
                type="button"
                className="city-chip"
                key={city}
                onClick={() => handleCityClick(city)}
              >
                {city}
              </button>
            ))
          ) : (
            <p className="no-cities-text">No cities available right now.</p>
          )}
        </div>
      </div>
    </section>
  );
}