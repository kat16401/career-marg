import { useEffect, useState } from "react";
import {
  FaFileAlt,
  FaSearch,
  FaFilter,
  FaPhone,
  FaEnvelope,
  FaCalendarAlt,
  FaSort,
  FaBriefcase,
  FaMapMarkerAlt,
  FaChevronDown,
} from "react-icons/fa";
import { ImSpinner8 } from "react-icons/im";
import { IoMdClose } from "react-icons/io";
import { motion, AnimatePresence } from "framer-motion";

const JobApplicants = () => {
  const [jobApplicants, setJobApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    jobTitle: "",
    workType: "",
    jobType: "",
    location: "",
    sortBy: "newest",
  });
  const [selectedCV, setSelectedCV] = useState(null);
  const [expandedApplicant, setExpandedApplicant] = useState(null);

  useEffect(() => {
    fetchApplicants();
  }, []);

  const fetchApplicants = async () => {
    const recruiterId = localStorage.getItem("UUID");
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:9000/api/job-application/recruiter/${recruiterId}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      const data = await response.json();
      setJobApplicants(data);
    } catch (error) {
      console.error("Error fetching job applicants:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Get unique values for filters
  const filterOptions = jobApplicants.reduce(
    (acc, applicant) => {
      // ... same logic
      if (
        applicant.jobId?.title &&
        !acc.jobTitles.includes(applicant.jobId.title)
      ) {
        acc.jobTitles.push(applicant.jobId.title);
      }
      if (
        applicant.jobId?.workType &&
        !acc.workTypes.includes(applicant.jobId.workType)
      ) {
        acc.workTypes.push(applicant.jobId.workType);
      }
      if (
        applicant.jobId?.jobType &&
        !acc.jobTypes.includes(applicant.jobId.jobType)
      ) {
        acc.jobTypes.push(applicant.jobId.jobType);
      }
      if (
        applicant.jobId?.companyAddress &&
        !acc.locations.includes(applicant.jobId.companyAddress)
      ) {
        acc.locations.push(applicant.jobId.companyAddress);
      }
      return acc;
    },
    { jobTitles: [], workTypes: [], jobTypes: [], locations: [] }
  );

  // Filter and sort applicants
  const filteredApplicants = jobApplicants
    .filter((applicant) => {
      const matchesSearch =
        filters.search === "" ||
        applicant.fullName
          .toLowerCase()
          .includes(filters.search.toLowerCase()) ||
        applicant.email.toLowerCase().includes(filters.search.toLowerCase()) ||
        applicant.phone.includes(filters.search);

      const matchesJobTitle =
        filters.jobTitle === "" || applicant.jobId?.title === filters.jobTitle;

      const matchesWorkType =
        filters.workType === "" ||
        applicant.jobId?.workType === filters.workType;

      const matchesJobType =
        filters.jobType === "" || applicant.jobId?.jobType === filters.jobType;

      const matchesLocation =
        filters.location === "" ||
        applicant.jobId?.companyAddress === filters.location;

      return (
        matchesSearch &&
        matchesJobTitle &&
        matchesWorkType &&
        matchesJobType &&
        matchesLocation
      );
    })
    .sort((a, b) => {
      if (filters.sortBy === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      } else if (filters.sortBy === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      } else if (filters.sortBy === "name") {
        return a.fullName.localeCompare(b.fullName);
      } else if (filters.sortBy === "match") {
        return (b.matchScore || 0) - (a.matchScore || 0);
      }
      return 0;
    });

  const handleFilterChange = (filterName, value) => {
    setFilters((prev) => ({ ...prev, [filterName]: value }));
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      jobTitle: "",
      workType: "",
      jobType: "",
      location: "",
      sortBy: "newest",
    });
  };

  const hasActiveFilters = () => {
    return (
      filters.search !== "" ||
      filters.jobTitle !== "" ||
      filters.workType !== "" ||
      filters.jobType !== "" ||
      filters.location !== ""
    );
  };

  const CVModal = ({ cv, onClose }) => {
    if (!cv) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 overflow-y-auto">
        <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center p-4 border-b">
            <h2 className="text-xl font-bold text-gray-800">Applicant CV</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <IoMdClose size={24} />
            </button>
          </div>
          <div className="p-6">
            <div className="mb-6">
              <h1 className="text-2xl font-bold">{cv.personalInfo.name}</h1>
              <p className="text-lg text-gray-600">{cv.personalInfo.title}</p>
              <div className="text-sm text-gray-500 mt-2">
                <p>{cv.personalInfo.email} | {cv.personalInfo.phone}</p>
                <p>{cv.personalInfo.location}</p>
                <p>{cv.personalInfo.summary}</p>
              </div>
            </div>

            {cv.experience?.length > 0 && (
              <div className="mb-4">
                <h3 className="font-bold text-lg border-b pb-1 mb-2">Experience</h3>
                {cv.experience.map((exp, i) => (
                  <div key={i} className="mb-3">
                    <div className="flex justify-between font-semibold">
                      <span>{exp.position}</span>
                      <span className="text-sm text-gray-500">{exp.duration}</span>
                    </div>
                    <p className="text-blue-600 font-medium">{exp.company}</p>
                    <p className="text-gray-700 text-sm mt-1">{exp.description}</p>
                  </div>
                ))}
              </div>
            )}

            {cv.education?.length > 0 && (
              <div className="mb-4">
                <h3 className="font-bold text-lg border-b pb-1 mb-2">Education</h3>
                {cv.education.map((edu, i) => (
                  <div key={i} className="mb-2">
                    <div className="flex justify-between font-semibold">
                      <span>{edu.degree}</span>
                      <span className="text-sm text-gray-500">{edu.year}</span>
                    </div>
                    <p>{edu.institution}</p>
                  </div>
                ))}
              </div>
            )}

            {cv.skills?.length > 0 && (
              <div className="mb-4">
                <h3 className="font-bold text-lg border-b pb-1 mb-2">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {cv.skills.map(s => (
                    <span key={s} className="bg-gray-100 px-2 py-1 rounded text-sm">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Skeleton Loading Component
  const SkeletonCard = () => (
    <motion.div
      initial={{ opacity: 0.5 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, repeat: Infinity, repeatType: "reverse" }}
      className="overflow-hidden bg-white border border-gray-100 rounded-lg shadow-sm"
    >
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div className="w-3/4 h-6 mb-2 bg-gray-200 rounded"></div>
          <div className="w-6 h-6 bg-gray-200 rounded"></div>
        </div>
        <div className="flex items-center">
          <div className="w-5 h-5 mr-2 bg-gray-200 rounded-full"></div>
          <div className="w-1/2 h-4 bg-gray-200 rounded"></div>
        </div>
      </div>

      <div className="p-5">
        <div className="space-y-3">
          <div className="flex items-center">
            <div className="w-5 h-5 mr-2 bg-gray-200 rounded-full"></div>
            <div className="w-3/4 h-4 bg-gray-200 rounded"></div>
          </div>
          <div className="flex items-center">
            <div className="w-5 h-5 mr-2 bg-gray-200 rounded-full"></div>
            <div className="w-2/3 h-4 bg-gray-200 rounded"></div>
          </div>
          <div className="flex items-center">
            <div className="w-5 h-5 mr-2 bg-gray-200 rounded-full"></div>
            <div className="w-1/2 h-4 bg-gray-200 rounded"></div>
          </div>
        </div>

        <div className="flex pt-4 mt-4 space-x-3 border-t border-gray-100">
          <div className="flex-grow h-10 bg-gray-200 rounded-md"></div>
          <div className="w-10 h-10 bg-gray-200 rounded-md"></div>
        </div>
      </div>
    </motion.div>
  );

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md p-6 border border-red-200 rounded-lg bg-red-50"
        >
          <h2 className="text-xl font-semibold text-red-700">
            Error Loading Applicants
          </h2>
          <p className="mt-2 text-red-600">{error}</p>
          <button
            onClick={fetchApplicants}
            className="flex items-center justify-center gap-2 px-4 py-2 mt-4 text-white transition-colors bg-red-600 rounded-lg hover:bg-red-700"
          >
            <ImSpinner8 className="animate-spin" />
            Try Again
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {selectedCV && <CVModal cv={selectedCV} onClose={() => setSelectedCV(null)} />}
      <div className="px-4 py-8 mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col mb-8 space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0"
        >
          <div>
            <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
              Job Applicants
            </h1>
            <p className="text-gray-500">
              Review and manage candidate applications
            </p>
          </div>
          {!loading && (
            <div className="px-3 py-1 text-sm text-gray-500 bg-white rounded-full shadow-xs">
              Showing {filteredApplicants.length} of {jobApplicants.length}
            </div>
          )}
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="p-4 mb-6 bg-white rounded-lg shadow-xs"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {/* Search */}
            <div className="relative lg:col-span-2">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FaSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search..."
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                className="w-full py-2 pl-10 pr-4 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              {filters.search && (
                <button
                  onClick={() => handleFilterChange("search", "")}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 transition-colors hover:text-gray-600"
                >
                  <IoMdClose />
                </button>
              )}
            </div>

            {/* Job Title */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FaBriefcase className="text-gray-400" />
              </div>
              <select
                value={filters.jobTitle}
                onChange={(e) => handleFilterChange("jobTitle", e.target.value)}
                className="w-full px-4 py-2 pl-10 text-sm bg-white border border-gray-200 rounded-lg outline-none appearance-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Positions</option>
                {filterOptions.jobTitles.map((job) => (
                  <option key={job} value={job}>
                    {job}
                  </option>
                ))}
              </select>
            </div>

            {/* Work Type */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FaBriefcase className="text-gray-400" />
              </div>
              <select
                value={filters.workType}
                onChange={(e) => handleFilterChange("workType", e.target.value)}
                className="w-full px-4 py-2 pl-10 text-sm bg-white border border-gray-200 rounded-lg outline-none appearance-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Work Types</option>
                {/* ... existing options */}
                {filterOptions.workTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div className="relative">
              {/* ... location select */}
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FaMapMarkerAlt className="text-gray-400" />
              </div>
              <select
                value={filters.location}
                onChange={(e) => handleFilterChange("location", e.target.value)}
                className="w-full px-4 py-2 pl-10 text-sm bg-white border border-gray-200 rounded-lg outline-none appearance-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Locations</option>
                {filterOptions.locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FaSort className="text-gray-400" />
              </div>
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange("sortBy", e.target.value)}
                className="w-full px-4 py-2 pl-10 text-sm bg-white border border-gray-200 rounded-lg outline-none appearance-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Name A-Z</option>
                <option value="match">Highest Match</option>
              </select>
            </div>
          </div>

          {/* Reset Filters */}
          {hasActiveFilters() && (
            <div className="flex justify-end mt-4">
              <button
                onClick={resetFilters}
                className="flex items-center px-3 py-1 text-sm text-gray-600 transition-colors bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                <IoMdClose className="mr-1" />
                Reset Filters
              </button>
            </div>
          )}
        </motion.div>

        {/* Content */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        ) : filteredApplicants.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-8 text-center bg-white rounded-lg shadow-xs"
          >
            {/* ... no results */}
            <div className="inline-flex items-center justify-center w-16 h-16 mb-4 text-gray-400 bg-gray-100 rounded-full">
              <FaFilter className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">
              No applicants found
            </h3>
            <p className="mt-2 text-gray-500">
              {hasActiveFilters()
                ? "Try adjusting your search criteria"
                : "No applications have been submitted yet"}
            </p>
            {hasActiveFilters() && (
              <button
                onClick={resetFilters}
                className="px-4 py-2 mt-4 text-sm text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                Clear Filters
              </button>
            )}
          </motion.div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {filteredApplicants.map((applicant) => (
                <motion.div
                  key={applicant._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden transition-shadow bg-white border border-gray-100 rounded-lg shadow-sm hover:shadow-md relative"
                >
                  {applicant.matchScore > 0 && (
                    <div className="absolute top-0 right-0 p-2 bg-green-100 text-green-800 text-xs font-bold rounded-bl-lg z-10">
                      {applicant.matchScore}% Match
                    </div>
                  )}
                  <div className="p-5 border-b border-gray-100">
                    <div className="flex items-start justify-between">
                      <div>
                        <h2 className="mb-1 text-lg font-semibold text-gray-800">
                          {applicant.fullName}
                        </h2>
                        <p className="flex items-center text-sm text-gray-500">
                          <FaBriefcase className="mr-2 text-gray-400" />
                          {applicant.jobId?.title || "No position specified"}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          setExpandedApplicant(
                            expandedApplicant === applicant._id
                              ? null
                              : applicant._id
                          )
                        }
                        className="p-1 text-gray-400 transition-colors rounded-full hover:bg-gray-100 hover:text-gray-600"
                      >
                        {expandedApplicant === applicant._id ? (
                          <IoMdClose />
                        ) : (
                          <FaChevronDown />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="p-5">
                    <div className="space-y-3">
                      <p className="flex items-center text-sm text-gray-700">
                        <FaEnvelope className="w-4 mr-2 text-gray-400" />
                        <a
                          href={`mailto:${applicant.email}`}
                          className="truncate hover:text-blue-600 hover:underline"
                        >
                          {applicant.email}
                        </a>
                      </p>
                      <p className="flex items-center text-sm text-gray-700">
                        <FaPhone className="w-4 mr-2 text-gray-400" />
                        <a
                          href={`tel:${applicant.phone}`}
                          className="hover:text-blue-600 hover:underline"
                        >
                          {applicant.phone}
                        </a>
                      </p>
                      <p className="flex items-center text-xs text-gray-500">
                        <FaCalendarAlt className="w-4 mr-2 text-gray-400" />
                        Applied{" "}
                        {new Date(applicant.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          }
                        )}
                      </p>
                    </div>

                    <AnimatePresence>
                      {expandedApplicant === applicant._id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="pt-4 mt-4 space-y-4 overflow-hidden border-t border-gray-100"
                        >
                          <div>
                            <h3 className="mb-2 text-xs font-medium tracking-wider text-gray-500 uppercase">
                              Job Details
                            </h3>
                            <div className="space-y-2">
                              <div className="flex items-center text-sm text-gray-700">
                                <FaMapMarkerAlt className="w-4 mr-2 text-gray-400" />
                                {applicant.jobId?.companyAddress ||
                                  "Location not specified"}
                              </div>
                              <div className="flex items-center text-sm text-gray-700">
                                <FaBriefcase className="w-4 mr-2 text-gray-400" />
                                Work Type:{" "}
                                {applicant.jobId?.workType || "Not specified"}
                              </div>
                              <div className="flex items-center text-sm text-gray-700">
                                <FaBriefcase className="w-4 mr-2 text-gray-400" />
                                Job Type:{" "}
                                {applicant.jobId?.jobType || "Not specified"}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex pt-4 mt-4 space-x-3 border-t border-gray-100">
                      {applicant.cvId ? (
                        <button
                          onClick={() => setSelectedCV(applicant.cvId)}
                          className="flex items-center justify-center flex-grow gap-2 px-4 py-2 text-sm text-white transition-colors bg-purple-600 rounded-md hover:bg-purple-700"
                        >
                          <FaFileAlt />
                          View System CV
                        </button>
                      ) : (
                        <a
                          href={`http://localhost:9000${applicant.pdf}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center flex-grow gap-2 px-4 py-2 text-sm text-white transition-colors bg-blue-600 rounded-md hover:bg-blue-700"
                        >
                          <FaFileAlt />
                          View Resume
                        </a>
                      )}

                      <button
                        className="flex items-center justify-center p-2 text-gray-700 transition-colors border border-gray-200 rounded-md hover:bg-gray-50"
                        onClick={() => window.open(`mailto:${applicant.email}`)}
                        title="Email Applicant"
                      >
                        <FaEnvelope />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobApplicants;
