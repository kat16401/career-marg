import { useState, useEffect, useRef } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { motion } from "framer-motion";

const CategoryButtons = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);
  const animationRef = useRef(null);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true);
      try {
        const res = await fetch("http://localhost:9000/api/categories/get");
        const result = await res.json();
        if (result.data && result.data.length > 0) {
          setCategories(result.data);
        }
      } catch (err) {
        console.error("Error fetching categories:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Auto-scroll categories
  useEffect(() => {
    if (categories.length <= 1) return;

    const startAnimation = () => {
      cancelAnimationFrame(animationRef.current);

      const container = containerRef.current;
      if (!container) return;

      const startTime = performance.now();
      const duration = 5000; // 5 seconds per slide
      const itemWidth = 150; // Approximate width of each button + gap
      const totalWidth = itemWidth * categories.length;

      const animate = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Calculate scroll position with looping
        const scrollPos = (progress * itemWidth) % totalWidth;
        container.scrollLeft = scrollPos;

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animate);
        } else {
          // When one slide completes, move first item to end and reset scroll
          setCurrentIndex((prev) => (prev + 1) % categories.length);
          container.scrollLeft = 0;
          startAnimation();
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    };

    if (!isDragging) {
      startAnimation();
    }

    return () => cancelAnimationFrame(animationRef.current);
  }, [categories.length, isDragging]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? categories.length - 1 : prev - 1));
    containerRef.current.scrollLeft -= 150;
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % categories.length);
    containerRef.current.scrollLeft += 150;
  };

  // Handle drag interactions
  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-4 mt-6">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="w-32 h-12 bg-gray-200 rounded-full animate-pulse"
          ></div>
        ))}
      </div>
    );
  }

  if (categories.length === 0) return null;

  return (
    <div className="relative w-full mt-6">
      <div className="flex items-center justify-center">
        {/* Left arrow */}
        <button
          onClick={handlePrev}
          className="z-10 p-2 mr-2 text-blue-600 transition-transform bg-white border border-gray-200 rounded-full hover:bg-blue-50 hover:scale-110 disabled:opacity-30"
          disabled={categories.length <= 1}
        >
          <FaChevronLeft className="text-blue-600" />
        </button>

        {/* Carousel container */}
        <div
          ref={containerRef}
          className="flex w-full max-w-4xl gap-4 overflow-x-hidden scrollbar-hide"
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Duplicate items for seamless looping */}
          {[...categories, ...categories].map((category, index) => (
            <motion.div
              key={`${category._id || index}-${Math.random()}`}
              className="flex-shrink-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <button
                className={`flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white rounded-lg whitespace-nowrap transition-all duration-300 ${
                  index % categories.length === currentIndex
                    ? "ring-2 ring-white ring-opacity-50"
                    : ""
                }`}
                style={{
                  background: "linear-gradient(135deg, #2563EB, #4F46E5)",
                  boxShadow: "0 4px 14px rgba(37, 99, 235, 0.2)",
                  minWidth: "120px",
                }}
              >
                <span>{category.name}</span>
                {category.count && (
                  <span className="ml-1 px-2 py-0.5 text-xs bg-white bg-opacity-20 rounded-full">
                    {category.count}
                  </span>
                )}
              </button>
            </motion.div>
          ))}
        </div>

        {/* Right arrow */}
        <button
          onClick={handleNext}
          className="z-10 p-2 ml-2 text-blue-600 transition-transform bg-white border border-gray-200 rounded-full hover:bg-blue-50 hover:scale-110 disabled:opacity-30"
          disabled={categories.length <= 1}
        >
          <FaChevronRight className="text-blue-600" />
        </button>
      </div>

      {/* Dots indicator */}
      {categories.length > 1 && (
        <div className="flex justify-center w-full gap-2 mt-4">
          {categories.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                const container = containerRef.current;
                if (container) {
                  container.scrollLeft = index * 150;
                }
                setCurrentIndex(index);
              }}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex
                  ? "bg-blue-600 w-4"
                  : "bg-gray-300 hover:bg-gray-400"
              }`}
              aria-label={`Go to category ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryButtons;
