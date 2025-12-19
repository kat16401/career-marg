import { useNavigate } from "react-router-dom";
import { useLogout } from "../hooks/useAuth";
import { useState, useEffect } from "react";
import { FaBars, FaTimes, FaUser, FaSignOutAlt } from "react-icons/fa";

const Navbar = () => {
  const navigate = useNavigate();
  const { mutate: logout } = useLogout();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isAuthenticated = !!localStorage.getItem("token");

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLoginClick = () => {
    navigate("/login");
  };

  const handleLogout = () => {
    logout();
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleCVBuilderClick = () => {
    navigate("/user/cv-bulder");
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-white shadow-md py-3" : "bg-transparent py-4"
      }`}
    >
      <div className="container px-4 mx-auto">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div onClick={() => navigate("/")} className="cursor-pointer">
            <h1 className="text-2xl font-bold">
              <span
                className={`text-blue-600 transition-colors ${
                  !scrolled && "text-blue-400"
                }`}
              >
                Career
              </span>
              <span
                className={`transition-colors ${
                  scrolled ? "text-gray-800" : "text-white"
                }`}
              >
                Marg
              </span>
            </h1>
          </div>

          {/* Desktop Navigation */}
          <div className="items-center hidden space-x-8 md:flex">
            {/* Auth Buttons */}
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => navigate("/dashboard")}
                    className={`flex items-center px-4 py-2 font-medium rounded-full transition-colors ${
                      scrolled
                        ? "text-blue-700 border border-blue-700 hover:bg-blue-50"
                        : "text-white border border-white hover:bg-white hover:bg-opacity-10"
                    }`}
                  >
                    <FaUser className="mr-2" /> Dashboard
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex items-center px-4 py-2 font-medium text-white transition-colors bg-red-600 rounded-full hover:bg-red-700"
                  >
                    <FaSignOutAlt className="mr-2" /> Logout
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => navigate("/signup")}
                    className={`px-5 py-2 font-medium rounded-full transition-colors ${
                      scrolled
                        ? "text-blue-700 border border-blue-700 hover:bg-blue-50"
                        : "text-white border border-white hover:bg-white hover:bg-opacity-10"
                    }`}
                  >
                    Sign Up
                  </button>
                  <button
                    onClick={handleLoginClick}
                    className="px-5 py-2 font-medium text-white transition-colors bg-blue-600 rounded-full hover:bg-blue-700"
                  >
                    Login
                  </button>
                  <button
                    onClick={handleCVBuilderClick}
                    className="px-5 py-2 font-medium text-white transition-colors bg-blue-600 rounded-full hover:bg-blue-700"
                  >
                    CV Builder
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className={`p-2 rounded-md transition-colors ${
                scrolled
                  ? "text-gray-700 hover:bg-gray-100"
                  : "text-white hover:bg-white hover:bg-opacity-10"
              }`}
            >
              {mobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="bg-white shadow-lg md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {isAuthenticated ? (
              <>
                <a
                  href="/dashboard"
                  className="block px-3 py-2 text-base font-medium text-gray-700 rounded-md hover:text-blue-600 hover:bg-blue-50"
                >
                  <FaUser className="inline mr-2" /> Dashboard
                </a>
                <button
                  onClick={handleLogout}
                  className="block w-full px-3 py-2 text-base font-medium text-left text-red-600 rounded-md hover:bg-red-50"
                >
                  <FaSignOutAlt className="inline mr-2" /> Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() => navigate("/signup")}
                  className="px-4 py-2 font-medium text-center text-blue-700 border border-blue-600 rounded-md hover:bg-blue-50"
                >
                  Sign Up
                </button>
                <button
                  onClick={handleLoginClick}
                  className="px-4 py-2 font-medium text-center text-white bg-blue-600 rounded-md hover:bg-blue-700"
                >
                  Login
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
