import { useState, useEffect } from "react";
import { Briefcase, MapPin, BookmarkCheck, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function SavedJobs() {
  const navigate = useNavigate();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSavedJobs = async () => {
      const userId = localStorage.getItem("UUID");
      if (!userId) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(
          `http://localhost:9000/api/saved-jobs/user/${userId}`
        );
        const data = await response.json();
        setSavedJobs(data);
      } catch (error) {
        console.error("Error fetching saved jobs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSavedJobs();
  }, [navigate]);

  const handleUnsave = async (jobId) => {
    const userId = localStorage.getItem("UUID");
    if (!userId) return;

    try {
      await fetch(`http://localhost:9000/api/saved-jobs`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, jobId }),
      });
      setSavedJobs(savedJobs.filter((job) => job._id !== jobId));
    } catch (error) {
      console.error("Error unsaving job:", error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl px-4 py-10 mx-auto">
      <h2 className="mb-8 text-3xl font-bold text-gray-800">Your Saved Jobs</h2>

      {savedJobs.length === 0 ? (
        <div className="p-6 text-center bg-white rounded-lg shadow-sm">
          <p className="text-gray-500">{`You haven't saved any jobs yet.`}</p>
          <button
            onClick={() => navigate("/jobseeker-dashboard")}
            className="px-4 py-2 mt-4 text-white bg-blue-600 rounded-md hover:bg-blue-700"
          >
            Browse Jobs
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {savedJobs.map((job) => (
            <div
              key={job._id}
              className="flex flex-col p-6 transition-shadow bg-white shadow-md group rounded-2xl hover:shadow-lg md:flex-row"
            >
              <div className="flex items-start flex-1 gap-4">
                <div className="flex items-center justify-center text-xl font-bold text-gray-500 bg-gray-100 rounded-full w-14 h-14">
                  {job.companyAddress?.[0] || "J"}
                </div>
                <div className="flex-1">
                  <h3
                    className="text-xl font-semibold text-gray-800 cursor-pointer hover:text-blue-600"
                    onClick={() =>
                      navigate(`/jobseeker-dashboard/job-details/${job._id}`)
                    }
                  >
                    {job.title}
                  </h3>
                  <p className="flex items-center gap-1 text-gray-600">
                    <Briefcase size={16} className="text-gray-500" />
                    {job.companyAddress}
                  </p>
                  <p className="flex items-center gap-1 text-gray-600">
                    <MapPin size={16} className="text-gray-500" />
                    {job.workType === "Remote" ? "Remote" : job.companyAddress}
                  </p>
                  <div className="flex items-center gap-2 mt-3">
                    <Clock size={16} className="text-gray-400" />
                    <span className="text-sm text-gray-400">
                      Posted on {formatDate(job.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end justify-between mt-4 md:mt-0 md:ml-4">
                <button
                  onClick={() => handleUnsave(job._id)}
                  className="flex items-center gap-1 px-3 py-1 text-sm font-medium text-blue-600 transition bg-blue-100 rounded-full hover:bg-blue-200"
                >
                  <BookmarkCheck className="w-4 h-4" />
                  <span>Unsave</span>
                </button>
                <button
                  onClick={() =>
                    navigate(`/jobseeker-dashboard/job-details/${job._id}`)
                  }
                  className="px-4 py-1.5 mt-3 bg-blue-600 text-white font-medium text-sm rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
