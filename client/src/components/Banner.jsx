import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";

const Banner = () => {
  const navigate = useNavigate();

  return (
    <div className="relative w-full overflow-hidden">
      {/* Background Image */}
      <img
        src={assets.main_banner_bg}
        alt="banner"
        className="w-full object-cover aspect-video md:aspect-auto md:h-96"
      />

      {/* Shop Now Button Positioned on Banner */}
      <div className="absolute inset-0 flex items-end justify-start pb-8 md:pb-12">
        <div className="ml-6 md:ml-12">
          <button
            onClick={() => navigate("/products")}
            className="px-8 md:px-12 py-3 md:py-4 bg-orange-400 hover:bg-orange-500 text-white font-bold text-base md:text-lg rounded transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            SHOP NOW
          </button>
        </div>
      </div>
    </div>
  );
};

export default Banner;
