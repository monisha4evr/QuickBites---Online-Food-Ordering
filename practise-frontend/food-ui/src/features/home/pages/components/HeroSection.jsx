import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./hero-section.css";

export default function HeroSection() {
  const navigate = useNavigate();
  const recognitionRef = useRef(null);

  const [location, setLocation] = useState("");
  const [search, setSearch] = useState("");
  const [isListening, setIsListening] = useState(false);

  const handleSearch = (customSearchValue) => {
    const params = new URLSearchParams();

    if (location.trim()) {
      params.set("location", location.trim());
    }

    const finalSearch = customSearchValue ?? search;

    if (finalSearch.trim()) {
      params.set("search", finalSearch.trim());
    }

    navigate(`/customer/restaurants?${params.toString()}`);
  };

  const handleQuickSearch = (value) => {
    const params = new URLSearchParams();

    if (location.trim()) {
      params.set("location", location.trim());
    }

    params.set("search", value);
    navigate(`/customer/restaurants?${params.toString()}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleSearch();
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
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      // const transcript = event.results[0][0].transcript || "";
      // setSearch(transcript);
      // handleSearch(transcript);
      let transcript="";
      for (let i = 0; i < event.results.length; i++) {
              transcript += event.results[i][0].transcript + " ";
            }
      setSearch(transcript.trim());
      // handleSearch(transcript.trim());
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

  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-top-content">
          <span className="hero-badge">Trusted by food lovers every day</span>

          <h1>Better food for more people</h1>

          <p className="hero-text">
            Order from your favorite restaurants, explore popular dishes,
            and enjoy fresh food delivered to your doorstep.
          </p>
        </div>

        <div className="hero-search-panel">
          <div className="hero-search-grid">
            <div className="search-field">
              <label>Delivery Location</label>
              <input
                type="text"
                placeholder="Enter your location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>

            <div className="search-field search-field-main">
              <label>Search Food or Restaurant</label>
              <div className="search-input-wrap">
                <input
                  type="text"
                  placeholder="Search for biryani, pizza, burger, dosa..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={handleKeyDown}
                />

                <button
                  type="button"
                  className={`voice-btn ${isListening ? "listening" : ""}`}
                  onClick={handleVoiceSearch}
                  title={isListening ? "Stop Voice Search" : "Start Voice Search"}
                >
                  {isListening ? "Listening..." : "🎤 Voice"}
                </button>
              </div>
            </div>

            <div className="search-action">
              <button onClick={() => handleSearch()}>Search</button>
            </div>
          </div>

          <div className="quick-tags">
            <button type="button" onClick={() => handleQuickSearch("biryani")}>
              Biryani
            </button>
            <button type="button" onClick={() => handleQuickSearch("pizza")}>
              Pizza
            </button>
            <button type="button" onClick={() => handleQuickSearch("south indian")}>
              South Indian
            </button>
            <button type="button" onClick={() => handleQuickSearch("cakes")}>
              Cakes
            </button>
          </div>
        </div>

        <div className="hero-image-wrap">
          <img
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80"
            alt="Delicious food platter"
            className="hero-image"
          />
        </div>
      </div>
    </section>
  );
}