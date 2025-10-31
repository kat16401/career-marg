/* eslint-disable react/prop-types */
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Briefcase,
  Mail,
  Calendar,
  Edit,
  Camera,
  UserPlus,
  Bookmark,
  Award,
  Info,
  MapPin,
  Download,
} from "lucide-react";
import { toast } from "react-toastify";
import axios from "axios";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const CVTemplate = ({ profile, forwardedRef }) => {
  return (
    <div
      ref={forwardedRef}
      className="p-8 bg-white shadow-none cv-template"
      style={{ width: "210mm", minHeight: "297mm" }}
    >
      {/* Header Section */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-800">{profile.name}</h1>
        </div>
        {profile.profilePicture && (
          <img
            src={`http://localhost:9000${profile.profilePicture}`}
            alt={profile.name}
            className="object-cover w-24 h-24 border-2 border-gray-200 rounded-full"
          />
        )}
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-3 gap-8">
        {/* Left column - Personal Details */}
        <div className="col-span-1 space-y-6">
          {/* Contact Information */}
          <div className="space-y-2">
            <h2 className="pb-1 text-xl font-semibold text-blue-600 border-b-2 border-blue-600">
              Contact
            </h2>
            <div className="space-y-1">
              <p className="text-gray-700">{profile.email}</p>
              {profile.location && (
                <p className="text-gray-700">{profile.location}</p>
              )}
            </div>
          </div>

          {/* Skills Section */}
          {profile.skills?.length > 0 && (
            <div className="space-y-2">
              <h2 className="pb-1 text-xl font-semibold text-blue-600 border-b-2 border-blue-600">
                Skills
              </h2>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 text-sm bg-gray-100 rounded-full"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Interests Section */}
          {profile.interests?.length > 0 && (
            <div className="space-y-2">
              <h2 className="pb-1 text-xl font-semibold text-blue-600 border-b-2 border-blue-600">
                Interests
              </h2>
              <div className="flex flex-wrap gap-2">
                {profile.interests?.map((interest, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 text-sm bg-gray-100 rounded-full"
                  >
                    {interest.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right column - Professional Content */}
        <div className="col-span-2 space-y-6">
          {/* Professional Summary */}
          <div className="space-y-2">
            <h2 className="pb-1 text-xl font-semibold text-blue-600 border-b-2 border-blue-600">
              Professional Summary
            </h2>
            <p className="text-gray-700 whitespace-pre-line">{profile.bio}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const JobseekerProfile = () => {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    bio: "",
    skills: [],
    interests: [],
  });
  const [newSkill, setNewSkill] = useState("");
  const [availableCategories, setAvailableCategories] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [status, setStatus] = useState("");
  const [showCVPreview, setShowCVPreview] = useState(false);

  const cvRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const id = localStorage.getItem("UUID");
        if (!id) {
          throw new Error("User ID not found in localStorage");
        }

        const [userResponse, categoriesResponse] = await Promise.all([
          axios.get(`http://localhost:9000/api/users/${id}`),
          axios.get("http://localhost:9000/api/categories/get"),
        ]);

        setProfile(userResponse.data);
        setAvailableCategories(categoriesResponse.data.data);
        setFormData({
          name: userResponse.data.name,
          location: userResponse.data.location || "",
          bio: userResponse.data.bio || "",
          skills: userResponse.data.skills || [],
          interests: userResponse.data.interests || [],
        });
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleToggleOpenToWork = async () => {
    try {
      const id = localStorage.getItem("UUID");
      const newStatus = !profile.openToWork;

      const { data } = await axios.put(
        `http://localhost:9000/api/users/${id}`,
        { openToWork: newStatus }
      );

      setProfile(data);
      toast.success("Status updated successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditMode = () => {
    setIsEditing(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()],
      }));
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  };

  const handleInterestChange = (interestId) => {
    setFormData((prev) => {
      const newInterests = prev.interests.includes(interestId)
        ? prev.interests.filter((id) => id !== interestId)
        : [...prev.interests, interestId];
      return { ...prev, interests: newInterests };
    });
  };

  const handleSaveProfile = async () => {
    try {
      const id = localStorage.getItem("UUID");
      const formDataToSend = new FormData();

      const interestsToSend = formData.interests.map((interest) =>
        typeof interest === "object" ? interest._id : interest
      );

      formDataToSend.append("name", formData.name);
      formDataToSend.append("location", formData.location);
      formDataToSend.append("bio", formData.bio);
      formDataToSend.append("skills", JSON.stringify(formData.skills));
      formDataToSend.append("interests", JSON.stringify(interestsToSend));

      if (selectedImage) {
        formDataToSend.append("profilePicture", selectedImage);
      }

      const { data } = await axios.put(
        `http://localhost:9000/api/users/${id}`,
        formDataToSend,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setProfile(data);
      setIsEditing(false);
      setSelectedImage(null);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  useEffect(() => {
    const fetchStatus = async () => {
      const userId = localStorage.getItem("UUID");

      try {
        const response = await fetch(
          `http://localhost:9000/api/recruiter-applications/status/${userId}`
        );
        const data = await response.json();

        if (data.hasApplied) {
          if (data.status === "pending") {
            setStatus("pending");
          } else if (data.status === "approved") {
            setStatus("approved");
          } else {
            setStatus("rejected");
          }
        } else {
          setStatus("notApplied");
        }
      } catch (error) {
        console.error("Error checking application status:", error);
      }
    };

    fetchStatus();
  }, []);

  const handleApplyRecruiter = async () => {
    const userId = localStorage.getItem("UUID");
    if (!userId) {
      navigate("/login");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:9000/api/recruiter-applications/status/${userId}`
      );
      const data = await response.json();

      if (data.hasApplied) {
        if (data.status === "pending") {
          toast.info("Your application is pending review");
        } else if (data.status === "approved") {
          toast.success("You are already a recruiter");
        } else {
          toast.error(`Your previous application was ${data.status}`);
        }
      } else {
        navigate("/jobseeker-dashboard/apply-recruiter");
      }
    } catch (error) {
      console.error("Error checking application status:", error);
      navigate("/jobseeker-dashboard/apply-recruiter");
    }
  };

  const handleDownloadCV = async () => {
    if (!cvRef.current) {
      toast.error("CV content not available");
      return;
    }

    try {
      const canvas = await html2canvas(cvRef.current, {
        scale: 3,
        logging: false,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png", 1.0);
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      const pageHeight = 297;
      const heightLeft = imgHeight;

      if (heightLeft < pageHeight) {
        pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
      } else {
        const ratio = pageHeight / heightLeft;
        pdf.addImage(imgData, "PNG", 0, 0, imgWidth * ratio, imgHeight * ratio);
      }

      pdf.save(`${profile.name}_CV.pdf`);
      toast.success("CV downloaded successfully");
    } catch (error) {
      console.error("Error generating CV:", error);
      toast.error("Failed to generate CV");
    }
  };

  const toggleCVPreview = () => {
    setShowCVPreview(!showCVPreview);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-12 h-12 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="max-w-md p-6 bg-white rounded-lg shadow-md">
          <h2 className="mb-2 text-xl font-bold text-red-500">Error</h2>
          <p>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 mt-4 text-white bg-blue-500 rounded-md hover:bg-blue-600"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className="max-w-4xl px-4 py-8 mx-auto">
      <div className="overflow-hidden bg-white rounded-lg shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between p-6 bg-gradient-to-r from-blue-600 to-indigo-700">
          <h1 className="text-2xl font-semibold text-white">Profile</h1>
        </div>

        {/* Main content */}
        <div className="p-6">
          <div className="flex flex-col gap-6 md:flex-row">
            {/* Profile picture section */}
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="flex items-center justify-center overflow-hidden border-2 border-gray-200 rounded-full w-28 h-28">
                  {imagePreview || profile.profilePicture ? (
                    <img
                      src={
                        imagePreview ||
                        `http://localhost:9000${profile.profilePicture}`
                      }
                      alt={profile.name}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="flex items-center justify-center w-full h-full bg-gray-100">
                      <User size={48} className="text-gray-400" />
                    </div>
                  )}
                </div>
                {isEditing && (
                  <label className="absolute bottom-0 right-0 p-2 text-white bg-blue-500 rounded-full cursor-pointer hover:bg-blue-600">
                    <Camera size={16} />
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </label>
                )}
              </div>

              <div className="flex items-center mt-4">
                <Briefcase size={16} className="mr-1 text-blue-500" />
                <span
                  className={`text-sm ${
                    profile.openToWork ? "text-green-600" : "text-gray-600"
                  }`}
                >
                  {profile.openToWork ? "Open to Work" : "Not Looking for Work"}
                </span>
              </div>

              <button
                onClick={handleToggleOpenToWork}
                className={`mt-2 px-3 py-1 text-sm rounded-md ${
                  profile.openToWork
                    ? "bg-green-100 text-green-700 hover:bg-green-200"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Toggle Status
              </button>
            </div>

            {/* Profile info */}
            <div className="flex-1">
              <div className="flex items-start justify-between mb-4">
                {isEditing ? (
                  <>
                    <div className="w-full">
                      <label className="block mb-1 text-sm text-gray-600">
                        Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 mb-4 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div className="w-full ml-3 ">
                      <label className="block mb-1 text-sm text-gray-600">
                        Location
                      </label>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 mb-4 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                  </>
                ) : (
                  <h2 className="text-xl font-semibold text-gray-800">
                    {profile.name}
                  </h2>
                )}

                {!isEditing && (
                  <button
                    onClick={handleEditMode}
                    className="flex items-center px-3 py-1 text-sm text-blue-600 bg-blue-100 rounded-full drop-shadow-sm hover:text-blue-700"
                  >
                    <Edit size={14} className="mr-1" />
                    Edit
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-start gap-4">
                  <div className="flex items-start w-[45%]">
                    <Mail className="mt-1 mr-2 text-blue-500" size={18} />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="text-gray-800">{profile.email}</p>
                    </div>
                  </div>

                  {profile.location && (
                    <div className="flex items-start w-[45%]">
                      <MapPin className="mt-1 mr-2 text-blue-500" size={18} />
                      <div>
                        <p className="text-sm text-gray-500">Location</p>
                        <p className="text-gray-800">{profile.location}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-start gap-4">
                  <div className="flex items-start w-[45%]">
                    <Calendar className="mt-1 mr-2 text-blue-500" size={18} />
                    <div>
                      <p className="text-sm text-gray-500">Joined</p>
                      <p className="text-gray-800">
                        {formatDate(profile.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start w-[45%]">
                    <User className="mt-1 mr-2 text-blue-500" size={18} />
                    <div>
                      <p className="text-sm text-gray-500">Role</p>
                      <p className="text-gray-800 capitalize">{profile.role}</p>
                    </div>
                  </div>
                </div>

                {isEditing ? (
                  <>
                    <div className="pt-4 mt-4 border-t">
                      <label className="block mb-1 text-sm text-gray-600">
                        Bio
                      </label>
                      <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                        rows={3}
                        maxLength={500}
                      />
                      <p className="text-xs text-gray-500">
                        {formData.bio.length}/500 characters
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t">
                      <label className="block mb-1 text-sm text-gray-600">
                        Skills
                      </label>
                      <div className="flex mb-2">
                        <input
                          type="text"
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                          placeholder="Add a skill"
                        />
                        <button
                          onClick={handleAddSkill}
                          className="px-3 py-2 text-white bg-blue-500 rounded-r-md hover:bg-blue-600"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {formData.skills.map((skill) => (
                          <div
                            key={skill}
                            className="flex items-center px-3 py-1 text-sm bg-gray-100 rounded-full"
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => handleRemoveSkill(skill)}
                              className="ml-2 text-gray-500 hover:text-red-500"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t">
                      <label className="block mb-2 text-sm text-gray-600">
                        Interests (Select at least one)
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {availableCategories.map((category) => (
                          <div key={category._id} className="flex items-center">
                            <input
                              type="checkbox"
                              id={`category-${category._id}`}
                              checked={formData.interests.some(
                                (interest) =>
                                  (typeof interest === "object"
                                    ? interest._id
                                    : interest) === category._id
                              )}
                              onChange={() =>
                                handleInterestChange(category._id)
                              }
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <label
                              htmlFor={`category-${category._id}`}
                              className="ml-2 text-sm text-gray-700"
                            >
                              {category.name}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    {profile.bio && (
                      <div className="flex items-start">
                        <Info className="mt-1 mr-2 text-blue-500" size={18} />
                        <div>
                          <p className="text-sm text-gray-500">Bio</p>
                          <p className="text-gray-800">{profile.bio}</p>
                        </div>
                      </div>
                    )}

                    {profile.skills?.length > 0 && (
                      <div className="flex items-start">
                        <Award className="mt-1 mr-2 text-blue-500" size={18} />
                        <div>
                          <p className="text-sm text-gray-500">Skills</p>
                          <div className="flex flex-wrap gap-2">
                            {profile.skills.map((skill) => (
                              <span
                                key={skill}
                                className="px-3 py-1 text-sm bg-gray-100 rounded-full"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {profile.interests?.length > 0 && (
                      <div className="flex items-start">
                        <Bookmark
                          className="mt-1 mr-2 text-blue-500"
                          size={18}
                        />
                        <div>
                          <p className="text-sm text-gray-500">Interests</p>
                          <div className="flex flex-wrap gap-2">
                            {profile.interests.map((interest) => (
                              <span
                                key={interest._id}
                                className="px-3 py-1 text-sm bg-gray-100 rounded-full"
                              >
                                {interest.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {isEditing && (
                <div className="flex gap-2 mt-6">
                  <button
                    onClick={handleSaveProfile}
                    disabled={
                      profile.role === "jobseeker" &&
                      formData.interests.length === 0
                    }
                    className="px-4 py-2 text-white bg-blue-500 rounded-md hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    Save Changes
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          {profile.role === "jobseeker" && !isEditing && (
            <div className="pt-6 mt-8 space-y-4 border-t">
              <div className="flex gap-4">
                <button
                  onClick={toggleCVPreview}
                  className="flex items-center justify-center flex-1 py-3 text-white bg-green-600 rounded-md hover:bg-green-700"
                >
                  {showCVPreview ? "Hide CV Preview" : "Preview My CV"}
                </button>

                {showCVPreview && (
                  <button
                    onClick={handleDownloadCV}
                    className="flex items-center justify-center flex-1 py-3 text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    <Download size={18} className="mr-2" />
                    Download CV as PDF
                  </button>
                )}
              </div>

              <button
                onClick={handleApplyRecruiter}
                disabled={["pending", "approved"].includes(status)}
                className="flex items-center justify-center w-full py-3 text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-600 disabled:cursor-not-allowed"
              >
                <UserPlus size={18} className="mr-2" />
                {status === "pending" && "Your application is pending review"}
                {status === "approved" && "You are already a recruiter"}
                {status === "rejected" &&
                  "Your previous application was rejected"}
                {!["pending", "approved", "rejected"].includes(status) &&
                  "Apply to Become a Recruiter"}
              </button>
            </div>
          )}

          {/* CV Preview Modal */}
          {showCVPreview && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
              <div className="relative w-full max-w-4xl bg-white rounded-lg max-h-[90vh] overflow-auto">
                <div className="p-4">
                  <CVTemplate profile={profile} forwardedRef={cvRef} />
                </div>
                <button
                  onClick={toggleCVPreview}
                  className="absolute p-2 text-gray-500 top-2 right-2 hover:text-gray-700"
                >
                  ×
                </button>
                <div className="sticky bottom-0 left-0 right-0 flex justify-center p-4 bg-white border-t">
                  <button
                    onClick={handleDownloadCV}
                    className="flex items-center px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700"
                  >
                    <Download size={18} className="mr-2" />
                    Download CV as PDF
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobseekerProfile;
