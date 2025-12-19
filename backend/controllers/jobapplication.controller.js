import Application from "../models/jobapplication.model.js";
import Notification from "../models/notification.model.js";
import User from "../models/user.model.js";
import Job from "../models/job.model.js";
import CV from "../models/cv.model.js";
import fs from "fs";
import path from "path";

export const createApplication = async (req, res) => {
  try {
    const { userId, fullName, email, phone, jobId, cvId } = req.body;

    if (!userId || !fullName || !email || !phone || !jobId) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Require either a PDF upload OR a cvId
    if (!req.file && !cvId) {
      return res
        .status(400)
        .json({ message: "Please upload a resume or select a saved CV." });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    const existingApplication = await Application.findOne({ userId, jobId });
    if (existingApplication) {
      return res
        .status(400)
        .json({ message: "You have already applied for this job" });
    }

    let matchScore = 0;
    if (cvId) {
      const cv = await CV.findById(cvId);
      if (cv) {
        // Simple Algorithm for Match Score
        const jobText = (
          job.title +
          " " +
          job.requirements +
          " " +
          job.responsibilities +
          " " +
          job.aboutJob
        ).toLowerCase();

        const cvText = (
          (cv.skills ? cv.skills.join(" ") : "") +
          " " +
          (cv.experience ? cv.experience.map(e => e.description + " " + e.position).join(" ") : "") +
          " " +
          (cv.personalInfo?.summary || "")
        ).toLowerCase();

        const jobTokens = jobText.split(/\W+/).filter(token => token.length > 3);
        const cvTokens = new Set(cvText.split(/\W+/).filter(token => token.length > 3));

        let matches = 0;
        jobTokens.forEach(token => {
          if (cvTokens.has(token)) matches++;
        });

        if (jobTokens.length > 0) {
          matchScore = Math.round((matches / jobTokens.length) * 100);
          if (matchScore > 100) matchScore = 100;
        }
      }
    }

    const newApplication = new Application({
      userId,
      fullName,
      email,
      phone,
      pdf: req.file ? `/uploads/applications/${req.file.filename}` : undefined,
      cvId: cvId || undefined,
      matchScore,
      isApplied: true,
      jobId,
      recruiterId: job.recruiter,
    });

    await newApplication.save();

    const jobseeker = await User.findById(userId);
    const notification = await Notification.create({
      recipient: job.recruiter,
      sender: userId,
      job: jobId,
      message: `${jobseeker.name} has applied for your job "${job.title}"`,
      type: "application",
    });

    await Job.findByIdAndUpdate(jobId, { $inc: { applicationsCount: 1 } });

    res.status(201).json({
      message: "Application submitted successfully",
      application: newApplication,
    });
  } catch (error) {
    console.error("Error creating application:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getApplicationsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ message: "User ID is required" });
    }

    const applications = await Application.find({ userId })
      .populate("jobId", "title companyAddress workType jobType")
      .populate("recruiterId", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(applications);
  } catch (error) {
    console.error("Error fetching user applications:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getAllApplications = async (req, res) => {
  try {
    const { userId, jobId, recruiterId } = req.query;
    let query = {};

    if (userId) query.userId = userId;
    if (jobId) query.jobId = jobId;
    if (recruiterId) query.recruiterId = recruiterId;

    const applications = await Application.find(query)
      .populate("jobId", "title companyAddress")
      .populate("recruiterId", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(applications);
  } catch (error) {
    console.error("Error fetching applications:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    if (application.pdf) {
      const filePath = path.join(
        path.resolve(),
        application.pdf.replace(
          "/uploads/applications/",
          "uploads/applications/"
        )
      );
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Job.findByIdAndUpdate(application.jobId, {
      $inc: { applicationsCount: -1 },
    });

    await Application.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Application deleted successfully" });
  } catch (error) {
    console.error("Error deleting application:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getApplicationsByRecruiterId = async (req, res) => {
  try {
    const { recruiterId } = req.params;

    if (!recruiterId) {
      return res.status(400).json({ message: "Recruiter ID is required" });
    }

    const applications = await Application.find({ recruiterId })
      .populate("jobId", "title companyAddress workType jobType")
      .populate("userId", "name email profilePicture skills")
      .populate("cvId")
      .sort({ createdAt: -1 });

    res.status(200).json(applications);
  } catch (error) {
    console.error("Error fetching recruiter applications:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const filterUserAndApplications = async (req, res) => {
  try {
    const { workType, jobType } = req.query;

    let query = {};

    // Build nested query filters for populated jobId fields
    if (workType) query["jobId.workType"] = workType;
    if (jobType) query["jobId.jobType"] = jobType;

    // Populate jobId first, then filter by nested fields
    const applications = await Application.find()
      .populate({
        path: "jobId",
        match: {
          ...(workType && { workType }),
          ...(jobType && { jobType }),
        },
      })
      .sort({ createdAt: -1 });

    // Filter out applications where jobId was null after populate (no match)
    const filteredApplications = applications.filter(
      (app) => app.jobId !== null
    );

    res.status(200).json(filteredApplications);
  } catch (error) {
    console.error("Error filtering applications:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


