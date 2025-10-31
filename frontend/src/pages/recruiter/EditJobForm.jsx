import { useState, useRef, useEffect } from "react";
import {
  ArrowUpCircle,
  X,
  Check,
  PencilLine,
  AlertCircle,
  Loader,
} from "lucide-react";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

export default function EditJobForm() {
  const navigate = useNavigate();
  const { id } = useParams(); // Get job ID from URL
  const [formData, setFormData] = useState({
    title: "",
    companyAddress: "",
    workType: "On-site",
    jobType: "Full-time",
    aboutJob: "",
    aboutCompany: "",
    requirements: "",
    responsibilities: "",
    whyWorkWithUs: "",
    benefits: "",
    positions: 1,
    category: "",
    status: "Open",
  });

  const [companyLogo, setCompanyLogo] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);

  const fileInputRef = useRef();

  // Fetch job data
  useEffect(() => {
    const fetchJobDetails = async () => {
      setFetchLoading(true);
      try {
        const [jobResponse, categoriesResponse] = await Promise.all([
          axios.get(`http://localhost:9000/api/jobs/${id}`),
          axios.get("http://localhost:9000/api/categories/get"),
        ]);

        if (jobResponse.data.success) {
          const job = jobResponse.data.job;
          setFormData({
            title: job.title,
            companyAddress: job.companyAddress,
            workType: job.workType,
            jobType: job.jobType,
            aboutJob: job.aboutJob,
            aboutCompany: job.aboutCompany,
            requirements: job.requirements,
            responsibilities: job.responsibilities,
            whyWorkWithUs: job.whyWorkWithUs || "",
            benefits: job.benefits || "",
            positions: job.positions,
            category: job.category._id,
            status: job.status,
          });

          if (job.companyLogo) {
            setPreviewUrl(`http://localhost:9000${job.companyLogo}`);
          }
        }

        if (
          categoriesResponse.data.data &&
          categoriesResponse.data.data.length > 0
        ) {
          setCategories(categoriesResponse.data.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch job details");
        toast.error("Failed to load job information");
      } finally {
        setFetchLoading(false);
      }
    };

    if (id) {
      fetchJobDetails();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCompanyLogo(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setCompanyLogo(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formDataToSend = new FormData();

      // Append all form fields
      Object.keys(formData).forEach((key) => {
        formDataToSend.append(key, formData[key]);
      });

      // Append file if exists (only if a new file is selected)
      if (companyLogo) {
        formDataToSend.append("companyLogo", companyLogo);
      }

      const response = await fetch(`http://localhost:9000/api/jobs/${id}`, {
        method: "PUT",
        body: formDataToSend,
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update job");
      }

      toast.success("Job updated successfully!");
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        navigate("/recruiter-dashboard/open-jobs");
      }, 2000);
    } catch (err) {
      setError(err.message);
      toast.error(err.message || "Failed to update job");
    } finally {
      setLoading(false);
    }
  };

  // Show skeleton loader while fetching job data
  if (fetchLoading) {
    return (
      <div className="max-w-4xl p-6 mx-auto bg-white rounded-lg shadow-md animate-pulse">
        <div className="h-8 mb-4 bg-gray-200 rounded w-60"></div>
        <div className="h-4 mb-8 bg-gray-200 rounded w-96"></div>

        <div className="grid grid-cols-1 gap-6 mb-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-28"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>

        <div className="h-40 mb-6 bg-gray-200 rounded"></div>

        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-28"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl p-6 mx-auto bg-white rounded-lg shadow-md">
      <div className="mb-6">
        <h2 className="flex items-center text-2xl font-semibold text-gray-800">
          <PencilLine className="mr-2" size={24} />
          Edit Job Listing
        </h2>
        <p className="mt-1 text-gray-600">
          Update the details of your job posting
        </p>
      </div>

      {success && (
        <div className="flex items-center p-4 mb-6 border border-green-200 rounded-md bg-green-50">
          <Check size={20} className="mr-2 text-green-500" />
          <span className="text-green-700">Job updated successfully!</span>
        </div>
      )}

      {error && (
        <div className="flex items-center p-4 mb-6 border border-red-200 rounded-md bg-red-50">
          <AlertCircle size={20} className="mr-2 text-red-500" />
          <span className="text-red-700">{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Job Title */}
          <div>
            <label
              htmlFor="title"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              Job Title*
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. Senior Frontend Developer"
            />
          </div>

          {/* Company Address */}
          <div>
            <label
              htmlFor="companyAddress"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              Company Address*
            </label>
            <input
              type="text"
              id="companyAddress"
              name="companyAddress"
              value={formData.companyAddress}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g. 123 Tech Street, San Francisco, CA"
            />
          </div>

          {/* Company Logo */}
          <div className="md:col-span-2">
            <label className="block mb-1 text-sm font-medium text-gray-700">
              Company Logo
            </label>
            <div className="flex items-center">
              <div className="flex-1">
                <div
                  className="flex items-center justify-center px-6 py-8 transition-colors border border-gray-300 border-dashed rounded-md cursor-pointer bg-gray-50 hover:bg-gray-100"
                  onClick={() => fileInputRef.current.click()}
                >
                  <div className="space-y-1 text-center">
                    <ArrowUpCircle className="w-12 h-12 mx-auto text-gray-400" />
                    <div className="text-sm text-gray-600">
                      <label
                        htmlFor="file-upload"
                        className="relative font-medium text-blue-600 bg-white rounded-md cursor-pointer hover:text-blue-500"
                      >
                        <span>
                          {previewUrl
                            ? "Replace current image"
                            : "Upload a file"}
                        </span>
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">
                      PNG, JPG, GIF up to 10MB
                    </p>
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  id="file-upload"
                  name="companyLogo"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </div>

              {previewUrl && (
                <div className="relative ml-4">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="object-cover w-24 h-24 border border-gray-300 rounded-md"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute p-1 text-white bg-red-500 rounded-full -top-2 -right-2 hover:bg-red-600"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Work Type */}
          <div>
            <label
              htmlFor="workType"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              Work Type*
            </label>
            <select
              id="workType"
              name="workType"
              value={formData.workType}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="On-site">On-site</option>
              <option value="Remote">Remote</option>
            </select>
          </div>

          {/* Job Type */}
          <div>
            <label
              htmlFor="jobType"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              Job Type*
            </label>
            <select
              id="jobType"
              name="jobType"
              value={formData.jobType}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
            </select>
          </div>

          {/* Positions */}
          <div>
            <label
              htmlFor="positions"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              Positions Available*
            </label>
            <input
              type="number"
              id="positions"
              name="positions"
              value={formData.positions}
              onChange={handleChange}
              min="1"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Category */}
          <div>
            <label
              htmlFor="category"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              Job Category*
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select a category</option>
              {categories?.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label
              htmlFor="status"
              className="block mb-1 text-sm font-medium text-gray-700"
            >
              Job Status*
            </label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </div>

        {/* About the Job */}
        <div>
          <label
            htmlFor="aboutJob"
            className="block mb-1 text-sm font-medium text-gray-700"
          >
            About the Job*
          </label>
          <textarea
            id="aboutJob"
            name="aboutJob"
            value={formData.aboutJob}
            onChange={handleChange}
            required
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="Provide a detailed description of the job"
          ></textarea>
        </div>

        {/* About the Company */}
        <div>
          <label
            htmlFor="aboutCompany"
            className="block mb-1 text-sm font-medium text-gray-700"
          >
            About the Company*
          </label>
          <textarea
            id="aboutCompany"
            name="aboutCompany"
            value={formData.aboutCompany}
            onChange={handleChange}
            required
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="Describe your company culture and mission"
          ></textarea>
        </div>

        {/* Requirements */}
        <div>
          <label
            htmlFor="requirements"
            className="block mb-1 text-sm font-medium text-gray-700"
          >
            Requirements*
          </label>
          <textarea
            id="requirements"
            name="requirements"
            value={formData.requirements}
            onChange={handleChange}
            required
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="List the qualifications and skills needed for this role"
          ></textarea>
        </div>

        {/* Responsibilities */}
        <div>
          <label
            htmlFor="responsibilities"
            className="block mb-1 text-sm font-medium text-gray-700"
          >
            Responsibilities*
          </label>
          <textarea
            id="responsibilities"
            name="responsibilities"
            value={formData.responsibilities}
            onChange={handleChange}
            required
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="Describe the key responsibilities for this position"
          ></textarea>
        </div>

        {/* Why Work With Us */}
        <div>
          <label
            htmlFor="whyWorkWithUs"
            className="block mb-1 text-sm font-medium text-gray-700"
          >
            Why Work With Us
          </label>
          <textarea
            id="whyWorkWithUs"
            name="whyWorkWithUs"
            value={formData.whyWorkWithUs}
            onChange={handleChange}
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="Share what makes your company a great place to work"
          ></textarea>
        </div>

        {/* Benefits */}
        <div>
          <label
            htmlFor="benefits"
            className="block mb-1 text-sm font-medium text-gray-700"
          >
            Benefits
          </label>
          <textarea
            id="benefits"
            name="benefits"
            value={formData.benefits}
            onChange={handleChange}
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="List the benefits and perks offered with this position"
          ></textarea>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate("/recruiter-dashboard/open-jobs")}
            className="px-4 py-2 text-sm font-medium text-gray-700 transition-colors bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center px-6 py-2 text-sm font-medium text-white transition-colors bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            {loading ? (
              <>
                <Loader className="w-4 h-4 mr-2 -ml-1 text-white animate-spin" />
                Updating...
              </>
            ) : (
              "Update Job"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
