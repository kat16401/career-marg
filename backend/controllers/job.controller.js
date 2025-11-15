import Job from "../models/job.model.js";
import fs from "fs";
import path from "path";
import Application from "../models/jobapplication.model.js";

export const createJob = async (req, res) => {
  try {
    const {
      title,
      companyAddress,
      workType,
      jobType,
      aboutJob,
      aboutCompany,
      requirements,
      responsibilities,
      whyWorkWithUs,
      benefits,
      positions,
      category,
      recruiter,
    } = req.body;

    console.log(category, "this is category");
    console.log(recruiter, "this is recruiter");

    const newJob = new Job({
      title,
      companyAddress,
      workType,
      jobType,
      aboutJob,
      aboutCompany,
      requirements,
      responsibilities,
      whyWorkWithUs,
      benefits,
      positions: Number(positions),
      category,
      companyLogo: req.file ? `/uploads/${req.file.filename}` : null,
      status: "Open",
      recruiter,
    });

    console.log(newJob, "job created");

    await newJob.save();
    res.status(201).json({
      success: true,
      message: "Job created successfully",
      job: newJob,
    });
  } catch (error) {
    console.error("Error creating job:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

export const getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find().populate("category").sort({ createdAt: -1 });
    res.status(200).json({ success: true, jobs });
  } catch (error) {
    console.error("Error fetching jobs:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate("category");
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }
    res.status(200).json({ success: true, job });
  } catch (error) {
    console.error("Error fetching job:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    const updatableFields = [
      "title",
      "companyAddress",
      "workType",
      "jobType",
      "aboutJob",
      "aboutCompany",
      "requirements",
      "responsibilities",
      "whyWorkWithUs",
      "benefits",
      "positions",
      "category",
      "status",
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] =
          field === "positions" ? Number(req.body[field]) : req.body[field];
      }
    });

    if (req.file) {
      if (job.companyLogo) {
        const oldImagePath = path.join(
          path.resolve(),
          job.companyLogo.replace("/uploads/", "uploads/")
        );
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
      job.companyLogo = `/uploads/${req.file.filename}`;
    }

    await job.save();
    res.status(200).json({
      success: true,
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    console.error("Error updating job:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    if (job.companyLogo) {
      const imagePath = path.join(
        path.resolve(),
        job.companyLogo.replace("/uploads/", "uploads/")
      );
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    res
      .status(200)
      .json({ success: true, message: "Job deleted successfully" });
  } catch (error) {
    console.error("Error deleting job:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const updateJobStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    job.status = status;
    await job.save();

    res.status(200).json({
      success: true,
      message: "Job status updated successfully",
      job,
    });
  } catch (error) {
    console.error("Error updating job status:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const filterApplicationsByJobType = async (req, res) => {
  try {
    const { jobType } = req.query;
    console.log("Filter parameter:", { jobType });

    // Fetch applications and populate jobId with jobType filter
    const applications = await Application.find()
      .populate({
        path: "jobId", // this references the Job model
        match: jobType ? { jobType } : {}, // filter only by jobType
      })
      .sort({ createdAt: -1 });

    // Filter out applications where jobId didn't match (null after populate)
    const filteredApplications = applications.filter(
      (app) => app.jobId !== null
    );

    res.status(200).json(filteredApplications);
  } catch (error) {
    console.error("Error filtering applications by jobType:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
