import { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  FaPlus,
  FaSearch,
  FaSort,
  FaFilter,
  FaRegClock,
  FaTimes,
  FaMapMarkerAlt,
} from "react-icons/fa";
import { RxOpenInNewWindow } from "react-icons/rx";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion } from "framer-motion";

const ClosedJobs = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [allJobs, setAllJobs] = useState([]);
  const [displayedJobs, setDisplayedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const jobsPerPage = 9;
  const [hasMoreJobs, setHasMoreJobs] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    workType: [],
    jobType: [],
    category: [],
    location: [],
    positions: null,
    dateClosed: null,
  });

  // Extract unique filter options from jobs data
  const workTypeOptions = [...new Set(allJobs.map((job) => job.workType))];
  const jobTypeOptions = [...new Set(allJobs.map((job) => job.jobType))];
  const categoryOptions = [
    ...new Set(allJobs.map((job) => job.category?.name)),
  ].filter(Boolean);
  const locationOptions = [
    ...new Set(allJobs.map((job) => job.companyAddress?.split(",")[0]?.trim())),
  ].filter(Boolean);

  // Date closed options
  const dateClosedOptions = [
    { value: "today", label: "Today" },
    { value: "week", label: "This Week" },
    { value: "month", label: "This Month" },
    { value: "all", label: "All Time" },
  ];

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await axios.get("http://localhost:9000/api/jobs");
        const closedJobs = response.data.jobs.filter(
          (job) => job.status === "Closed"
        );
        setAllJobs(closedJobs);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        console.error("Error fetching jobs:", err);
        toast.error("Failed to load jobs");
      }
    };

    fetchJobs();
  }, []);

  useEffect(() => {
    if (allJobs.length > 0) {
      let filtered = [...allJobs];

      // Apply search filter
      if (searchTerm) {
        filtered = filtered.filter(
          (job) =>
            job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            job.aboutJob.toLowerCase().includes(searchTerm.toLowerCase()) ||
            job.requirements.toLowerCase().includes(searchTerm.toLowerCase()) ||
            job.companyAddress?.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      // Apply work type filter
      if (filters.workType.length > 0) {
        filtered = filtered.filter((job) =>
          filters.workType.includes(job.workType)
        );
      }

      // Apply job type filter
      if (filters.jobType.length > 0) {
        filtered = filtered.filter((job) =>
          filters.jobType.includes(job.jobType)
        );
      }

      // Apply category filter
      if (filters.category.length > 0) {
        filtered = filtered.filter(
          (job) => job.category && filters.category.includes(job.category.name)
        );
      }

      // Apply location filter
      if (filters.location.length > 0) {
        filtered = filtered.filter(
          (job) =>
            job.companyAddress &&
            filters.location.some((loc) =>
              job.companyAddress.toLowerCase().includes(loc.toLowerCase())
            )
        );
      }

      // Apply positions filter
      if (filters.positions) {
        filtered = filtered.filter((job) => job.positions >= filters.positions);
      }

      // Apply date closed filter
      if (filters.dateClosed) {
        const now = new Date();
        filtered = filtered.filter((job) => {
          const jobDate = new Date(job.updatedAt);
          const diffTime = now - jobDate;
          const diffDays = diffTime / (1000 * 60 * 60 * 24);

          switch (filters.dateClosed) {
            case "today":
              return diffDays <= 1;
            case "week":
              return diffDays <= 7;
            case "month":
              return diffDays <= 30;
            default:
              return true;
          }
        });
      }

      // Apply sorting
      filtered = filtered.sort((a, b) => {
        if (sortOrder === "asc") {
          return new Date(a.updatedAt) - new Date(b.updatedAt);
        }
        if (sortOrder === "desc") {
          return new Date(b.updatedAt) - new Date(a.updatedAt);
        }
        return 0;
      });

      const jobsToDisplay = filtered.slice(0, page * jobsPerPage);
      setDisplayedJobs(jobsToDisplay);
      setHasMoreJobs(jobsToDisplay.length < filtered.length);
    }
  }, [allJobs, page, searchTerm, sortOrder, filters]);

  const loadMoreJobs = () => {
    setPage((prevPage) => prevPage + 1);
  };

  const handleRepublish = async (jobId) => {
    try {
      const toastId = toast.loading("Republishing job...");

      await axios.patch(`http://localhost:9000/api/jobs/${jobId}/status`, {
        status: "Open",
      });

      // Update the state to remove the republished job
      const updatedJobs = allJobs.filter((job) => job._id !== jobId);
      setAllJobs(updatedJobs);

      toast.update(toastId, {
        render: "Job republished successfully",
        type: "success",
        isLoading: false,
        autoClose: 3000,
      });
    } catch (err) {
      console.error("Error updating job status:", err);
      toast.error("Failed to republish job");
    }
  };

  const handleEdit = (jobId) => {
    navigate(`/recruiter-dashboard/edit-job/${jobId}`);
  };

  const toggleFilter = (filterType, value) => {
    setFilters((prev) => {
      const currentValues = prev[filterType];
      let newValues;

      if (Array.isArray(currentValues)) {
        if (currentValues.includes(value)) {
          newValues = currentValues.filter((v) => v !== value);
        } else {
          newValues = [...currentValues, value];
        }
      } else {
        newValues = value;
      }

      return {
        ...prev,
        [filterType]: newValues,
      };
    });
    setPage(1); // Reset to first page when filters change
  };

  const clearFilters = () => {
    setFilters({
      workType: [],
      jobType: [],
      category: [],
      location: [],
      positions: null,
      dateClosed: null,
    });
    setPage(1);
  };

  const hasActiveFilters = () => {
    return (
      filters.workType.length > 0 ||
      filters.jobType.length > 0 ||
      filters.category.length > 0 ||
      filters.location.length > 0 ||
      filters.positions !== null ||
      filters.dateClosed !== null
    );
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="min-h-screen bg-gray-50"
      >
        {/* Header Section */}
        <div className="bg-white shadow-sm">
          <div className="p-6 mx-auto max-w-7xl">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="w-48 h-8 skeleton"></div>
              <div className="flex flex-wrap gap-3">
                <div className="w-32 h-10 rounded-lg skeleton"></div>
                <div className="w-40 h-10 rounded-lg skeleton"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters Skeleton */}
        <div className="p-6 mx-auto max-w-7xl">
          <div className="p-4 mb-6 bg-white rounded-lg shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <div className="relative flex-1">
                <div className="w-full h-10 rounded-lg skeleton"></div>
              </div>
              <div className="w-48 h-10 rounded-lg skeleton"></div>
              <div className="w-32 h-6 rounded skeleton"></div>
            </div>
          </div>

          {/* Cards Skeleton */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, index) => (
              <div
                key={index}
                className="p-5 bg-white border border-gray-100 rounded-lg shadow-sm"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-2/3 h-6 rounded skeleton"></div>
                  <div className="w-12 h-12 rounded-full skeleton"></div>
                </div>
                <div className="w-1/2 h-4 mb-2 rounded skeleton"></div>
                <div className="w-1/3 h-4 mb-2 rounded skeleton"></div>
                <div className="flex gap-2 my-4">
                  <div className="w-16 h-6 rounded skeleton"></div>
                  <div className="w-16 h-6 rounded skeleton"></div>
                  <div className="w-20 h-6 rounded skeleton"></div>
                </div>
                <div className="w-1/4 h-4 mb-4 rounded skeleton"></div>
                <div className="flex justify-between mt-4">
                  <div className="w-20 h-8 rounded skeleton"></div>
                  <div className="w-20 h-8 rounded skeleton"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <div className="p-4 mb-4 text-red-800 bg-red-100 rounded-lg">
          <h3 className="text-lg font-semibold">Error Loading Jobs</h3>
          <p>{error}</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white shadow-sm">
        <div className="p-6 mx-auto max-w-7xl">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <h1 className="text-3xl font-bold text-gray-800">Closed Jobs</h1>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate("/recruiter-dashboard/post-job")}
                className="flex items-center gap-2 px-4 py-2 text-white transition-colors bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700"
              >
                <FaPlus className="text-sm" />
                <span>Post Job</span>
              </button>

              <button
                onClick={() => navigate("/recruiter-dashboard/job-applicants")}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 transition-colors bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50"
              >
                <RxOpenInNewWindow />
                <span>View Applicants</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="p-6 mx-auto max-w-7xl">
        <div className="p-4 mb-6 bg-white rounded-lg shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <FaSearch className="absolute text-gray-400 left-3 top-3" />
              <input
                type="text"
                placeholder="Search by job title, description, or location..."
                className="w-full py-2 pl-10 pr-4 transition-all border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="flex items-center px-3 py-2 bg-white border border-gray-300 rounded-lg">
              <FaSort className="mr-2 text-gray-400" />
              <select
                className="text-gray-700 bg-transparent focus:outline-none"
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Sort by Date</option>
                <option value="asc">Oldest First</option>
                <option value="desc">Newest First</option>
              </select>
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                showFilters || hasActiveFilters()
                  ? "bg-blue-100 text-blue-700"
                  : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
              }`}
            >
              <FaFilter />
              <span>Filters</span>
              {hasActiveFilters() && (
                <span className="flex items-center justify-center w-5 h-5 text-xs text-white bg-blue-600 rounded-full">
                  {[
                    filters.workType.length,
                    filters.jobType.length,
                    filters.category.length,
                    filters.location.length,
                    filters.positions ? 1 : 0,
                    filters.dateClosed ? 1 : 0,
                  ].reduce((a, b) => a + b, 0)}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span>
                Showing {displayedJobs.length} of {allJobs.length} closed jobs
              </span>
            </div>
          </div>

          {/* Advanced Filters Panel */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-4"
            >
              <div className="p-4 border border-gray-200 rounded-lg">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <h3 className="text-lg font-medium text-gray-800">
                    Filter Jobs
                  </h3>
                  <div className="flex gap-2">
                    {hasActiveFilters() && (
                      <button
                        onClick={clearFilters}
                        className="flex items-center gap-1 px-3 py-1 text-sm text-red-600 transition-colors bg-red-100 rounded hover:bg-red-200"
                      >
                        <FaTimes />
                        <span>Clear All</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {/* Work Type Filter */}
                  <div>
                    <h4 className="mb-2 text-sm font-medium text-gray-700">
                      Work Type
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {workTypeOptions.map((type) => (
                        <button
                          key={type}
                          onClick={() => toggleFilter("workType", type)}
                          className={`px-3 py-1 text-sm rounded-full transition-colors ${
                            filters.workType.includes(type)
                              ? "bg-blue-100 text-blue-800 border border-blue-200"
                              : "bg-gray-100 text-gray-800 border border-gray-200 hover:bg-gray-200"
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Job Type Filter */}
                  <div>
                    <h4 className="mb-2 text-sm font-medium text-gray-700">
                      Job Type
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {jobTypeOptions.map((type) => (
                        <button
                          key={type}
                          onClick={() => toggleFilter("jobType", type)}
                          className={`px-3 py-1 text-sm rounded-full transition-colors ${
                            filters.jobType.includes(type)
                              ? "bg-blue-100 text-blue-800 border border-blue-200"
                              : "bg-gray-100 text-gray-800 border border-gray-200 hover:bg-gray-200"
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Category Filter */}
                  <div>
                    <h4 className="mb-2 text-sm font-medium text-gray-700">
                      Category
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {categoryOptions.map((category) => (
                        <button
                          key={category}
                          onClick={() => toggleFilter("category", category)}
                          className={`px-3 py-1 text-sm rounded-full transition-colors ${
                            filters.category.includes(category)
                              ? "bg-blue-100 text-blue-800 border border-blue-200"
                              : "bg-gray-100 text-gray-800 border border-gray-200 hover:bg-gray-200"
                          }`}
                        >
                          {category}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Location Filter */}
                  <div>
                    <h4 className="mb-2 text-sm font-medium text-gray-700">
                      Location
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {locationOptions.map((location) => (
                        <button
                          key={location}
                          onClick={() => toggleFilter("location", location)}
                          className={`px-3 py-1 text-sm rounded-full transition-colors flex items-center gap-1 ${
                            filters.location.includes(location)
                              ? "bg-blue-100 text-blue-800 border border-blue-200"
                              : "bg-gray-100 text-gray-800 border border-gray-200 hover:bg-gray-200"
                          }`}
                        >
                          <FaMapMarkerAlt size={12} />
                          {location}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Positions Filter */}
                  <div>
                    <h4 className="mb-2 text-sm font-medium text-gray-700">
                      Minimum Positions
                    </h4>
                    <input
                      type="number"
                      min="1"
                      placeholder="Any"
                      className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={filters.positions || ""}
                      onChange={(e) =>
                        toggleFilter(
                          "positions",
                          e.target.value ? parseInt(e.target.value) : null
                        )
                      }
                    />
                  </div>

                  {/* Date Closed Filter */}
                  <div>
                    <h4 className="mb-2 text-sm font-medium text-gray-700">
                      Date Closed
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {dateClosedOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() =>
                            toggleFilter("dateClosed", option.value)
                          }
                          className={`px-3 py-1 text-sm rounded-full transition-colors ${
                            filters.dateClosed === option.value
                              ? "bg-blue-100 text-blue-800 border border-blue-200"
                              : "bg-gray-100 text-gray-800 border border-gray-200 hover:bg-gray-200"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Active Filters Display */}
          {hasActiveFilters() && (
            <div className="flex flex-wrap gap-2 mt-4">
              {filters.workType.map((type) => (
                <div
                  key={`work-${type}`}
                  className="flex items-center px-3 py-1 text-sm text-blue-800 bg-blue-100 rounded-full"
                >
                  {type}
                  <button
                    onClick={() => toggleFilter("workType", type)}
                    className="ml-2 text-blue-600 hover:text-blue-800"
                  >
                    <FaTimes size={12} />
                  </button>
                </div>
              ))}

              {filters.jobType.map((type) => (
                <div
                  key={`job-${type}`}
                  className="flex items-center px-3 py-1 text-sm text-green-800 bg-green-100 rounded-full"
                >
                  {type}
                  <button
                    onClick={() => toggleFilter("jobType", type)}
                    className="ml-2 text-green-600 hover:text-green-800"
                  >
                    <FaTimes size={12} />
                  </button>
                </div>
              ))}

              {filters.category.map((cat) => (
                <div
                  key={`cat-${cat}`}
                  className="flex items-center px-3 py-1 text-sm text-purple-800 bg-purple-100 rounded-full"
                >
                  {cat}
                  <button
                    onClick={() => toggleFilter("category", cat)}
                    className="ml-2 text-purple-600 hover:text-purple-800"
                  >
                    <FaTimes size={12} />
                  </button>
                </div>
              ))}

              {filters.location.map((location) => (
                <div
                  key={`loc-${location}`}
                  className="flex items-center px-3 py-1 text-sm text-indigo-800 bg-indigo-100 rounded-full"
                >
                  <FaMapMarkerAlt size={12} className="mr-1" />
                  {location}
                  <button
                    onClick={() => toggleFilter("location", location)}
                    className="ml-2 text-indigo-600 hover:text-indigo-800"
                  >
                    <FaTimes size={12} />
                  </button>
                </div>
              ))}

              {filters.positions && (
                <div className="flex items-center px-3 py-1 text-sm text-yellow-800 bg-yellow-100 rounded-full">
                  Min {filters.positions} positions
                  <button
                    onClick={() => toggleFilter("positions", null)}
                    className="ml-2 text-yellow-600 hover:text-yellow-800"
                  >
                    <FaTimes size={12} />
                  </button>
                </div>
              )}

              {filters.dateClosed && (
                <div className="flex items-center px-3 py-1 text-sm text-red-800 bg-red-100 rounded-full">
                  Closed{" "}
                  {
                    dateClosedOptions.find(
                      (o) => o.value === filters.dateClosed
                    )?.label
                  }
                  <button
                    onClick={() => toggleFilter("dateClosed", null)}
                    className="ml-2 text-red-600 hover:text-red-800"
                  >
                    <FaTimes size={12} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Job Cards Grid */}
        {displayedJobs.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayedJobs.map((job) => (
                <div
                  key={job._id}
                  className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100 transition-transform hover:translate-y-[-2px] hover:shadow-md"
                >
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <h2 className="text-xl font-semibold text-gray-800 line-clamp-2">
                        <Link to={`/job-details/${job._id}`}>{job.title}</Link>
                      </h2>
                      {job.companyLogo && (
                        <img
                          src={"http://localhost:9000" + job.companyLogo}
                          alt="Company Logo"
                          className="object-cover object-center w-12 h-12 rounded-full"
                        />
                      )}
                    </div>

                    <div className="mb-4">
                      <p className="mb-1 text-gray-600">{job.companyAddress}</p>
                      <div className="flex gap-2 text-sm">
                        <span className="px-2 py-1 text-blue-800 bg-blue-100 rounded-md">
                          {job.workType}
                        </span>
                        <span className="px-2 py-1 text-green-800 bg-green-100 rounded-md">
                          {job.jobType}
                        </span>
                        <span className="px-2 py-1 text-purple-800 bg-purple-100 rounded-md">
                          {job.positions} positions
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center mb-4 text-sm text-gray-500">
                      <FaRegClock className="mr-2" />
                      <span>
                        Closed {new Date(job.updatedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex justify-between pt-3 border-t border-gray-100">
                      <button
                        className="px-4 py-2 text-white transition-colors bg-green-600 rounded-md hover:bg-green-700"
                        onClick={() => handleRepublish(job._id)}
                      >
                        Republish
                      </button>
                      <button
                        className="px-4 py-2 text-white transition-colors bg-blue-600 rounded-md hover:bg-blue-700"
                        onClick={() => handleEdit(job._id)}
                      >
                        Edit Job
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {hasMoreJobs && (
              <div className="flex justify-center mt-8">
                <button
                  onClick={loadMoreJobs}
                  className="flex items-center gap-2 px-6 py-3 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
                >
                  Load More Jobs
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="p-10 text-center bg-white rounded-lg shadow-sm">
            <div className="mb-4 text-gray-400">
              <svg
                className="w-16 h-16 mx-auto"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"
                ></path>
              </svg>
            </div>
            <h3 className="mb-2 text-xl font-medium text-gray-800">
              No closed jobs found
            </h3>
            <p className="mb-6 text-gray-500">
              {searchTerm || hasActiveFilters()
                ? "No jobs match your search criteria. Try adjusting your filters."
                : "All your jobs are currently published"}
            </p>
            <button
              onClick={() => navigate("/recruiter-dashboard/post-job")}
              className="inline-flex items-center gap-2 px-5 py-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              <FaPlus /> Post a New Job
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClosedJobs;
