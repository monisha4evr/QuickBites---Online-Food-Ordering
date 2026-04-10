import "./highlights-section.css";

export default function HighlightsSection({ highlights }) {
  return (
    <section className="highlights-section">
      <div className="container">
        <div className="section-heading">
          <h2>Why people choose us</h2>
          <p>Everything you need for a smooth food ordering experience</p>
        </div>

        <div className="highlights-grid">
          {highlights.map((item) => (
            <article className="highlight-card" key={item.id}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}