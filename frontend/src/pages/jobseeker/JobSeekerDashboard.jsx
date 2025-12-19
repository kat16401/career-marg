import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Briefcase,
  MapPin,
  Clock,
  Filter,
  ChevronDown,
  X,
  Calendar,
  Users,
  BookmarkPlus,
  Bookmark,
  BookmarkCheck,
  FileText,
} from "lucide-react";
import axios from "axios";

export default function JobListings() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [savedJobIds, setSavedJobIds] = useState([]);
  const [filters, setFilters] = useState({
    status: [],
    workType: [],
    jobType: [],
    category: [],
  });
  const [showFilters, setShowFilters] = useState(false);

  // Fetch jobs from API
  useEffect(() => {
    setIsLoading(true);
    const fetchJobs = async () => {
      const res = await axios.get("http://localhost:9000/api/jobs");
      setJobs(res.data.jobs);
      console.log(res);
      setFilteredJobs(res.data);
      setIsLoading(false);
    };

    fetchJobs();
  }, []);

  // Fetch saved jobs for the current user
  useEffect(() => {
    const userId = localStorage.getItem("UUID");
    if (userId) {
      fetch(`http://localhost:9000/api/saved-jobs/user/${userId}`)
        .then((res) => res.json())
        .then((data) => {
          setSavedJobIds(data.map((job) => job._id));
        })
        .catch((error) => console.error("Error fetching saved jobs:", error));
    }
  }, []);

  const handleSaveJob = async (jobId) => {
    const userId = localStorage.getItem("UUID");
    if (!userId) {
      navigate("/login");
      return;
    }

    try {
      const isCurrentlySaved = savedJobIds.includes(jobId);

      if (isCurrentlySaved) {
        await fetch(`http://localhost:9000/api/saved-jobs`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, jobId }),
        });
        setSavedJobIds(savedJobIds.filter((id) => id !== jobId));
      } else {
        await fetch(`http://localhost:9000/api/saved-jobs`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, jobId }),
        });
        setSavedJobIds([...savedJobIds, jobId]);
      }
    } catch (error) {
      console.error("Error toggling save:", error);
    }
  };

  const toggleFilter = (filterType, value) => {
    setFilters((prev) => {
      const updatedFilter = [...prev[filterType]];
      if (updatedFilter.includes(value)) {
        return {
          ...prev,
          [filterType]: updatedFilter.filter((item) => item !== value),
        };
      } else {
        return {
          ...prev,
          [filterType]: [...updatedFilter, value],
        };
      }
    });
  };

  const clearFilters = () => {
    setFilters({
      status: [],
      workType: [],
      jobType: [],
      category: [],
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Update filtered jobs when search term or filters change
  useEffect(() => {
    const results = jobs?.filter((job) => {
      const matchesSearch =
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.companyAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.category?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        false;

      const matchesFilters =
        (filters.status.length === 0 || filters.status.includes(job.status)) &&
        (filters.workType.length === 0 ||
          filters.workType.includes(job.workType)) &&
        (filters.jobType.length === 0 ||
          filters.jobType.includes(job.jobType)) &&
        (filters.category.length === 0 ||
          (job.category && filters.category.includes(job.category.name)));

      return matchesSearch && matchesFilters;
    });

    setFilteredJobs(results);
  }, [searchTerm, filters, jobs]);

  return (
    <div className="min-h-screen p-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Job Listings</h1>
          <div className="flex space-x-3">
            <button
              onClick={() => navigate("/jobseeker-dashboard/applied-jobs")}
              className="flex items-center px-4 py-2 text-white transition-colors bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700"
            >
              <Briefcase className="w-4 h-4 mr-2" />
              <span>Applied Jobs</span>
            </button>
            <button
              onClick={() => navigate("/jobseeker-dashboard/saved-jobs")}
              className="flex items-center px-4 py-2 text-white transition-colors bg-green-600 rounded-lg shadow-sm hover:bg-green-700"
            >
              <BookmarkPlus className="w-4 h-4 mr-2" />
              <span>Saved Jobs</span>
            </button>
            <button
              onClick={() => navigate("/user/cv-builder")}
              className="flex items-center px-4 py-2 text-white transition-colors bg-purple-600 rounded-lg shadow-sm hover:bg-purple-700"
            >
              <FileText className="w-4 h-4 mr-2" />
              <span>CV Builder</span>
            </button>
          </div>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-grow">
              <input
                type="text"
                placeholder="Search for jobs..."
                className="w-full py-3 pl-12 pr-4 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search
                className="absolute left-4 top-3.5 text-gray-400"
                size={20}
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-3 text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
            >
              <Filter size={18} />
              Filters
              <ChevronDown
                size={16}
                className={`transition-transform ${showFilters ? "rotate-180" : ""
                  }`}
              />
            </button>
          </div>

          {showFilters && (
            <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-gray-900">Filters</h3>
                <button
                  onClick={clearFilters}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Clear all
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
                {/* Status Filter */}
                <div>
                  <h4 className="mb-2 font-medium text-gray-700">Status</h4>
                  <div className="space-y-2">
                    {["Open", "Closed"].map((status) => (
                      <label
                        key={status}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={filters.status.includes(status)}
                          onChange={() => toggleFilter("status", status)}
                          className="text-blue-500 rounded focus:ring-blue-500"
                        />
                        <span className="text-gray-600">{status}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Work Type Filter */}
                <div>
                  <h4 className="mb-2 font-medium text-gray-700">Work Type</h4>
                  <div className="space-y-2">
                    {["Remote", "On-site"].map((type) => (
                      <label
                        key={type}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={filters.workType.includes(type)}
                          onChange={() => toggleFilter("workType", type)}
                          className="text-blue-500 rounded focus:ring-blue-500"
                        />
                        <span className="text-gray-600">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Job Type Filter */}
                <div>
                  <h4 className="mb-2 font-medium text-gray-700">Job Type</h4>
                  <div className="space-y-2">
                    {["Full-time", "Part-time"].map((type) => (
                      <label
                        key={type}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={filters.jobType.includes(type)}
                          onChange={() => toggleFilter("jobType", type)}
                          className="text-blue-500 rounded focus:ring-blue-500"
                        />
                        <span className="text-gray-600">{type}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Category Filter */}
                <div>
                  <h4 className="mb-2 font-medium text-gray-700">Category</h4>
                  <div className="space-y-2">
                    {Array.from(
                      new Set(
                        jobs
                          .filter((job) => job.category)
                          .map((job) => job.category.name)
                      )
                    ).map((category) => (
                      <label
                        key={category}
                        className="flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={filters.category.includes(category)}
                          onChange={() => toggleFilter("category", category)}
                          className="text-blue-500 rounded focus:ring-blue-500"
                        />
                        <span className="text-gray-600">{category}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Active Filters */}
          {(filters.status.length > 0 ||
            filters.workType.length > 0 ||
            filters.jobType.length > 0 ||
            filters.category.length > 0) && (
              <div className="flex flex-wrap gap-2 mt-2">
                {filters.status.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center px-3 py-1 text-sm text-blue-700 rounded-full bg-blue-50"
                  >
                    {item}
                    <button
                      onClick={() => toggleFilter("status", item)}
                      className="ml-1 hover:text-blue-900"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
                {filters.workType.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center px-3 py-1 text-sm text-green-700 rounded-full bg-green-50"
                  >
                    {item}
                    <button
                      onClick={() => toggleFilter("workType", item)}
                      className="ml-1 hover:text-green-900"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
                {filters.jobType.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center px-3 py-1 text-sm text-purple-700 rounded-full bg-purple-50"
                  >
                    {item}
                    <button
                      onClick={() => toggleFilter("jobType", item)}
                      className="ml-1 hover:text-purple-900"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
                {filters.category.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center px-3 py-1 text-sm text-orange-700 rounded-full bg-orange-50"
                  >
                    {item}
                    <button
                      onClick={() => toggleFilter("category", item)}
                      className="ml-1 hover:text-orange-900"
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}
        </div>

        {/* Search results count when searching */}
        {searchTerm && (
          <div className="mb-4 text-sm text-gray-600">
            {`Found ${filteredJobs.length}
              ${filteredJobs.length === 1 ? "job" : "jobs"
              } for "${searchTerm}"`}
          </div>
        )}

        {/* Job Listings */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredJobs.length > 0 ? (
              filteredJobs
                .filter((job) => job.status === "Open")
                .map((job) => (
                  <div
                    key={job._id}
                    className={`bg-white rounded-lg border ${job.status === "Open"
                      ? "border-gray-200"
                      : "border-gray-200 opacity-75"
                      } overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200`}
                  >
                    <div className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex gap-4">
                          <div className="flex items-center justify-center rounded-md">
                            <img
                              src={
                                job.companyLogo
                                  ? `http://localhost:9000${job.companyLogo}`
                                  : "/api/placeholder/48/48"
                              }
                              alt="Company logo"
                              className="object-cover object-center rounded-full w-14 h-14"
                              onError={(e) => {
                                e.target.src = "/api/placeholder/48/48";
                              }}
                            />
                          </div>
                          <div>
                            <h2 className="mb-1 text-xl font-semibold text-gray-900">
                              {job.title}
                            </h2>
                            <p className="mb-3 text-sm text-gray-600">
                              {job.companyAddress}
                            </p>

                            <div className="flex flex-wrap gap-3">
                              <span
                                className={`inline-flex items-center text-xs px-2.5 py-1 rounded-full ${job.status === "Open"
                                  ? "bg-green-50 text-green-700"
                                  : "bg-gray-100 text-gray-600"
                                  }`}
                              >
                                {job.status}
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                                <MapPin size={12} />
                                {job.workType}
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                                <Clock size={12} />
                                {job.jobType}
                              </span>
                              {job.category && (
                                <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                                  <Briefcase size={12} />
                                  {job.category.name}
                                </span>
                              )}
                              <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                                <Users size={12} />
                                {job.positions} positions
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                                <Calendar size={12} />
                                Posted {formatDate(job.createdAt)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSaveJob(job._id);
                            }}
                            className="p-2 text-gray-400 hover:text-blue-600"
                            aria-label={
                              savedJobIds.includes(job._id)
                                ? "Unsave job"
                                : "Save job"
                            }
                          >
                            {savedJobIds.includes(job._id) ? (
                              <BookmarkCheck className="w-5 h-5 text-blue-600 fill-blue-600" />
                            ) : (
                              <Bookmark className="w-5 h-5" />
                            )}
                          </button>
                          <button
                            onClick={() => navigate(`/job-details/${job._id}`)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium
                              bg-white text-blue-600 border border-blue-200 hover:bg-blue-50`}
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
            ) : (
              <div className="p-8 text-center bg-white border border-gray-200 rounded-lg">
                <h3 className="mb-2 text-lg font-medium text-gray-900">
                  No jobs found
                </h3>
                <p className="text-gray-600">
                  {` Try adjusting your search or filters to find what you're`}
                  looking for.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
