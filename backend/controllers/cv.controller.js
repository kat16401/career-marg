import CV from "../models/cv.model.js";

export const saveCV = async (req, res) => {
  try {
    const {
      userId,
      cvId, // ID of the specific CV to update (optional)
      cvName,
      format,
      personalInfo,
      experience,
      education,
      skills,
      certifications,
    } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    if (!personalInfo?.name || !personalInfo?.email) {
      return res.status(400).json({
        success: false,
        message: "Name and Email are required",
      });
    }

    let cv;
    if (cvId) {
      // Update specific CV
      cv = await CV.findOne({ _id: cvId, userId });
    }

    if (cv) {
      // ✅ UPDATE EXISTING CV
      cv.cvName = cvName ?? cv.cvName;
      cv.format = format ?? cv.format;
      cv.personalInfo = personalInfo;
      cv.experience = experience;
      cv.education = education;
      cv.skills = skills;
      cv.certifications = certifications;
      cv.updatedAt = new Date();

      await cv.save();

      return res.status(200).json({
        success: true,
        message: "CV updated successfully",
        data: cv,
      });
    } else {
      // ➕ CREATE NEW CV
      const newCV = await CV.create({
        userId,
        cvName: cvName || "My CV",
        format,
        personalInfo,
        experience,
        education,
        skills,
        certifications,
      });

      return res.status(201).json({
        success: true,
        message: "CV created successfully",
        data: newCV,
      });
    }
  } catch (error) {
    console.error("Save CV Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save CV",
      error: error.message,
    });
  }
};

export const getCV = async (req, res) => {
  try {
    const { userId } = req.params;
    // Get the most recently updated CV by default
    const cv = await CV.findOne({ userId }).sort({ updatedAt: -1 });

    if (!cv) {
      return res.status(404).json({ success: false, message: "CV not found" });
    }

    res.status(200).json({ success: true, data: cv });
  } catch (error) {
    console.error("Get CV Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch CV" });
  }
};

export const getAllCVs = async (req, res) => {
  try {
    const { userId } = req.params;
    const cvs = await CV.find({ userId }).sort({ updatedAt: -1 });
    res.status(200).json({ success: true, data: cvs });
  } catch (error) {
    console.error("Get All CVs Error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch CVs" });
  }
};

export default {
  saveCV,
  getCV,
  getAllCVs,
};
