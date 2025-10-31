import { useState, useEffect } from "react";
import { FaSearch } from "react-icons/fa";

const SearchBar = ({ onSearch }) => {
  const [input, setInput] = useState("");
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    // Debounce search to avoid too many searches while typing
    const handler = setTimeout(() => {
      onSearch(input);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [input, onSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(input);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative flex flex-col md:flex-row items-center w-full max-w-6xl mx-auto bg-white rounded-xl shadow-xl transition-all ${
        focused ? "shadow-blue-100" : ""
      }`}
    >
      {/* Job Title Search */}
      <div className="relative flex-1 w-full">
        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
          <FaSearch className="text-gray-400" />
        </div>
        <input
          type="text"
          placeholder="Job title, keywords, or company"
          className="w-full py-4 pl-12 pr-3 text-gray-700 bg-transparent border-0 rounded-l-xl focus:ring-2 focus:ring-blue-400 focus:outline-none"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </div>

      {/* Divider */}
      <div className="hidden w-px h-8 bg-gray-200 md:block"></div>

      {/* Search Button */}
      <button
        type="submit"
        className="w-full px-8 py-4 font-medium text-white transition-colors bg-blue-600 md:w-auto rounded-b-xl md:rounded-l-none md:rounded-r-xl hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
      >
        Search
      </button>
    </form>
  );
};

export default SearchBar;
