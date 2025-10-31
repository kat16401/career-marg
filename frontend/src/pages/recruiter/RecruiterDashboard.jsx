import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import {
  BriefcaseIcon,
  CloseIcon,
  CodeIcon,
  EmailIcon,
  FilterIcon,
  LocationIcon,
  SearchIcon,
  SpinnerIcon,
} from "../../assets/icons/Icon";

const Chip = ({ children, color = "blue", onClose }) => {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-700 border border-blue-100",
    purple: "bg-purple-50 text-purple-700 border border-purple-100",
    orange: "bg-orange-50 text-orange-700 border border-orange-100",
    gray: "bg-gray-100 text-gray-500 border border-gray-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full transition-all ${colorClasses[color]}`}
    >
      {children}
      {onClose && (
        <button
          onClick={onClose}
          className="ml-1.5 transition-opacity hover:opacity-70 focus:outline-none"
          aria-label="Remove"
        >
          <CloseIcon className="w-3 h-3" />
        </button>
      )}
    </span>
  );
};

const Button = ({
  children,
  variant = "primary",
  onClick,
  className = "",
  size = "md",
  icon,
}) => {
  const baseClasses =
    "font-medium rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 inline-flex items-center justify-center";

  const variantClasses = {
    primary:
      "bg-indigo-600 hover:bg-indigo-700 text-white focus:ring-indigo-500 shadow-sm",
    secondary:
      "bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 focus:ring-indigo-500",
    text: "text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 bg-transparent",
  };

  const sizeClasses = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4 py-2 text-sm gap-2",
    lg: "px-5 py-2.5 text-base gap-2",
  };

  return (
    <button
      onClick={onClick}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </button>
  );
};

const SkeletonPulse = ({ className = "" }) => (
  <div className={`bg-gray-200 animate-pulse rounded ${className}`}></div>
);

const SkeletonCard = () => (
  <div className="overflow-hidden transition-all duration-300 bg-white border border-gray-100 shadow-sm rounded-xl">
    <div className="p-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <SkeletonPulse className="w-12 h-12 rounded-full" />
          <div className="space-y-2">
            <SkeletonPulse className="w-32 h-4 rounded" />
            <SkeletonPulse className="w-24 h-3 rounded" />
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <SkeletonPulse className="w-full h-3 rounded" />
        <SkeletonPulse className="w-4/5 h-3 rounded" />
      </div>

      <div className="mt-5">
        <SkeletonPulse className="w-16 h-3 mb-2 rounded" />
        <div className="flex gap-2">
          <SkeletonPulse className="w-16 h-6 rounded-full" />
          <SkeletonPulse className="w-16 h-6 rounded-full" />
        </div>
      </div>

      <div className="mt-5">
        <SkeletonPulse className="w-16 h-3 mb-2 rounded" />
        <div className="flex gap-2">
          <SkeletonPulse className="w-16 h-6 rounded-full" />
          <SkeletonPulse className="w-16 h-6 rounded-full" />
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 mt-6 border-t border-gray-100">
        <SkeletonPulse className="w-8 h-8 rounded-full" />
        <SkeletonPulse className="w-24 h-8 rounded-lg" />
      </div>
    </div>
  </div>
);

