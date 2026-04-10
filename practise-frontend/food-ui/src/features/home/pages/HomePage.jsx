import "./home.css";
import HeroSection from "./components/HeroSection";
import BestFoodSection from "./components/BestFoodSection";
import HighlightsSection from "./components/HighlightsSection";
import CitiesSection from "./components/CitiesSection";
import PartnerCTASection from "./components/PartnerCTASection";

const topFoodOptions = [
  {
    id: 1,
    name: "Biryani",
    description: "Hot and flavorful meals from nearby restaurants",
    image:
      "https://images.unsplash.com/photo-1701579231378-b2f522072b44?auto=format&fit=crop&w=800&q=80",
    searchKey: "biryani",
  },
  {
    id: 2,
    name: "Pizza",
    description: "Cheesy and loaded favorites for every craving",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
    searchKey: "pizza",
  },
  {
    id: 3,
    name: "Burger",
    description: "Crispy, juicy, and perfectly stacked choices",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    searchKey: "burger",
  },
  {
    id: 4,
    name: "Dosa",
    description: "Classic South Indian delights loved by everyone",
    image:
      "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80",
    searchKey: "dosa",
  },
  {
    id: 5,
    name: "Shawarma",
    description: "Wrapped with rich flavors and creamy sauces",
    image:
      "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=80",
    searchKey: "shawarma",
  },
  {
    id: 6,
    name: "Fried Rice",
    description: "Freshly tossed rice dishes for quick hunger fixes",
    image:
      "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80",
    searchKey: "fried rice",
  },
];

const cities = [
  "Chennai",
  "Bangalore",
  "Hyderabad",
  "Mumbai",
  "Delhi",
  "Pune",
  "Coimbatore",
  "Madurai",
];

const highlights = [
  {
    id: 1,
    title: "Fast Delivery",
    text: "Get your favorite food delivered quickly and safely.",
  },
  {
    id: 2,
    title: "Best Restaurants",
    text: "Discover top-rated restaurants and trusted food brands.",
  },
  {
    id: 3,
    title: "Easy Ordering",
    text: "Search, select, and order in just a few simple steps.",
  },
  {
    id: 4,
    title: "More Choices",
    text: "Explore biryani, pizza, dosa, burgers, desserts, and more.",
  },
];

export default function HomePage() {
  return (
    <div className="home-page">
      <HeroSection />
      <BestFoodSection foodItems={topFoodOptions} />
      <HighlightsSection highlights={highlights} />
      <CitiesSection cities={cities} />
      <PartnerCTASection />
    </div>
  );
}