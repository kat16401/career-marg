import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import SearchBar from "../components/SearchBar";
import { Link } from "react-router-dom";
import {
  FaBriefcase,
  FaMapMarkerAlt,
  FaRegClock,
  FaUsers,
} from "react-icons/fa";

const Home = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    fetch("http://localhost:9000/api/jobs")
      .then((res) => res.json())
      .then((data) => {
        // Filter only open jobs and sort by creation date
        const openJobs = data.jobs.filter((job) => job.status === "Open");
        const sortedJobs = openJobs.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setJobs(sortedJobs.slice(0, 6)); // Get only the latest 6 jobs
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch jobs", err);
        setIsLoading(false);
      });
  }, []);

  const handleJobClick = (id) => {
    navigate(`/job-details/${id}`);
  };

  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.companyAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.category?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      {/* Hero Section */}
      <div className="relative overflow-hidden text-white bg-gradient-to-r from-blue-900 to-indigo-800">
        <div className="absolute inset-0 bg-pattern opacity-10"></div>
        <div className="container px-4 py-20 mx-auto text-center md:py-32">
          <div className="inline-block px-4 py-2 mb-4 text-sm font-medium tracking-wider text-blue-100 bg-blue-800 rounded-full bg-opacity-30">
            YOUR CAREER JOURNEY STARTS HERE
          </div>
          <h1 className="mb-6 text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">
            Search, Apply & <br className="hidden sm:block" />
            <span className="text-blue-300">Get Your Dream Jobs</span>
          </h1>
          <p className="max-w-2xl mx-auto mb-10 text-lg text-blue-100">
            Join thousands of professionals finding new opportunities every day.
            The perfect career move is just a search away.
          </p>

          {/* Search component with shadow effect */}
          <div className="max-w-3xl mx-auto transform translate-y-8">
            <SearchBar onSearch={setSearchTerm} />
          </div>
        </div>
      </div>
      {/* Latest Jobs Section */}
      <div className="container px-4 py-12 mx-auto max-w-7xl">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-800">
            Latest Job Openings
          </h2>
          <Link
            to="/jobs"
            className="font-medium text-blue-600 hover:text-blue-800"
          >
            View All Jobs →
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <div
                  key={job._id}
                  className="relative overflow-hidden transition-all duration-300 bg-white border border-gray-100 shadow-sm cursor-pointer rounded-xl hover:shadow-md hover:border-blue-200 group"
                  onClick={() => handleJobClick(job._id)}
                >
                  <div className="p-6">
                    {/* Company Logo with improved positioning */}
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

                    {/* Job Title with hover effect */}
                    <h3 className="pr-16 text-xl font-semibold text-gray-900 group-hover:text-blue-700">
                      {job.title}
                    </h3>

                    {/* Category */}
                    {job.category?.name && (
                      <p className="mt-1 text-sm text-gray-600">
                        {job.category.name}
                      </p>
                    )}

                    {/* Location with icon */}
                    <div className="flex items-center mt-2 text-sm text-gray-600">
                      <FaMapMarkerAlt className="mr-2 text-gray-400" />
                      {job.companyAddress}
                    </div>

                    {/* About Job with better formatting */}
                    <div className="pt-4 mt-4 mb-4 border-t border-gray-100">
                      <p className="text-sm text-gray-700 line-clamp-2">
                        {job.aboutJob?.substring(0, 100)}...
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
                          <FaUsers className="mr-1" /> {job.positions} Position
                          {job.positions > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>

                    {/* Bottom section with date and button */}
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
              ))
            ) : (
              <div className="col-span-3 p-10 text-center">
                <div className="p-6 bg-white rounded-lg shadow-sm">
                  <p className="text-lg text-gray-500">
                    No job openings match your search criteria
                  </p>
                  <button
                    onClick={() => setSearchTerm("")}
                    className="px-4 py-2 mt-4 text-sm font-medium text-blue-700 border border-blue-700 rounded-full hover:bg-blue-50"
                  >
                    Clear Search
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
