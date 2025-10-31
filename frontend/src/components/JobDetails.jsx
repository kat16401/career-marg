import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Calendar,
  MapPin,
  Building,
  Clock,
  Award,
  Briefcase,
  Share2,
  ArrowLeft,
  Users,
  Star,
  Globe,
  AlertTriangle,
} from "lucide-react";
import axios from "axios";

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null); // Initialize as null instead of undefined
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `http://localhost:9000/api/jobs/${id}`,
          { withCredentials: true }
        );

        // Axios wraps the response in a data property
        if (response.data && response.data.job) {
          setJob(response.data.job);
        } else {
          throw new Error("Job data not found in response");
        }
      } catch (err) {
        setError(err.message || "Failed to fetch job details");
        console.error("Fetch job error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [id]);

  const handleApplyClick = () => {
    navigate(`/jobseeker-dashboard/apply`, { state: { job } });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `${job?.title} at ${job?.companyAddress || "Company"}`,
        text: `Check out this job opportunity: ${job?.title} at ${
          job?.companyAddress || "Company"
        }`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Job link copied to clipboard!");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="w-16 h-16 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
        <p className="mt-4 text-gray-600">Loading job details...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-50">
        <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md">
          <div className="flex justify-center mb-6">
            <div className="p-3 bg-red-100 rounded-full">
              <svg
                className="w-10 h-10 text-red-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                ></path>
              </svg>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center text-gray-800">
            Job Not Found
          </h1>
          <p className="mt-3 text-center text-gray-600">
            {error || "We couldn't find the job you're looking for."}
          </p>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-full px-6 py-3 mt-6 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back to Jobs
          </button>
        </div>
      </div>
    );
  }

  // Safely convert text fields to arrays
  const convertToArray = (field) => {
    if (!field) return [];
    if (Array.isArray(field)) return field;
    return field.split("\n").filter((item) => item.trim());
  };

  const requirementsList = convertToArray(job.requirements);
  const responsibilitiesList = convertToArray(job.responsibilities);
  const benefitsList = convertToArray(job.benefits);
  const whyWorkWithUsList = convertToArray(job.whyWorkWithUs);

  const isJobseeker = localStorage.getItem("role") === "jobseeker";
  const isJobClosed = job.status === "Closed";

  return (
    <div className="min-h-screen pb-12 bg-gray-50">
      {/* Back button */}
      <div className="max-w-5xl px-4 pt-6 mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 transition-colors hover:text-blue-600"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to jobs
        </button>
      </div>

      {/* Job closed notification */}
      {isJobClosed && (
        <div className="max-w-5xl px-4 mx-auto mt-4">
          <div className="p-4 border rounded-lg shadow-sm bg-amber-50 border-amber-200">
            <div className="flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-amber-500" />
              <p className="font-medium text-amber-800">
                This job posting is no longer accepting applications
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="max-w-5xl px-4 mx-auto mt-4">
        {/* Job header card */}
        <div className="p-8 bg-white rounded-lg shadow-sm">
          <div className="flex flex-col gap-6 md:flex-row md:items-center">
            {/* Company logo */}
            <div className="flex-shrink-0">
              {job.companyLogo ? (
                <img
                  src={`http://localhost:9000${job.companyLogo}`}
                  alt={`${job.companyAddress || "Company"} Logo`}
                  className="object-cover w-20 h-20 border border-gray-100 rounded-lg shadow-sm"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "https://via.placeholder.com/80";
                  }}
                />
              ) : (
                <div className="flex items-center justify-center w-20 h-20 text-2xl font-bold text-white rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
                  {(job.companyAddress || "C").charAt(0)}
                </div>
              )}
            </div>

            {/* Job info */}
            <div className="flex-grow">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-gray-800">
                  {job.title}
                </h1>
                {job.category?.name && (
                  <span className="px-2 py-1 ml-2 text-xs font-medium text-blue-800 bg-blue-100 rounded">
                    {job.category.name}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center mt-2 text-gray-600 gap-x-4 gap-y-2">
                {job.companyAddress && (
                  <div className="flex items-center">
                    <Building className="w-4 h-4 mr-1.5 text-gray-500" />
                    <span>{job.companyAddress}</span>
                  </div>
                )}

                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1.5 text-gray-500" />
                  <span>{job.workType} position</span>
                </div>

                {job.positions && (
                  <div className="flex items-center">
                    <Users className="w-4 h-4 mr-1.5 text-gray-500" />
                    <span>{job.positions} positions</span>
                  </div>
                )}
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mt-4">
                {job.workType && (
                  <span className="flex items-center px-3 py-1 text-sm font-medium text-blue-800 bg-blue-100 rounded-full">
                    <Globe className="w-3.5 h-3.5 mr-1" />
                    {job.workType}
                  </span>
                )}

                {job.jobType && (
                  <span className="flex items-center px-3 py-1 text-sm font-medium text-green-800 bg-green-100 rounded-full">
                    <Clock className="w-3.5 h-3.5 mr-1" />
                    {job.jobType}
                  </span>
                )}
              </div>
            </div>

            {/* Apply button for desktop - only if job is open */}
            <div className="hidden md:block">
              {isJobClosed ? (
                <span className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg inline-block">
                  Closed
                </span>
              ) : localStorage.getItem("role") === "recruiter" ? (
                <></>
              ) : (
                <button
                  className="px-6 py-2.5 text-white transition-all bg-blue-600 rounded-lg shadow hover:bg-blue-700 hover:shadow-md"
                  onClick={
                    isJobseeker ? handleApplyClick : () => navigate("/signup")
                  }
                >
                  Apply Now
                </button>
              )}
            </div>
          </div>

          {/* Action buttons for mobile */}
          <div className="flex gap-3 mt-6 md:hidden">
            {isJobClosed ? (
              <span className="flex-1 px-4 py-2.5 text-center text-gray-700 bg-gray-100 rounded-lg">
                Job Closed
              </span>
            ) : localStorage.getItem("role") === "recruiter" ? (
              <></>
            ) : (
              <button
                className="flex-1 px-4 py-2.5 text-white transition-all bg-blue-600 rounded-lg shadow hover:bg-blue-700 hover:shadow-md"
                onClick={
                  isJobseeker ? handleApplyClick : () => navigate("/signup")
                }
              >
                Apply Now
              </button>
            )}

            <button
              className="px-4 py-2.5 text-gray-700 transition-all bg-gray-100 rounded-lg hover:bg-gray-200"
              onClick={handleShare}
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>

          {/* Posted date */}
          {job.createdAt && (
            <div className="flex items-center pt-4 mt-6 text-sm text-gray-500 border-t border-gray-100">
              <Calendar className="w-4 h-4 mr-1.5" />
              Posted on{" "}
              {new Date(job.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
              {/* Share button for desktop */}
              <button
                className="items-center hidden ml-auto text-blue-600 md:flex hover:text-blue-700"
                onClick={handleShare}
              >
                <Share2 className="w-4 h-4 mr-1.5" />
                Share Job
              </button>
            </div>
          )}
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 gap-6 mt-6 lg:grid-cols-3">
          {/* Left column - Main job details */}
          <div className="lg:col-span-2">
            <div className="p-8 bg-white rounded-lg shadow-sm">
              {job.aboutJob && (
                <section className="mb-8">
                  <h2 className="flex items-center text-xl font-bold text-gray-800">
                    <Briefcase className="w-5 h-5 mr-2 text-blue-600" />
                    About this job
                  </h2>
                  <div className="h-0.5 mb-4 bg-blue-100 w-full"></div>
                  <p className="leading-relaxed text-gray-700">
                    {job.aboutJob}
                  </p>
                </section>
              )}

              {responsibilitiesList.length > 0 && (
                <section className="mb-8">
                  <h2 className="flex items-center text-xl font-bold text-gray-800">
                    <Star className="w-5 h-5 mr-2 text-blue-600" />
                    Key Responsibilities
                  </h2>
                  <div className="h-0.5 mb-4 bg-blue-100 w-full"></div>
                  <ul className="space-y-3 text-gray-700">
                    {responsibilitiesList.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <div className="flex-shrink-0 w-5 h-5 mt-1">
                          <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                        </div>
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {requirementsList.length > 0 && (
                <section className="mb-8">
                  <h2 className="flex items-center text-xl font-bold text-gray-800">
                    <Award className="w-5 h-5 mr-2 text-blue-600" />
                    Requirements
                  </h2>
                  <div className="h-0.5 mb-4 bg-blue-100 w-full"></div>
                  <ul className="space-y-3 text-gray-700">
                    {requirementsList.map((item, index) => (
                      <li key={index} className="flex items-start">
                        <div className="flex-shrink-0 w-5 h-5 mt-1">
                          <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                        </div>
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>

          {/* Right column - Sidebar */}
          <div className="space-y-6">
            {/* Company info */}
            {job.aboutCompany && (
              <div className="p-6 bg-white rounded-lg shadow-sm">
                <h2 className="flex items-center text-lg font-bold text-gray-800">
                  <Building className="w-4 h-4 mr-2 text-blue-600" />
                  About the Company
                </h2>
                <div className="h-0.5 mb-4 bg-blue-100 w-full"></div>
                <p className="text-sm leading-relaxed text-gray-700">
                  {job.aboutCompany}
                </p>
              </div>
            )}

            {/* Benefits */}
            {benefitsList.length > 0 && (
              <div className="p-6 bg-white border-l-4 border-green-500 rounded-lg shadow-sm">
                <h2 className="flex items-center text-lg font-bold text-gray-800">
                  <Star className="w-4 h-4 mr-2 text-green-600" />
                  Benefits
                </h2>
                <div className="h-0.5 mb-4 bg-green-100 w-full"></div>
                <ul className="space-y-2 text-sm text-gray-700">
                  {benefitsList.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <svg
                        className="w-4 h-4 mt-0.5 mr-2 text-green-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 13l4 4L19 7"
                        ></path>
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Why Work With Us */}
            {whyWorkWithUsList.length > 0 && (
              <div className="p-6 bg-white border-l-4 border-blue-500 rounded-lg shadow-sm">
                <h2 className="flex items-center text-lg font-bold text-gray-800">
                  <Star className="w-4 h-4 mr-2 text-blue-600" />
                  Why Work With Us?
                </h2>
                <div className="h-0.5 mb-4 bg-blue-100 w-full"></div>
                <ul className="space-y-2 text-sm text-gray-700">
                  {whyWorkWithUsList.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <svg
                        className="w-4 h-4 mt-0.5 mr-2 text-blue-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M5 13l4 4L19 7"
                        ></path>
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Apply button (sticky for desktop) - only if job is open */}
            {localStorage.getItem("role") === "recruiter" ? (
              <></>
            ) : (
              !isJobClosed && (
                <div className="sticky hidden top-6 lg:block">
                  <div className="p-6 text-center rounded-lg shadow-sm bg-blue-50">
                    <h3 className="mb-3 font-medium text-gray-800">
                      Ready to apply?
                    </h3>
                    <button
                      className="w-full px-6 py-3 text-white transition-all bg-blue-600 rounded-lg shadow hover:bg-blue-700 hover:shadow-md"
                      onClick={
                        isJobseeker
                          ? handleApplyClick
                          : () => navigate("/signup")
                      }
                    >
                      Apply for this position
                    </button>
                    <p className="mt-3 text-xs text-gray-500">
                      {`You'll be redirected to our application form`}
                    </p>
                  </div>
                </div>
              )
            )}

            {/* Job category info */}
            {job.category && (
              <div className="p-6 bg-white rounded-lg shadow-sm">
                <h2 className="flex items-center text-lg font-bold text-gray-800">
                  <Briefcase className="w-4 h-4 mr-2 text-blue-600" />
                  Job Category
                </h2>
                <div className="h-0.5 mb-4 bg-blue-100 w-full"></div>
                <div className="text-sm text-gray-700">
                  <p className="font-medium">{job.category.name}</p>
                  {job.category.description && (
                    <p className="mt-1 text-gray-600">
                      {job.category.description}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom apply section - Mobile only - only if job is open */}
        {localStorage.getItem("role") === "recruiter" ? (
          <></>
        ) : (
          !isJobClosed && (
            <div
              className={`fixed bottom-0 left-0 right-0 p-3 bg-white border-t border-gray-200 shadow-lg md:hidden`}
            >
              <button
                className="w-full px-6 py-3 text-white transition-all bg-blue-600 rounded-lg shadow-lg hover:bg-blue-700"
                onClick={
                  isJobseeker ? handleApplyClick : () => navigate("/signup")
                }
              >
                Apply for this position
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default JobDetails;
