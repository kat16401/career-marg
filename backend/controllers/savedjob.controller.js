import SavedJob from "../models/savedjob.model.js";
import Job from "../models/job.model.js";

export const saveJob = async (req, res) => {
  try {
    const { userId, jobId } = req.body;

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Check if already saved
    const existingSave = await SavedJob.findOne({ userId, jobId });
    if (existingSave) {
      return res.status(400).json({ message: "Job already saved" });
    }

    const savedJob = new SavedJob({ userId, jobId });
    await savedJob.save();

    res.status(201).json({ message: "Job saved successfully", savedJob });
  } catch (error) {
    console.error("Error saving job:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const unsaveJob = async (req, res) => {
  try {
    const { userId, jobId } = req.body;

    const result = await SavedJob.findOneAndDelete({ userId, jobId });
    if (!result) {
      return res.status(404).json({ message: "Saved job not found" });
    }

    res.status(200).json({ message: "Job unsaved successfully" });
  } catch (error) {
    console.error("Error unsaving job:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getSavedJobs = async (req, res) => {
  try {
    const { userId } = req.params;

    const savedJobs = await SavedJob.find({ userId })
      .populate({
        path: "jobId",
        select:
          "title companyAddress workType jobType aboutJob aboutCompany positions companyLogo createdAt",
      })
      .sort({ createdAt: -1 });

    res.status(200).json(savedJobs.map((item) => item.jobId));
  } catch (error) {
    console.error("Error fetching saved jobs:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const checkJobSaved = async (req, res) => {
  try {
    const { userId, jobId } = req.params;

    const savedJob = await SavedJob.findOne({ userId, jobId });
    res.status(200).json({ isSaved: !!savedJob });
  } catch (error) {
    console.error("Error checking saved job:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
