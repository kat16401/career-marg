import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { FileText, Check, AlertTriangle, X, ArrowLeft } from "lucide-react";
import { toast } from "react-toastify";

const JobApplication = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { job } = location.state || {};
  const [userId, setUserId] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    pdf: null,
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({
    type: null, // "success", "error"
    message: "",
  });
  const [fileName, setFileName] = useState("");
  const [savedCV, setSavedCV] = useState(null);
  const [savedCVList, setSavedCVList] = useState([]); // List of all CVs
  const [useSavedCV, setUseSavedCV] = useState(false);

  // Simple keyword matching algorithm
  const calculateMatchScore = (cv, job) => {
    if (!job || !cv) return 0;

    const jobText = `${job.title} ${job.description} ${job.requirements}`.toLowerCase();
    const jobTokens = jobText.split(/\W+/).filter(t => t.length > 2);
    const uniqueJobTokens = [...new Set(jobTokens)];

    let matchCount = 0;

    // Check Skills
    if (cv.skills) {
      cv.skills.forEach(skill => {
        if (jobText.includes(skill.toLowerCase())) matchCount += 2; // Skills weight more
      });
    }

    // Check Experience
    if (cv.experience) {
      const expText = cv.experience.map(e => `${e.position} ${e.description}`).join(" ").toLowerCase();
      uniqueJobTokens.forEach(token => {
        if (expText.includes(token)) matchCount += 1;
      });
    }

    // Normalize to 0-100 (rough approximation)
    const maxScore = uniqueJobTokens.length * 2; // rough max potential
    let percentage = Math.round((matchCount / maxScore) * 100);
    return Math.min(percentage, 100); // Cap at 100
  };

  useEffect(() => {
    // Get userId from localStorage
    const storedUserId = localStorage.getItem("UUID");
    if (storedUserId) {
      setUserId(storedUserId);
      // Fetch ALL Saved CVs
      fetch(`http://localhost:9000/api/user/all/${storedUserId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data && data.data.length > 0) {
            const allCVs = data.data;
            setSavedCVList(allCVs);

            // Calculate best match
            const cvsWithScore = allCVs.map(cv => {
              const score = calculateMatchScore(cv, job);
              return { ...cv, score };
            });

            // Sort by score desc
            cvsWithScore.sort((a, b) => b.score - a.score);

            setSavedCV(cvsWithScore[0]); // Default to best match
            setUseSavedCV(true);
          }
        })
        .catch((err) => console.log("Error fetching CVs", err));
    } else {
      // Redirect to login if no userId found
      navigate("/login", { state: { returnUrl: location.pathname } });
    }

    // Redirect if no job data
    if (!job) {
      navigate("/jobseeker-dashboard");
    }
  }, [navigate, location, job]);



  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type (PDF only)
      if (file.type !== "application/pdf") {
        setStatus({
          type: "error",
          message: "Only PDF files are accepted for your resume/CV",
        });
        e.target.value = null;
        return;
      }

      // Validate file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        setStatus({
          type: "error",
          message: "File size exceeds 50MB limit",
        });
        e.target.value = null;
        return;
      }

      setFormData({ ...formData, pdf: file });
      setFileName(file.name);
      setStatus({ type: null, message: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: null, message: "" });

    // Validate form
    if (!useSavedCV && !formData.pdf) {
      setStatus({
        type: "error",
        message: "Please upload your resume/CV or select Saved CV",
      });
      setLoading(false);
      return;
    }

    const form = new FormData();
    form.append("userId", userId);
    form.append("fullName", formData.fullName);
    form.append("email", formData.email);
    form.append("phone", formData.phone);

    if (useSavedCV && savedCV) {
      form.append("cvId", savedCV._id);
    } else if (formData.pdf) {
      form.append("pdf", formData.pdf);
    }

    form.append("jobId", job._id);
    form.append("recruiterId", job.recruiter); // Add recruiterId from the job

    // ... existing fetch logic
    try {
      const res = await fetch("http://localhost:9000/api/job-application", {
        method: "POST",
        body: form,
      });

      const data = await res.json();


      if (res.ok) {
        setStatus({
          type: "success",
          message: "Application submitted successfully!",
        });
        // Reset form after successful submission
        setFormData({
          fullName: "",
          email: "",
          phone: "",
          pdf: null,
        });
        setFileName("");
        toast.success("Application submitted successfully!");
        navigate("/jobseeker-dashboard");
      } else {
        setStatus({
          type: "error",
          message: data.message || "Error submitting application",
        });
      }
    } catch (error) {
      console.error("Error:", error);
      setStatus({
        type: "error",
        message: "Network error. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!job) {
    return null;
  }

  return (
    <div className="max-w-2xl px-4 mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate("/jobseeker-dashboard")}
        className="flex items-center mb-6 text-gray-600 transition-colors hover:text-gray-900"
      >
        <ArrowLeft size={18} className="mr-2" />
        Back to Jobs
      </button>

      <div className="overflow-hidden bg-white shadow-sm rounded-xl">
        {/* Header */}
        <div className="p-6 text-white bg-blue-600">
          <h1 className="mb-1 text-2xl font-bold">Apply for {job.title}</h1>
          <p className="text-blue-100">{job.companyAddress}</p>
        </div>

        {/* Status message */}
        {status.type && (
          <div
            className={`mx-6 mt-6 p-4 rounded-lg flex items-start ${status.type === "success"
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
              }`}
          >
            {status.type === "success" ? (
              <Check className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <p>{status.message}</p>
            </div>
            <button
              onClick={() => setStatus({ type: null, message: "" })}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Form */}
        <div className="p-6">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                placeholder="Enter your email address"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Resume/CV <span className="text-red-500">*</span>
                </label>
                {savedCV && (
                  <label className="flex items-center space-x-2 text-sm text-blue-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useSavedCV}
                      onChange={(e) => setUseSavedCV(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <span>Use Profile CV</span>
                  </label>
                )}
              </div>

              {useSavedCV && savedCV ? (
                <div className="p-3 border-2 border-green-200 bg-green-50 rounded-lg flex flex-col gap-2 text-green-700">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <FileText className="w-5 h-5 mr-2" />
                      <span>
                        Using: {savedCV.cvName || savedCV.personalInfo?.title || "My CV"}
                      </span>
                    </div>
                    {savedCV.score !== undefined && (
                      <span className="text-xs font-bold bg-green-200 px-2 py-1 rounded-full">{savedCV.score}% Match</span>
                    )}
                  </div>

                  {savedCVList.length > 1 && (
                    <select
                      className="mt-2 p-2 border border-green-300 rounded text-sm bg-white text-gray-700"
                      value={savedCV._id}
                      onChange={(e) => {
                        const selected = savedCVList.find(c => c._id === e.target.value);
                        setSavedCV(selected);
                      }}
                    >
                      {savedCVList.map(cv => (
                        <option key={cv._id} value={cv._id}>
                          {cv.cvName || "CV"} {cv.score ? `(${cv.score}% Match)` : ""} {cv === savedCVList[0] ? "(Best Match)" : ""}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ) : (
                <>
                  <div className="flex items-center mt-1">
                    <label className="flex items-center justify-center flex-1 p-3 transition-colors border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:border-blue-400">
                      <input
                        type="file"
                        accept=".pdf"
                        className="sr-only"
                        onChange={handleFileChange}
                        required={!fileName && !useSavedCV}
                      />
                      <FileText className="w-6 h-6 mr-2 text-gray-400" />
                      <span className="text-gray-500">
                        {fileName
                          ? fileName
                          : "Upload your resume (PDF only, max 50MB)"}
                      </span>
                    </label>
                    {fileName && (
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, pdf: null });
                          setFileName("");
                        }}
                        className="p-2 ml-2 text-gray-400 hover:text-gray-600"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    Only PDF files up to 50MB are accepted.
                  </p>
                </>
              )}
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3 px-4 rounded-lg font-medium text-white ${loading
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
                  } transition-colors flex items-center justify-center`}
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 mr-2 border-2 border-white rounded-full border-t-transparent animate-spin"></span>
                    Submitting...
                  </>
                ) : (
                  "Submit Application"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Job brief reminder */}
      <div className="p-5 mt-6 bg-white shadow-sm rounded-xl">
        <h3 className="mb-3 text-lg font-semibold text-gray-800">
          Job Overview
        </h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {job.workType && (
            <span className="px-3 py-1 text-xs font-medium text-blue-700 bg-blue-100 rounded-full">
              {job.workType}
            </span>
          )}
          {job.jobType && (
            <span className="px-3 py-1 text-xs font-medium text-purple-700 bg-purple-100 rounded-full">
              {job.jobType}
            </span>
          )}
          {job.positions && (
            <span className="px-3 py-1 text-xs font-medium text-green-700 bg-green-100 rounded-full">
              {job.positions} {job.positions > 1 ? "Positions" : "Position"}
            </span>
          )}
        </div>
        {job.aboutJob && (
          <p className="text-sm text-gray-600 line-clamp-3">{job.aboutJob}</p>
        )}
      </div>
    </div>
  );
};

export default JobApplication;
