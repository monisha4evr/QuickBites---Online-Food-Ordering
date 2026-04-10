import { useNavigate } from "react-router-dom";
import "./best-food-section.css";

export default function BestFoodSection({ foodItems }) {
  const navigate = useNavigate();

  const handleFoodClick = (item) => {
    const params = new URLSearchParams();
    params.set("search", item.searchKey || item.name);
    navigate(`/customer/restaurants?${params.toString()}`);
  };

  return (
    <section className="best-food-section">
      <div className="container">
        <div className="section-heading">
          <h2>Order our top food options</h2>
          <p>Popular food categories and cravings people search for most</p>
        </div>

        <div className="food-scroll">
          {foodItems.map((item) => (
            <article
              className="food-card"
              key={item.id}
              onClick={() => handleFoodClick(item)}
            >
              <img src={item.image} alt={item.name} />
              <div className="food-card-body">
                <h3>{item.name}</h3>
                <p>{item.description}</p>
                <button type="button" className="food-card-btn">
                  Explore
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}