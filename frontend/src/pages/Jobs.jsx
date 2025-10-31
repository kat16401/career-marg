import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import SearchBar from "../components/SearchBar";
import {
  FaBriefcase,
  FaMapMarkerAlt,
  FaRegClock,
  FaUsers,
  FaFilter,
  FaSearch,
} from "react-icons/fa";

const Jobs = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [displayedJobs, setDisplayedJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [jobsPerPage] = useState(9);

  // Filters - updated to match model
  const [filters, setFilters] = useState({
    jobType: [],
    workType: [],
    datePosted: "",
    location: [], // New location filter
    positions: [], // New positions filter
  });

  useEffect(() => {
    setIsLoading(true);
    fetch("http://localhost:9000/api/jobs")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.jobs) {
          // Filter for open jobs first
          const openJobs = data.jobs.filter((job) => job.status === "Open");
          const sortedJobs = [...openJobs].sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          setJobs(sortedJobs);
          setDisplayedJobs(sortedJobs);
        }
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch jobs", err);
        setIsLoading(false);
      });
  }, []);

  // Apply filters and search to jobs
  useEffect(() => {
    let filteredResults = [...jobs];

    // Apply search term
    if (searchTerm) {
      filteredResults = filteredResults.filter(
        (job) =>
          job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.companyAddress?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply job type filters
    if (filters.jobType.length > 0) {
      filteredResults = filteredResults.filter((job) =>
        filters.jobType.includes(job.jobType)
      );
    }

    // Apply work type filters
    if (filters.workType.length > 0) {
      filteredResults = filteredResults.filter((job) =>
        filters.workType.includes(job.workType)
      );
    }

    // Apply date posted filter
    if (filters.datePosted) {
      const now = new Date();
      const pastDate = new Date();

      switch (filters.datePosted) {
        case "24h":
          pastDate.setDate(now.getDate() - 1);
          break;
        case "7d":
          pastDate.setDate(now.getDate() - 7);
          break;
        case "30d":
          pastDate.setDate(now.getDate() - 30);
          break;
        default:
          break;
      }

      if (filters.datePosted !== "all") {
        filteredResults = filteredResults.filter(
          (job) => new Date(job.createdAt) >= pastDate
        );
      }
    }

    // Apply location filters
    if (filters.location.length > 0) {
      filteredResults = filteredResults.filter((job) =>
        filters.location.includes(job.companyAddress)
      );
    }

    // Apply positions filters
    if (filters.positions.length > 0) {
      filteredResults = filteredResults.filter(
        (job) => filters.positions.includes(job.positions.toString()) // Convert to string for comparison
      );
    }

    setDisplayedJobs(filteredResults);
    setCurrentPage(1); // Reset to first page when filters change
  }, [searchTerm, filters, jobs]);

  const handleJobClick = (id) => {
    navigate(`/job-details/${id}`);
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prevFilters) => {
      const newFilters = { ...prevFilters };

      if (
        filterType === "jobType" ||
        filterType === "workType" ||
        filterType === "location" ||
        filterType === "positions"
      ) {
        // Toggle array filters
        if (newFilters[filterType].includes(value)) {
          newFilters[filterType] = newFilters[filterType].filter(
            (item) => item !== value
          );
        } else {
          newFilters[filterType] = [...newFilters[filterType], value];
        }
      } else {
        // Direct assignment for single value filters
        newFilters[filterType] = value;
      }

      return newFilters;
    });
  };

  const clearFilters = () => {
    setFilters({
      jobType: [],
      workType: [],
      datePosted: "",
      location: [],
      positions: [],
    });
    setSearchTerm("");
  };

  // Format date to be more readable
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return "Today";
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  // Pagination logic
  const indexOfLastJob = currentPage * jobsPerPage;
  const indexOfFirstJob = indexOfLastJob - jobsPerPage;
  const currentJobs = displayedJobs.slice(indexOfFirstJob, indexOfLastJob);
  const totalPages = Math.ceil(displayedJobs.length / jobsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Extract unique locations and position counts for filters
  const uniqueLocations = [...new Set(jobs.map((job) => job.companyAddress))];
  const uniquePositions = [
    ...new Set(jobs.map((job) => job.positions.toString())),
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Section with Search */}
      <div className="relative py-16 text-white bg-gradient-to-r from-blue-900 to-indigo-800">
        <div className="container flex flex-col items-center justify-center px-4">
          <h1 className="mb-4 text-3xl font-bold md:text-4xl">
            Browse All Jobs
          </h1>
          <p className="mb-6 text-blue-100">
            Find the perfect opportunity that matches your skills and career
            goals
          </p>
          <div className="max-w-6xl">
            <SearchBar onSearch={setSearchTerm} initialValue={searchTerm} />
          </div>
        </div>
      </div>

      <div className="container px-4 py-8 mx-auto">
        {/* Main content with filters and jobs listing */}
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Filters for larger screens */}
          <div className="flex-shrink-0 hidden w-64 lg:block">
            <div className="sticky p-4 bg-white rounded-lg shadow-sm top-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Filters</h2>
                {Object.values(filters).some((val) =>
                  Array.isArray(val) ? val.length > 0 : val !== ""
                ) && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Job Type Filter - updated to match model */}
              <div className="mb-6">
                <h3 className="mb-2 text-sm font-medium text-gray-700">
                  Job Type
                </h3>
                <div className="space-y-2">
                  {["Full-time", "Part-time"].map((type) => (
                    <label key={type} className="flex items-center">
                      <input
                        type="checkbox"
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        checked={filters.jobType.includes(type)}
                        onChange={() => handleFilterChange("jobType", type)}
                      />
                      <span className="ml-2 text-sm text-gray-700">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Work Type Filter - updated to match model */}
              <div className="mb-6">
                <h3 className="mb-2 text-sm font-medium text-gray-700">
                  Work Type
                </h3>
                <div className="space-y-2">
                  {["Remote", "On-site"].map((type) => (
                    <label key={type} className="flex items-center">
                      <input
                        type="checkbox"
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        checked={filters.workType.includes(type)}
                        onChange={() => handleFilterChange("workType", type)}
                      />
                      <span className="ml-2 text-sm text-gray-700">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Date Posted */}
              <div className="mb-6">
                <h3 className="mb-2 text-sm font-medium text-gray-700">
                  Date Posted
                </h3>
                <select
                  className="block w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  value={filters.datePosted}
                  onChange={(e) =>
                    handleFilterChange("datePosted", e.target.value)
                  }
                >
                  <option value="">Any Time</option>
                  <option value="24h">Last 24 hours</option>
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                </select>
              </div>

              {/* Location Filter */}
              <div className="mb-6">
                <h3 className="mb-2 text-sm font-medium text-gray-700">
                  Location
                </h3>
                <div className="space-y-2">
                  {uniqueLocations.map((location) => (
                    <label key={location} className="flex items-center">
                      <input
                        type="checkbox"
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        checked={filters.location.includes(location)}
                        onChange={() =>
                          handleFilterChange("location", location)
                        }
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        {location}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Positions Filter */}
              <div className="mb-6">
                <h3 className="mb-2 text-sm font-medium text-gray-700">
                  Positions Available
                </h3>
                <div className="space-y-2">
                  {uniquePositions.map((position) => (
                    <label key={position} className="flex items-center">
                      <input
                        type="checkbox"
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        checked={filters.positions.includes(position)}
                        onChange={() =>
                          handleFilterChange("positions", position)
                        }
                      />
                      <span className="ml-2 text-sm text-gray-700">
                        {position}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Jobs list */}
          <div className="flex-1">
            {/* Mobile filters button */}
            <div className="flex items-center justify-between mb-4 lg:hidden">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center px-4 py-2 space-x-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
              >
                <FaFilter className="text-gray-500" />
                <span>Filters</span>
                {Object.values(filters).some((val) =>
                  Array.isArray(val) ? val.length > 0 : val !== ""
                ) && (
                  <span className="flex items-center justify-center w-5 h-5 ml-1 text-xs text-white bg-blue-600 rounded-full">
                    {filters.jobType.length +
                      filters.workType.length +
                      (filters.datePosted ? 1 : 0) +
                      filters.location.length +
                      filters.positions.length}
                  </span>
                )}
              </button>

              <div className="text-sm text-gray-500">
                {displayedJobs.length} jobs found
              </div>
            </div>

            {/* Mobile filters panel */}
            {showFilters && (
              <div className="p-4 mb-4 bg-white rounded-lg shadow-sm lg:hidden">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-800">
                    Filters
                  </h2>
                  <button
                    onClick={clearFilters}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Clear All
                  </button>
                </div>

                {/* Mobile filters content */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Job Type Filter - updated */}
                  <div className="mb-4">
                    <h3 className="mb-2 text-sm font-medium text-gray-700">
                      Job Type
                    </h3>
                    <div className="space-y-2">
                      {["Full-time", "Part-time"].map((type) => (
                        <label key={type} className="flex items-center">
                          <input
                            type="checkbox"
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            checked={filters.jobType.includes(type)}
                            onChange={() => handleFilterChange("jobType", type)}
                          />
                          <span className="ml-2 text-sm text-gray-700">
                            {type}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Work Type Filter - updated */}
                  <div className="mb-4">
                    <h3 className="mb-2 text-sm font-medium text-gray-700">
                      Work Type
                    </h3>
                    <div className="space-y-2">
                      {["Remote", "On-site"].map((type) => (
                        <label key={type} className="flex items-center">
                          <input
                            type="checkbox"
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            checked={filters.workType.includes(type)}
                            onChange={() =>
                              handleFilterChange("workType", type)
                            }
                          />
                          <span className="ml-2 text-sm text-gray-700">
                            {type}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Location Filter */}
                  <div className="mb-4">
                    <h3 className="mb-2 text-sm font-medium text-gray-700">
                      Location
                    </h3>
                    <div className="space-y-2">
                      {uniqueLocations.map((location) => (
                        <label key={location} className="flex items-center">
                          <input
                            type="checkbox"
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            checked={filters.location.includes(location)}
                            onChange={() =>
                              handleFilterChange("location", location)
                            }
                          />
                          <span className="ml-2 text-sm text-gray-700">
                            {location}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Positions Filter */}
                  <div className="mb-4">
                    <h3 className="mb-2 text-sm font-medium text-gray-700">
                      Positions Available
                    </h3>
                    <div className="space-y-2">
                      {uniquePositions.map((position) => (
                        <label key={position} className="flex items-center">
                          <input
                            type="checkbox"
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            checked={filters.positions.includes(position)}
                            onChange={() =>
                              handleFilterChange("positions", position)
                            }
                          />
                          <span className="ml-2 text-sm text-gray-700">
                            {position}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Date Posted */}
                <div className="mb-4">
                  <h3 className="mb-2 text-sm font-medium text-gray-700">
                    Date Posted
                  </h3>
                  <select
                    className="block w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    value={filters.datePosted}
                    onChange={(e) =>
                      handleFilterChange("datePosted", e.target.value)
                    }
                  >
                    <option value="">Any Time</option>
                    <option value="24h">Last 24 hours</option>
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                  </select>
                </div>

                <div className="flex justify-end mt-4">
                  <button
                    onClick={() => setShowFilters(false)}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            )}

            {/* Jobs results */}
            <div className="items-center justify-between hidden mb-4 lg:flex">
              <div className="text-sm text-gray-500">
                {displayedJobs.length} jobs found
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">Sort by:</span>
                <select className="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                  <option>Newest</option>
                  <option>Relevant</option>
                  <option>Company A-Z</option>
                </select>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="p-6 bg-white rounded-lg shadow-sm animate-pulse"
                  >
                    <div className="w-3/4 h-6 mb-2 bg-gray-200 rounded"></div>
                    <div className="w-1/2 h-4 mb-4 bg-gray-200 rounded"></div>
                    <div className="h-20 mb-4 bg-gray-200 rounded"></div>
                    <div className="h-10 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                {currentJobs.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6">
                    {currentJobs.map((job) => (
                      <div
                        key={job._id}
                        className="relative overflow-hidden transition-all duration-300 bg-white border border-gray-100 shadow-sm cursor-pointer rounded-xl hover:shadow-md hover:border-blue-200 group"
                        onClick={() => handleJobClick(job._id)}
                      >
                        <div className="p-6">
                          {/* Company Logo */}
                          {job.companyLogo && (
                            <div className="absolute top-6 right-6">
                              <div className="flex items-center justify-center overflow-hidden bg-white border border-gray-200 rounded-lg shadow-sm w-14 h-14">
                                <img
                                  src={`http://localhost:9000${job.companyLogo}`}
                                  alt="Company Logo"
                                  className="object-cover rounded-lg w-14 h-14"
                                />
                              </div>
                            </div>
                          )}

                          {/* Job Title */}
                          <h3 className="pr-16 text-xl font-semibold text-gray-900 group-hover:text-blue-700">
                            {job.title}
                          </h3>

                          {/* Location */}
                          <div className="flex items-center mt-2 text-sm text-gray-600">
                            <FaMapMarkerAlt className="mr-2 text-gray-400" />
                            {job.companyAddress}
                          </div>

                          {/* About Job */}
                          <div className="pt-4 mt-4 mb-4 border-t border-gray-100">
                            <p className="text-sm text-gray-700 line-clamp-2">
                              {job.aboutJob?.substring(0, 150)}...
                            </p>
                          </div>

                          {/* Job Details */}
                          <div className="flex flex-wrap gap-2 mb-4">
                            <span className="flex items-center px-3 py-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-full">
                              <FaBriefcase className="mr-1" /> {job.jobType}
                            </span>
                            <span className="flex items-center px-3 py-1 text-xs font-medium text-purple-800 bg-purple-100 rounded-full">
                              <FaRegClock className="mr-1" /> {job.workType}
                            </span>
                            {job.positions && (
                              <span className="flex items-center px-3 py-1 text-xs font-medium text-green-800 bg-green-100 rounded-full">
                                <FaUsers className="mr-1" /> {job.positions}{" "}
                                Position
                                {job.positions > 1 ? "s" : ""}
                              </span>
                            )}
                          </div>

                          {/* Bottom section */}
                          <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
                            <span className="text-xs text-gray-500">
                              {formatDate(job.createdAt)}
                            </span>

                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate("/signup", { state: { job } });
                              }}
                              className="px-4 py-2 text-sm font-medium text-white transition-colors bg-blue-700 rounded-full hover:bg-blue-800"
                            >
                              Apply Now
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-10 text-center">
                    <div className="p-6 bg-white rounded-lg shadow-sm">
                      <div className="flex justify-center mb-4">
                        <FaSearch className="text-4xl text-gray-300" />
                      </div>
                      <p className="text-lg text-gray-500">
                        No job openings match your search criteria
                      </p>
                      <button
                        onClick={clearFilters}
                        className="px-4 py-2 mt-4 text-sm font-medium text-blue-700 border border-blue-700 rounded-full hover:bg-blue-50"
                      >
                        Clear Filters
                      </button>
                    </div>
                  </div>
                )}

                {/* Pagination */}
                {displayedJobs.length > jobsPerPage && (
                  <div className="flex justify-center mt-8">
                    <nav className="flex items-center space-x-1">
                      <button
                        onClick={() =>
                          setCurrentPage(Math.max(1, currentPage - 1))
                        }
                        disabled={currentPage === 1}
                        className={`px-3 py-1 rounded-md ${
                          currentPage === 1
                            ? "text-gray-400 cursor-not-allowed"
                            : "text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        Previous
                      </button>

                      {/* Page numbers */}
                      {[...Array(totalPages)].map((_, index) => {
                        // Show appropriate page buttons based on current page
                        if (
                          index === 0 || // First page
                          index === totalPages - 1 || // Last page
                          (index >= currentPage - 2 && index <= currentPage + 2) // Pages around current
                        ) {
                          return (
                            <button
                              key={index}
                              onClick={() => paginate(index + 1)}
                              className={`px-3 py-1 rounded-md ${
                                currentPage === index + 1
                                  ? "bg-blue-600 text-white"
                                  : "text-gray-700 hover:bg-gray-200"
                              }`}
                            >
                              {index + 1}
                            </button>
                          );
                        } else if (
                          (index === 1 && currentPage > 3) ||
                          (index === totalPages - 2 &&
                            currentPage < totalPages - 3)
                        ) {
                          // Ellipsis
                          return (
                            <span key={index} className="px-1">
                              ...
                            </span>
                          );
                        }
                        return null;
                      })}

                      <button
                        onClick={() =>
                          setCurrentPage(Math.min(totalPages, currentPage + 1))
                        }
                        disabled={currentPage === totalPages}
                        className={`px-3 py-1 rounded-md ${
                          currentPage === totalPages
                            ? "text-gray-400 cursor-not-allowed"
                            : "text-gray-700 hover:bg-gray-200"
                        }`}
                      >
                        Next
                      </button>
                    </nav>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer (same as homepage) */}
      <footer className="mt-16 text-gray-400 bg-gray-900">
        <div className="container px-4 py-12 mx-auto">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-5">
            {/* Logo */}
            <div className="col-span-2 mb-8 md:col-span-1">
              <h2 className="mb-4 text-2xl font-bold text-blue-400">
                Career<span className="text-white">Marg</span>
              </h2>
              <p className="mb-4 text-sm">
                Your trusted job search partner connecting talented
                professionals with leading companies worldwide.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white">
                  <span className="sr-only">Facebook</span>
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white">
                  <span className="sr-only">Twitter</span>
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white">
                  <span className="sr-only">LinkedIn</span>
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
              </div>
            </div>

            {/* General */}
            <div>
              <h3 className="mb-4 text-sm font-semibold text-white uppercase">
                General
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="/signup"
                    className="transition-colors hover:text-white"
                  >
                    Sign Up
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Help Center
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Blog
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Careers
                  </a>
                </li>
              </ul>
            </div>

            {/* Browse */}
            <div>
              <h3 className="mb-4 text-sm font-semibold text-white uppercase">
                Browse
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a
                    href="/jobs"
                    className="transition-colors hover:text-white"
                  >
                    Jobs
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Learning
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Companies
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Top Categories
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Remote Jobs
                  </a>
                </li>
              </ul>
            </div>

            {/* Business */}
            <div>
              <h3 className="mb-4 text-sm font-semibold text-white uppercase">
                Business
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Post a Job
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Recruiter Login
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Plans & Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="transition-colors hover:text-white">
                    Success Stories
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="py-6 bg-gray-950">
          <div className="container px-4 mx-auto">
            <div className="flex flex-col items-center justify-between md:flex-row">
              <p className="text-sm">
                © {new Date().getFullYear()} CareerMarg. All rights reserved.
              </p>
              <div className="flex gap-6 mt-4 md:mt-0">
                <a
                  href="#"
                  className="text-sm transition-colors hover:text-white"
                >
                  Privacy Policy
                </a>
                <a
                  href="#"
                  className="text-sm transition-colors hover:text-white"
                >
                  Terms of Service
                </a>
                <a
                  href="#"
                  className="text-sm transition-colors hover:text-white"
                >
                  Cookie Settings
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Jobs;