const LoadingOverlay = () => (
  <div className="min-h-screen bg-gray-50">
    <div className="px-4 py-8 mx-auto max-w-7xl">
      {/* Header skeleton */}
      <div className="flex flex-col mb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <SkeletonPulse className="w-56 h-8 rounded" />
          <SkeletonPulse className="h-4 rounded w-72" />
        </div>
        <SkeletonPulse className="h-4 mt-2 rounded w-36 sm:mt-0" />
      </div>

      {/* Search and filters skeleton */}
      <div className="p-6 mb-8 bg-white shadow-sm rounded-xl">
        <SkeletonPulse className="w-full h-10 rounded-lg" />
        <div className="grid grid-cols-1 gap-6 mt-6 sm:grid-cols-3">
          <div className="space-y-2">
            <SkeletonPulse className="w-20 h-4 rounded" />
            <SkeletonPulse className="w-full h-10 rounded-lg" />
          </div>
          <div className="space-y-2">
            <SkeletonPulse className="w-16 h-4 rounded" />
            <SkeletonPulse className="w-full h-10 rounded-lg" />
          </div>
          <div className="space-y-2">
            <SkeletonPulse className="w-20 h-4 rounded" />
            <SkeletonPulse className="w-full h-10 rounded-lg" />
          </div>
        </div>
      </div>

      {/* Grid skeleton */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  </div>
);

const EmptyState = ({ clearFilters }) => (
  <div className="p-12 text-center bg-white shadow-sm rounded-xl">
    <div className="inline-flex items-center justify-center w-16 h-16 text-indigo-300 rounded-full bg-indigo-50">
      <FilterIcon className="w-8 h-8" />
    </div>
    <h3 className="mt-4 text-lg font-medium text-gray-900">
      No candidates found
    </h3>
    <p className="max-w-md mx-auto mt-2 text-gray-500">
      Try adjusting your search or filter criteria to find matching candidates.
    </p>
    <Button onClick={clearFilters} className="mt-6" size="md">
      Clear All Filters
    </Button>
  </div>
);

const RecruiterDashboard = () => {
  const [jobseekers, setJobseekers] = useState([]);
  const [filteredJobseekers, setFilteredJobseekers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    location: "all",
    skills: [],
    interests: [],
  });
  const [availableFilters, setAvailableFilters] = useState({
    skills: [],
    locations: [],
    interests: [],
  });

  const navigate = useNavigate();

  // Fetch jobseekers from API
  useEffect(() => {
    const fetchJobseekers = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:9000/api/users", {
          headers: { Authorization: `Bearer ${token}` },
        });

        // Filter only jobseekers who are open to work
        const openToWorkJobseekers = res?.data.filter(
          (user) => user.openToWork === true && user.role === "jobseeker"
        );

        setJobseekers(openToWorkJobseekers);
        setFilteredJobseekers(openToWorkJobseekers);

        // Extract available filters from the data
        const skills = Array.from(
          new Set(openToWorkJobseekers.flatMap((user) => user.skills))
        ).filter(Boolean);
        const locations = Array.from(
          new Set(
            openToWorkJobseekers.map((user) => user.location).filter(Boolean)
          )
        );
        const interests = Array.from(
          new Set(
            openToWorkJobseekers
              .flatMap(
                (user) => user.interests?.map((interest) => interest.name) || []
              )
              .filter(Boolean)
          )
        );

        setAvailableFilters({
          skills,
          locations,
          interests,
        });
      } catch (error) {
        console.error("Failed to fetch jobseekers", error);
        setError("Failed to load jobseekers. Please try again later.");
      } finally {
        // Simulate a minimum loading time for better UX
        setTimeout(() => {
          setLoading(false);
        }, 800);
      }
    };

    fetchJobseekers();
  }, []);

  // Apply filters whenever filters or search term changes
  useEffect(() => {
    if (!Array.isArray(jobseekers)) {
      setFilteredJobseekers([]);
      return;
    }

    const filtered = jobseekers.filter((jobseeker) => {
      // Search term filter
      const matchesSearch =
        searchTerm === "" ||
        jobseeker?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (Array.isArray(jobseeker?.skills) &&
          jobseeker.skills.some((skill) =>
            skill?.toLowerCase().includes(searchTerm.toLowerCase())
          )) ||
        jobseeker?.bio?.toLowerCase().includes(searchTerm.toLowerCase());

      // Location filter
      const matchesLocation =
        filters.location === "all" || jobseeker?.location === filters.location;

      // Skills filter
      const matchesSkills =
        filters.skills.length === 0 ||
        (Array.isArray(jobseeker?.skills) &&
          filters.skills.every((skill) => jobseeker.skills.includes(skill)));

      // Interests filter
      const matchesInterests =
        filters.interests.length === 0 ||
        (Array.isArray(jobseeker?.interests) &&
          filters.interests.every((interest) =>
            jobseeker.interests.some((i) => i.name === interest)
          ));

      return (
        matchesSearch && matchesLocation && matchesSkills && matchesInterests
      );
    });

    setFilteredJobseekers(filtered);
  }, [jobseekers, searchTerm, filters]);

  const toggleFilter = (filterType, value) => {
    if (filterType === "location") {
      setFilters({ ...filters, [filterType]: value });
    } else {
      setFilters({
        ...filters,
        [filterType]: filters[filterType].includes(value)
          ? filters[filterType].filter((item) => item !== value)
          : [...filters[filterType], value],
      });
    }
  };

  const clearFilters = () => {
    setFilters({
      location: "all",
      skills: [],
      interests: [],
    });
    setSearchTerm("");
  };

  const truncateBio = (bio) => {
    if (!bio) return "No bio available";
    const words = bio.split(" ");
    if (words.length > 20) {
      return words.slice(0, 20).join(" ") + "...";
    }
    return bio;
  };

  if (loading) {
    return <LoadingOverlay />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen p-6 bg-gray-50">
        <div className="max-w-md p-8 border border-red-100 rounded-lg shadow-sm bg-red-50">
          <h2 className="text-xl font-semibold text-red-700">
            Error Loading Data
          </h2>
          <p className="mt-3 text-red-600">{error}</p>
          <Button
            onClick={() => window.location.reload()}
            className="mt-6"
            icon={<SpinnerIcon className="w-4 h-4 animate-spin" />}
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="px-4 py-8 mx-auto max-w-7xl">
        <div className="flex flex-col mb-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Talent Pool</h1>
            <p className="mt-2 text-gray-600">
              Discover jobseekers who are actively looking for opportunities
            </p>
          </div>
          <div className="px-4 py-2 mt-2 text-sm font-medium text-gray-500 bg-white border border-gray-100 rounded-full shadow-sm sm:mt-0">
            <span className="font-semibold text-indigo-600">
              {filteredJobseekers.length}
            </span>{" "}
            of {jobseekers.length} candidates
          </div>
        </div>

        {/* Search and Filters */}
        <div className="p-6 mb-8 bg-white border border-gray-100 shadow-sm rounded-xl">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 pointer-events-none">
                <SearchIcon className="w-5 h-5" />
              </div>
              <input
                type="text"
                placeholder="Search by name, skills, or bio..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full py-2.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-gray-50 transition-all"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 transition-colors hover:text-gray-600"
                >
                  <CloseIcon className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Advanced Filters */}
          <div className="grid grid-cols-1 gap-6 mt-6 sm:grid-cols-3">
            {/* Location Filter */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Location
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 pointer-events-none">
                  <LocationIcon className="w-5 h-5" />
                </div>
                <select
                  value={filters.location}
                  onChange={(e) => toggleFilter("location", e.target.value)}
                  className="w-full py-2.5 pl-10 pr-4 bg-gray-50 border border-gray-300 rounded-lg outline-none appearance-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                >
                  <option value="all">All Locations</option>
                  {availableFilters.locations.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* Skills Filter */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Skills
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 pointer-events-none">
                  <CodeIcon className="w-5 h-5" />
                </div>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      toggleFilter("skills", e.target.value);
                      e.target.value = "";
                    }
                  }}
                  className="w-full py-2.5 pl-10 pr-4 bg-gray-50 border border-gray-300 rounded-lg outline-none appearance-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                >
                  <option value="">Select Skills</option>
                  {availableFilters?.skills
                    .filter((skill) => !filters.skills.includes(skill))
                    .map((skill) => (
                      <option key={skill} value={skill}>
                        {skill}
                      </option>
                    ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
              {filters.skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {filters.skills.map((skill) => (
                    <Chip
                      key={skill}
                      color="blue"
                      onClose={() => toggleFilter("skills", skill)}
                    >
                      {skill}
                    </Chip>
                  ))}
                </div>
              )}
            </div>

            {/* Interests Filter */}
            <div>
              <label className="block mb-2 text-sm font-medium text-gray-700">
                Interests
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 pointer-events-none">
                  <BriefcaseIcon className="w-5 h-5" />
                </div>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) {
                      toggleFilter("interests", e.target.value);
                      e.target.value = "";
                    }
                  }}
                  className="w-full py-2.5 pl-10 pr-4 bg-gray-50 border border-gray-300 rounded-lg outline-none appearance-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                >
                  <option value="">Select Interests</option>
                  {availableFilters.interests
                    .filter((interest) => !filters.interests.includes(interest))
                    .map((interest) => (
                      <option key={interest} value={interest}>
                        {interest}
                      </option>
                    ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
              {filters.interests.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {filters.interests.map((interest) => (
                    <Chip
                      key={interest}
                      color="purple"
                      onClose={() => toggleFilter("interests", interest)}
                    >
                      {interest}
                    </Chip>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Active Filters */}
          {(filters.location !== "all" ||
            filters.skills.length > 0 ||
            filters.interests.length > 0 ||
            searchTerm) && (
            <div className="flex flex-wrap items-center gap-3 pt-4 mt-6 border-t border-gray-100">
              <span className="text-sm font-medium text-gray-500">
                Active filters:
              </span>
              {filters.location !== "all" && (
                <Chip
                  color="blue"
                  onClose={() => toggleFilter("location", "all")}
                >
                  <LocationIcon className="w-3 h-3 mr-1" />
                  {filters.location}
                </Chip>
              )}
              {searchTerm && (
                <Chip color="orange" onClose={() => setSearchTerm("")}>
                  <SearchIcon className="w-3 h-3 mr-1" />
                  {searchTerm.length > 10
                    ? searchTerm.substring(0, 10) + "..."
                    : searchTerm}
                </Chip>
              )}
              <Button
                variant="text"
                size="sm"
                onClick={clearFilters}
                className="ml-2"
                icon={<CloseIcon className="w-3 h-3" />}
              >
                Clear all
              </Button>
            </div>
          )}
        </div>

        {/* Jobseekers Grid */}
        {filteredJobseekers.length === 0 ? (
          <EmptyState clearFilters={clearFilters} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredJobseekers?.map((jobseeker) => (
              <div
                key={jobseeker._id}
                className="overflow-hidden transition-all duration-300 bg-white border border-gray-100 shadow-sm rounded-xl hover:shadow-md group"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <img
                        src={
                          "http://localhost:9000" + jobseeker.profilePicture ||
                          "http://localhost:9000" +
                            "/images/default-profile.png"
                        }
                        alt={jobseeker.name}
                        className="object-cover w-12 h-12 rounded-full ring-2 ring-gray-100"
                      />
                      <div>
                        <h2 className="font-semibold text-gray-800">
                          {jobseeker.name}
                        </h2>
                        <p className="text-sm text-gray-500 flex items-center gap-1.5">
                          <LocationIcon className="w-3.5 h-3.5" />
                          {jobseeker.location || "Location not specified"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {truncateBio(jobseeker.bio)}
                    </p>
                  </div>

                  <div className="mt-5">
                    <h3 className="mb-2 text-xs font-medium tracking-wider text-gray-500 uppercase">
                      Skills
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {jobseeker.skills.slice(0, 3).map((skill) => (
                        <Chip key={skill} color="blue">
                          {skill}
                        </Chip>
                      ))}
                      {jobseeker.skills.length > 3 && (
                        <Chip color="gray">+{jobseeker.skills.length - 3}</Chip>
                      )}
                    </div>
                  </div>

                  <div className="mt-5">
                    <h3 className="mb-2 text-xs font-medium tracking-wider text-gray-500 uppercase">
                      Open to
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {jobseeker.interests?.slice(0, 3).map((interest) => (
                        <Chip key={interest.name} color="purple">
                          {interest.name}
                        </Chip>
                      ))}
                      {jobseeker.interests?.length > 3 && (
                        <Chip color="gray">
                          +{jobseeker.interests.length - 3}
                        </Chip>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-6 border-t border-gray-100">
                    <div className="flex space-x-2">
                      <button
                        className="p-2 text-gray-400 transition-colors rounded-full hover:text-indigo-600 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                        onClick={() => window.open(`mailto:${jobseeker.email}`)}
                        aria-label="Email"
                        title="Email"
                      >
                        <EmailIcon className="w-5 h-5" />
                      </button>
                    </div>
                    <Button
                      onClick={() =>
                        navigate(
                          `/recruiter-dashboard/jobseeker-profile/${jobseeker._id}`
                        )
                      }
                      size="sm"
                      className="transform translate-y-0 opacity-90 group-hover:opacity-100 group-hover:translate-y-0"
                    >
                      View Profile
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

Chip.propTypes = {
  children: PropTypes.node.isRequired,
  color: PropTypes.oneOf(["blue", "purple", "orange", "gray"]),
  onClose: PropTypes.func,
};

Button.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(["primary", "secondary", "text"]),
  onClick: PropTypes.func,
  className: PropTypes.string,
  size: PropTypes.oneOf(["sm", "md", "lg"]),
  icon: PropTypes.node,
};

EmptyState.propTypes = {
  clearFilters: PropTypes.func.isRequired,
};

SkeletonPulse.propTypes = {
  className: PropTypes.string,
};

export default RecruiterDashboard;
