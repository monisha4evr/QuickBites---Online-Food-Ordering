import { useNavigate } from "react-router-dom";
import "./partner-cta-section.css";

export default function PartnerCTASection() {
  const navigate = useNavigate();

  return (
    <section className="partner-cta-section">
      <div className="container partner-cta">
        <div>
          <h2>Grow your restaurant with us</h2>
          <p>
            Partner with us to reach more customers, increase your orders,
            and grow your business faster.
          </p>
        </div>

        <button
          className="partner-btn"
          onClick={() => navigate("/partner")}
        >
          Become a Partner
        </button>
      </div>
    </section>
  );
}