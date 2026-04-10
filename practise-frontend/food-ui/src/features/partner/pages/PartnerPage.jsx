import React, { useState } from "react";
import { createPartnerRequest } from "../../../api/partnerApi.js";

const PartnerPage = () => {
  const [formData, setFormData] = useState({
    owner_name: "",
    email: "",
    mobile:"",
    restaurant_name: "",
    city: "",
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const benefits = [
    {
      title: "Wider Customer Reach",
      text: "Get discovered by more food lovers in your city and grow your restaurant visibility.",
      image:
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Easy Order Management",
      text: "Manage incoming orders smoothly with a simple and structured restaurant workflow.",
      image:
        "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Business Growth",
      text: "Increase sales and build your brand with a strong digital food ordering presence.",
      image:
        "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Fast Onboarding",
      text: "Submit your request in minutes and complete the rest of your profile after approval.",
      image:
        "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=800&q=80",
    },
  ];

  const steps = [
    {
      step: "01",
      title: "Submit Request",
      text: "Fill in basic partner details like owner name, email, restaurant name, and city.",
    },
    {
      step: "02",
      title: "Admin Review",
      text: "Our team reviews your restaurant request and checks the submitted details.",
    },
    {
      step: "03",
      title: "Approval & Email",
      text: "Once approved, you will receive an email with instructions to create your password.",
    },
    {
      step: "04",
      title: "Login & Complete Profile",
      text: "Login to your partner dashboard and add restaurant details, menu, and more.",
    },
  ];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.owner_name.trim()) newErrors.owner_name = "Owner name is required";

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email";
    }

    if(!formData.mobile.trim()){
      newErrors.mobile = "Mobile number is required";
    }else if (!/^\d{10}$/.test(formData.mobile)) {
      newErrors.mobile = "Enter a valid 10 digit mobile number";
    }

    if (!formData.restaurant_name.trim()) {
      newErrors.restaurant_name = "Restaurant name is required";
    }

    if (!formData.city.trim()) {
      newErrors.city = "City is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setErrors((prev) => ({
      ...prev,
      [e.target.name]: "",
    }));

    setMessage("");
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!validateForm()) return;

  try {
    setLoading(true);
    setMessage("");

    const response = await createPartnerRequest(formData);

    if (response.status === 201 || response.status === 200) {
      setMessage("Partner request submitted successfully. We will contact you after review.");

      setFormData({
        owner_name: "",
        email: "",
        mobile:"",
        restaurant_name: "",
        city: "",
      });

      setErrors({});
    }
  } catch (error) {
    console.error("Partner request error:", error);

    if (error.response && error.response.data) {
      const data = error.response.data;

      const backendErrors = {};
      Object.keys(data).forEach((key) => {
        backendErrors[key] = Array.isArray(data[key]) ? data[key][0] : data[key];
      });

      setErrors(backendErrors);
    } else {
      setMessage("Server error. Please try again later.");
    }
  } finally {
    setLoading(false);
  }
};

  return (
    <div style={styles.page}>
      {/* HERO */}
      <section style={styles.heroSection}>
        <div style={styles.heroContent}>
          <span style={styles.badge}>Partner With Us</span>
          <h1 style={styles.heroTitle}>
            Grow your restaurant business with a smarter food ordering platform
          </h1>
          <p style={styles.heroText}>
            Join our partner network and reach more customers, manage orders easily,
            and build your restaurant brand online with confidence.
          </p>

          <div style={styles.heroButtons}>
            <a href="#partner-form" style={styles.primaryBtn}>
              Become a Partner
            </a>
            <a href="#how-it-works" style={styles.secondaryBtn}>
              How it Works
            </a>
          </div>
        </div>

        <div style={styles.heroImageWrap}>
          <img
            src="https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=80"
            alt="Partner with us"
            style={styles.heroImage}
          />
        </div>
      </section>

      {/* WHY PARTNER WITH US */}
      <section style={styles.section}>
        <div style={styles.sectionHead}>
          <h2 style={styles.sectionTitle}>Why Partner With Us?</h2>
          <p style={styles.sectionText}>
            Everything you need to onboard smoothly and start growing your restaurant digitally.
          </p>
        </div>

        <div style={styles.cardGrid}>
          {benefits.map((item, index) => (
            <div key={index} style={styles.card}>
              <img src={item.image} alt={item.title} style={styles.cardImage} />
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>{item.title}</h3>
                <p style={styles.cardText}>{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" style={styles.timelineSection}>
        <div style={styles.sectionHead}>
          <h2 style={styles.sectionTitle}>How It Works</h2>
          <p style={styles.sectionText}>
            A simple step-by-step onboarding process for restaurant partners.
          </p>
        </div>

        <div style={styles.timelineWrap}>
          <div style={styles.timelineLine}></div>

          {steps.map((item, index) => (
            <div key={index} style={styles.timelineItem}>
              <div style={styles.timelineCircle}>{item.step}</div>
              <div style={styles.timelineCard}>
                <h3 style={styles.timelineTitle}>{item.title}</h3>
                <p style={styles.timelineText}>{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FORM SECTION */}
      <section id="partner-form" style={styles.formSection}>
        <div style={styles.formLeft}>
          <span style={styles.badge}>Partner Request</span>
          <h2 style={styles.formTitle}>Start your onboarding with a simple request</h2>
          <p style={styles.formText}>
            Submit your basic details now. Once approved, you can create your password,
            login, and complete the rest of your restaurant profile from your dashboard.
          </p>

          <div style={styles.noteBox}>
            <strong>Note:</strong> Only basic details are required now. Remaining restaurant
            information can be added later after approval.
          </div>

          <img
            src="https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80"
            alt="Restaurant onboarding"
            style={styles.formSideImage}
          />
        </div>

        <div style={styles.formRight}>
          <form onSubmit={handleSubmit} style={styles.formCard}>
            <h3 style={styles.formCardTitle}>Submit Partner Request</h3>

            {message && <p style={styles.successMsg}>{message}</p>}

            <div style={styles.field}>
              <label style={styles.label}>Owner Name</label>
              <input
                type="text"
                name="owner_name"
                value={formData.owner_name}
                onChange={handleChange}
                placeholder="Enter owner name"
                style={styles.input}
              />
              {errors.owner_name && <p style={styles.error}>{errors.owner_name}</p>}
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Email</label>
              <input
                type="text"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
                style={styles.input}
              />
              {errors.email && <p style={styles.error}>{errors.email}</p>}
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Mobile</label>
              <input
                  type="text"
                  name="mobile"
                  value={formData.mobile}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, ""); // remove non-numbers
                    setFormData((prev) => ({
                      ...prev,
                      mobile: value,
                    }));
                    setErrors((prev) => ({
                      ...prev,
                      [e.target.name]: "",
                    }));

                    setMessage("");
                  }}
                  placeholder="Enter Mobile Number"
                  style={styles.input}
                />
              {errors.mobile && <p style={styles.error}>{errors.mobile}</p>}
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Restaurant Name</label>
              <input
                type="text"
                name="restaurant_name"
                value={formData.restaurant_name}
                onChange={handleChange}
                placeholder="Enter restaurant name"
                style={styles.input}
              />
              {errors.restaurant_name && <p style={styles.error}>{errors.restaurant_name}</p>}
            </div>

            <div style={styles.field}>
              <label style={styles.label}>City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Enter city"
                style={styles.input}
              />
              {errors.city && <p style={styles.error}>{errors.city}</p>}
            </div>

            <button type="submit" style={styles.submitBtn} disabled={loading}>
              {loading ? "Submitting..." : "Submit Request"}
            </button>
          </form>
        </div>
      </section>

      {/* CTA */}
      <section style={styles.ctaSection}>
        <div style={styles.ctaBox}>
          <h2 style={styles.ctaTitle}>Bring your restaurant online with us</h2>
          <p style={styles.ctaText}>
            Get started with a simple request today and complete your partner profile after approval.
          </p>
          <a href="#partner-form" style={styles.primaryBtn}>
            Apply Now
          </a>
        </div>
      </section>
    </div>
  );
};

const styles = {
  page: {
    width: "100%",
    background: "#fffaf5",
    color: "#1f2937",
    fontFamily: "Arial, sans-serif",
  },

  heroSection: {
    minHeight: "100vh",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    alignItems: "center",
    gap: "40px",
    padding: "60px 8%",
    background: "linear-gradient(135deg, #fff7ed, #ffedd5)",
  },
  heroContent: {
    maxWidth: "600px",
  },
  badge: {
    display: "inline-block",
    background: "#fed7aa",
    color: "#9a3412",
    padding: "8px 14px",
    borderRadius: "999px",
    fontSize: "14px",
    fontWeight: "700",
    marginBottom: "18px",
  },
  heroTitle: {
    fontSize: "52px",
    lineHeight: "1.15",
    marginBottom: "20px",
    color: "#7c2d12",
  },
  heroText: {
    fontSize: "18px",
    lineHeight: "1.8",
    color: "#4b5563",
    marginBottom: "28px",
  },
  heroButtons: {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
  },
  primaryBtn: {
    background: "#ea580c",
    color: "#fff",
    padding: "14px 24px",
    borderRadius: "12px",
    textDecoration: "none",
    fontWeight: "700",
    display: "inline-block",
  },
  secondaryBtn: {
    background: "#fff",
    color: "#ea580c",
    padding: "14px 24px",
    borderRadius: "12px",
    textDecoration: "none",
    fontWeight: "700",
    border: "1px solid #fdba74",
    display: "inline-block",
  },
  heroImageWrap: {
    width: "100%",
  },
  heroImage: {
    width: "100%",
    height: "620px",
    objectFit: "cover",
    borderRadius: "24px",
    boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
  },

  section: {
    padding: "90px 8%",
    background: "#fff",
  },
  sectionHead: {
    textAlign: "center",
    maxWidth: "700px",
    margin: "0 auto 50px",
  },
  sectionTitle: {
    fontSize: "38px",
    marginBottom: "14px",
    color: "#7c2d12",
  },
  sectionText: {
    fontSize: "17px",
    color: "#6b7280",
    lineHeight: "1.8",
  },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "28px",
  },
  card: {
    background: "#fffaf5",
    borderRadius: "22px",
    overflow: "hidden",
    boxShadow: "0 8px 24px rgba(0,0,0,0.07)",
    border: "1px solid #ffedd5",
  },
  cardImage: {
    width: "100%",
    height: "220px",
    objectFit: "cover",
  },
  cardBody: {
    padding: "22px",
  },
  cardTitle: {
    fontSize: "22px",
    marginBottom: "10px",
    color: "#9a3412",
  },
  cardText: {
    color: "#4b5563",
    lineHeight: "1.7",
    fontSize: "15px",
  },

  timelineSection: {
    padding: "90px 8%",
    background: "#fff7ed",
  },
  timelineWrap: {
    position: "relative",
    maxWidth: "950px",
    margin: "0 auto",
    paddingTop: "20px",
  },
  timelineLine: {
    position: "absolute",
    left: "32px",
    top: "0",
    bottom: "0",
    width: "4px",
    background: "#fdba74",
    borderRadius: "10px",
  },
  timelineItem: {
    position: "relative",
    display: "flex",
    alignItems: "flex-start",
    gap: "22px",
    marginBottom: "34px",
  },
  timelineCircle: {
    minWidth: "64px",
    height: "64px",
    borderRadius: "50%",
    background: "#ea580c",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
    fontSize: "18px",
    zIndex: 2,
    boxShadow: "0 8px 18px rgba(234,88,12,0.25)",
  },
  timelineCard: {
    flex: 1,
    background: "#fff",
    padding: "22px",
    borderRadius: "18px",
    boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
  },
  timelineTitle: {
    fontSize: "22px",
    marginBottom: "8px",
    color: "#9a3412",
  },
  timelineText: {
    color: "#4b5563",
    lineHeight: "1.7",
  },

  formSection: {
    minHeight: "100vh",
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "40px",
    alignItems: "center",
    padding: "80px 8%",
    background: "#fff",
  },
  formLeft: {
    maxWidth: "580px",
  },
  formTitle: {
    fontSize: "40px",
    lineHeight: "1.2",
    marginBottom: "16px",
    color: "#7c2d12",
  },
  formText: {
    fontSize: "17px",
    lineHeight: "1.8",
    color: "#4b5563",
    marginBottom: "20px",
  },
  noteBox: {
    background: "#fff7ed",
    border: "1px solid #fdba74",
    color: "#9a3412",
    padding: "16px",
    borderRadius: "14px",
    lineHeight: "1.7",
    marginBottom: "24px",
  },
  formSideImage: {
    width: "100%",
    height: "320px",
    objectFit: "cover",
    borderRadius: "22px",
    boxShadow: "0 10px 24px rgba(0,0,0,0.08)",
  },
  formRight: {
    width: "100%",
  },
  formCard: {
    background: "#fffaf5",
    padding: "32px",
    borderRadius: "24px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.07)",
    border: "1px solid #ffedd5",
  },
  formCardTitle: {
    fontSize: "28px",
    marginBottom: "22px",
    color: "#9a3412",
  },
  field: {
    marginBottom: "18px",
  },
  label: {
    display: "block",
    marginBottom: "8px",
    fontWeight: "700",
    color: "#374151",
  },
  input: {
    width: "100%",
    padding: "14px 16px",
    borderRadius: "12px",
    border: "1px solid #d1d5db",
    outline: "none",
    fontSize: "15px",
    background: "#fff",
  },
  submitBtn: {
    width: "100%",
    background: "#ea580c",
    color: "#fff",
    border: "none",
    padding: "15px",
    borderRadius: "12px",
    fontWeight: "700",
    fontSize: "16px",
    cursor: "pointer",
    marginTop: "10px",
  },
  error: {
    color: "red",
    fontSize: "14px",
    marginTop: "6px",
  },
  successMsg: {
    background: "#dcfce7",
    color: "#166534",
    padding: "12px",
    borderRadius: "10px",
    marginBottom: "16px",
    lineHeight: "1.6",
  },

  ctaSection: {
    padding: "80px 8%",
    background: "linear-gradient(135deg, #7c2d12, #ea580c)",
  },
  ctaBox: {
    maxWidth: "900px",
    margin: "0 auto",
    textAlign: "center",
    color: "#fff",
  },
  ctaTitle: {
    fontSize: "42px",
    marginBottom: "14px",
  },
  ctaText: {
    fontSize: "18px",
    lineHeight: "1.8",
    marginBottom: "24px",
    color: "#ffedd5",
  },
};

export default PartnerPage;