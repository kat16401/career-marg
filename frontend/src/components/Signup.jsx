import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useSignup } from "../hooks/useAuth";
import axios from "axios";

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "jobseeker",
    interests: [],
  });

  const [categories, setCategories] = useState([]);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const { mutate: signupUser, isLoading } = useSignup();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(
          "http://localhost:9000/api/categories/get"
        );

        const fetchedCategories = Array.isArray(response.data)
          ? response.data
          : response.data.data;

        if (Array.isArray(fetchedCategories)) {
          setCategories(fetchedCategories);
        } else {
          toast.error("Invalid categories format received");
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
        toast.error("Failed to load categories");
      }
    };

    fetchCategories();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.interests.length === 0) {
      toast.error("Please select at least one category of interest");
      return;
    }

    signupUser(formData, {
      onSuccess: (data) => {
        toast.success(`${data.user.name} successfully created`);
        navigate("/login");
      },
      onError: (error) => {
        console.error("Signup error:", error);
        toast.error(error?.response?.data?.message);
      },
    });
  };

  const getPasswordStrength = () => {
    let strength = 0;
    if (formData.password.length >= 6) strength++;
    if (/[A-Z]/.test(formData.password)) strength++;
    if (/[a-z]/.test(formData.password)) strength++;
    if (/[0-9]/.test(formData.password)) strength++;
    if (/[^A-Za-z0-9]/.test(formData.password)) strength++;
    return strength;
  };

  const toggleCategory = (categoryId) => {
    setFormData((prev) => {
      const newInterests = prev.interests.includes(categoryId)
        ? prev.interests.filter((id) => id !== categoryId)
        : [...prev.interests, categoryId];
      return { ...prev, interests: newInterests };
    });
  };

  const getStrengthColor = (level) => {
    const colors = {
      1: "bg-red-500",
      2: "bg-orange-500",
      3: "bg-yellow-500",
      4: "bg-blue-500",
      5: "bg-green-500",
    };
    return colors[level] || "bg-gray-200";
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="w-full max-w-md">
        <div className="overflow-hidden bg-white shadow-lg rounded-xl">
          <div className="px-8 pt-8 pb-6">
            <h1 className="mb-6 text-2xl font-bold text-center text-gray-800">
              Create Your Account
            </h1>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div className="space-y-2">
                <label
                  htmlFor="name"
                  className="text-sm font-medium text-gray-700"
                >
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-3 transition-colors border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="text-sm font-medium text-gray-700"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-4 py-3 transition-colors border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-gray-700"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full px-4 py-3 transition-colors border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  required
                />
              </div>

              {/* Password Strength */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    Password strength
                  </span>
                  <span className="text-xs font-medium text-gray-700">
                    {getPasswordStrength() === 0 && "Too weak"}
                    {getPasswordStrength() === 1 && "Weak"}
                    {getPasswordStrength() === 2 && "Fair"}
                    {getPasswordStrength() === 3 && "Good"}
                    {getPasswordStrength() === 4 && "Strong"}
                    {getPasswordStrength() === 5 && "Very strong"}
                  </span>
                </div>
                <div className="flex gap-1 h-1.5">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <div
                      key={level}
                      className={`h-full flex-1 rounded-full transition-colors ${
                        getPasswordStrength() >= level
                          ? getStrengthColor(level)
                          : "bg-gray-200"
                      }`}
                    ></div>
                  ))}
                </div>
              </div>

              {/* Password Requirements */}
              <div className="grid grid-cols-2 gap-2">
                <div
                  className={`text-xs flex items-center ${
                    formData.password.length >= 6
                      ? "text-green-600"
                      : "text-gray-500"
                  }`}
                >
                  <span
                    className={`mr-1 text-xs ${
                      formData.password.length >= 6
                        ? "text-green-600"
                        : "text-gray-400"
                    }`}
                  >
                    {formData.password.length >= 6 ? "✓" : "○"}
                  </span>
                  6+ characters
                </div>
                <div
                  className={`text-xs flex items-center ${
                    /[A-Z]/.test(formData.password)
                      ? "text-green-600"
                      : "text-gray-500"
                  }`}
                >
                  <span
                    className={`mr-1 text-xs ${
                      /[A-Z]/.test(formData.password)
                        ? "text-green-600"
                        : "text-gray-400"
                    }`}
                  >
                    {/[A-Z]/.test(formData.password) ? "✓" : "○"}
                  </span>
                  Uppercase letter
                </div>
                <div
                  className={`text-xs flex items-center ${
                    /[a-z]/.test(formData.password)
                      ? "text-green-600"
                      : "text-gray-500"
                  }`}
                >
                  <span
                    className={`mr-1 text-xs ${
                      /[a-z]/.test(formData.password)
                        ? "text-green-600"
                        : "text-gray-400"
                    }`}
                  >
                    {/[a-z]/.test(formData.password) ? "✓" : "○"}
                  </span>
                  Lowercase letter
                </div>
                <div
                  className={`text-xs flex items-center ${
                    /[0-9]/.test(formData.password)
                      ? "text-green-600"
                      : "text-gray-500"
                  }`}
                >
                  <span
                    className={`mr-1 text-xs ${
                      /[0-9]/.test(formData.password)
                        ? "text-green-600"
                        : "text-gray-400"
                    }`}
                  >
                    {/[0-9]/.test(formData.password) ? "✓" : "○"}
                  </span>
                  Number
                </div>
                <div
                  className={`text-xs flex items-center ${
                    /[^A-Za-z0-9]/.test(formData.password)
                      ? "text-green-600"
                      : "text-gray-500"
                  }`}
                >
                  <span
                    className={`mr-1 text-xs ${
                      /[^A-Za-z0-9]/.test(formData.password)
                        ? "text-green-600"
                        : "text-gray-400"
                    }`}
                  >
                    {/[^A-Za-z0-9]/.test(formData.password) ? "✓" : "○"}
                  </span>
                  Special character
                </div>
              </div>

              {/* Category Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Areas of Interest
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setIsCategoryDropdownOpen(!isCategoryDropdownOpen)
                    }
                    className="flex items-center justify-between w-full px-4 py-3 text-left transition-colors border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <span className="text-gray-700">
                      {formData.interests.length > 0
                        ? `${formData.interests.length} ${
                            formData.interests.length === 1
                              ? "category"
                              : "categories"
                          } selected`
                        : "Select categories of interest"}
                    </span>
                    <svg
                      className={`w-5 h-5 text-gray-500 transition-transform ${
                        isCategoryDropdownOpen ? "rotate-180" : ""
                      }`}
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>

                  {isCategoryDropdownOpen && (
                    <div className="absolute z-10 w-full mt-1 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg max-h-60">
                      {categories.length > 0 ? (
                        categories.map((category) => (
                          <div
                            key={category._id}
                            className="flex items-center px-4 py-2 cursor-pointer hover:bg-gray-50"
                            onClick={() => toggleCategory(category._id)}
                          >
                            <div
                              className={`w-4 h-4 flex items-center justify-center mr-3 border rounded ${
                                formData.interests.includes(category._id)
                                  ? "bg-blue-600 border-blue-600"
                                  : "border-gray-300"
                              }`}
                            >
                              {formData.interests.includes(category._id) && (
                                <svg
                                  className="w-3 h-3 text-white"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              )}
                            </div>
                            <span className="text-gray-700">
                              {category.name}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-2 text-sm text-gray-500">
                          Loading categories...
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Selected categories */}
                {formData.interests.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.interests.map((interestId) => {
                      const category = categories.find(
                        (c) => c._id === interestId
                      );
                      return category ? (
                        <span
                          key={interestId}
                          className="inline-flex items-center px-3 py-1 text-sm text-blue-700 rounded-full bg-blue-50"
                        >
                          {category.name}
                          <button
                            type="button"
                            className="ml-1 text-blue-500 hover:text-blue-700 focus:outline-none"
                            onClick={() => toggleCategory(interestId)}
                          >
                            <svg
                              className="w-4 h-4"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </button>
                        </span>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 mt-4 font-medium text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700 focus:ring-4 focus:ring-blue-200"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="w-5 h-5 mr-2 animate-spin"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Creating account...
                  </span>
                ) : (
                  "Create account"
                )}
              </button>
            </form>
          </div>

          <div className="px-8 py-6 text-center bg-gray-50">
            <p className="text-gray-600">
              Already have an account?{" "}
              <button
                type="button"
                className="font-medium text-blue-600 transition-colors hover:text-blue-800"
                onClick={() => navigate("/login")}
              >
                Sign in
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
