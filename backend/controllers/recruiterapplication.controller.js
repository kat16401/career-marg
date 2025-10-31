import RecruiterApplication from "../models/recruiterapplication.model.js";
import User from "../models/user.model.js";

// Jobseeker applies to become recruiter
export const applyAsRecruiter = async (req, res) => {
  try {
    const { userId } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const existingApplication = await RecruiterApplication.findOne({ userId });
    if (existingApplication) {
      return res.status(400).json({
        message:
          existingApplication.status === "pending"
            ? "Application already submitted and pending review"
            : `Your previous application was ${existingApplication.status}`,
      });
    }

    const application = new RecruiterApplication({ userId });
    await application.save();

    res.status(201).json({
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    console.error("Error submitting recruiter application:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Check application status
export const checkApplicationStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const application = await RecruiterApplication.findOne({ userId });

    res.status(200).json({
      hasApplied: !!application,
      status: application?.status || null,
      message: application?.message || null,
    });
  } catch (error) {
    console.error("Error checking application status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Admin gets pending applications
export const getPendingApplications = async (req, res) => {
  try {
    const applications = await RecruiterApplication.find({ status: "pending" })
      .populate("userId", "name email profilePicture")
      .sort({ createdAt: 1 });

    res.status(200).json(applications);
  } catch (error) {
    console.error("Error fetching pending applications:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Admin updates application status
export const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, message } = req.body;

    const application = await RecruiterApplication.findById(id);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    application.status = status;
    application.message =
      message ||
      (status === "approved"
        ? "Your recruiter application has been approved"
        : "Your recruiter application has been rejected");

    await application.save();

    if (status === "approved") {
      await User.findByIdAndUpdate(application.userId, { role: "recruiter" });
    }

    res.status(200).json({
      message: "Application status updated successfully",
      application,
    });
  } catch (error) {
    console.error("Error updating application status:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
