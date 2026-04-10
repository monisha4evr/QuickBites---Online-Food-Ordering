import "../partner.css";
import { useForm } from "react-hook-form";
import { createPartner } from "../../../api/partnerApi";

export default function PartnerPage() {
  const { register, handleSubmit, reset } = useForm();

  const onSubmit = async (data) => {
  try {
    await createPartner(data);
    alert("Partner registered successfully!");
    reset();
  } catch (error) {
    console.error(error);
    alert("Something went wrong!");
  }
};

  return (
    <div className="partner-page">
      <div className="partner-hero-image">
        <div className="container">
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80"
            alt="Restaurant kitchen"
          />
        </div>
      </div>
      {/* HERO */}
      <section className="partner-hero">
        <div className="container">
          <h1>Grow your restaurant with us</h1>
          <p>
            Join our platform to reach more customers, increase orders, and grow
            your business faster.
          </p>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="partner-benefits">
        <div className="container">
          <h2>Why partner with us?</h2>

          <div className="benefits-grid">
            <div className="benefit-card">
              <h3>More Orders</h3>
              <p>Reach thousands of hungry customers daily.</p>
            </div>

            <div className="benefit-card">
              <h3>Fast Payments</h3>
              <p>Get your earnings quickly and securely.</p>
            </div>

            <div className="benefit-card">
              <h3>Easy Setup</h3>
              <p>Get started in minutes with simple onboarding.</p>
            </div>

            <div className="benefit-card">
              <h3>Business Growth</h3>
              <p>Scale your restaurant with our platform.</p>
            </div>
          </div>
        </div>
      </section>

      {/* STEPS */}
      <section className="partner-steps">
        <div className="container">
          <h2>How it works</h2>

          <div className="steps-grid">
            <div className="step-card">
              <h3>1. Register</h3>
              <p>Fill out the partner form below.</p>
            </div>

            <div className="step-card">
              <h3>2. Verify</h3>
              <p>We verify your details quickly.</p>
            </div>

            <div className="step-card">
              <h3>3. Go Live</h3>
              <p>Start receiving orders instantly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* FORM */}
      <section className="partner-form-section">
        <div className="container">
          <h2>Register your restaurant</h2>

          <form className="partner-form mb-10px" onSubmit={handleSubmit(onSubmit)}>
            <div className="input-group">
              <input type="text" required {...register("restaurant_name")} />
              <label>Restaurant Name</label>
            </div>

            <div className="input-group">
              <input type="text" required {...register("owner_name")} />
              <label>Owner Name</label>
            </div>

            <div className="input-group">
              <input type="email" required {...register("email")} />
              <label>Email</label>
            </div>

            <div className="input-group">
              <input type="tel" required {...register("phone")} />
              <label>Phone Number</label>
            </div>

            <div className="input-group">
              <input type="text" required {...register("city")} />
              <label>City</label>
            </div>

            <button type="submit">Submit</button>
          </form>
        </div>
      </section>
    </div>
  );
}