import mongoose from 'mongoose';
import { Job } from "../models/job.model.js";

// admin post krega job
export const postJob = async (req, res) => {
    try {
        const { title, description, requirements, salary, location, jobType, experience, position, companyId } = req.body;
        const userId = req.id;

        // Validate companyId and userId
        if (!mongoose.Types.ObjectId.isValid(companyId)) {
            return res.status(400).json({
                message: "Invalid companyId provided.",
                success: false
            });
        }

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: "Invalid userId provided.",
                success: false
            });
        }

        // Validate other fields
        if (!title || !description || !requirements || !salary || !location || !jobType || !experience || !position || !companyId) {
            return res.status(400).json({
                message: "Something is missing.",
                success: false
            });
        }

        // Create the job
        const job = await Job.create({
            title,
            description,
            requirements: requirements.split(","),
            salary: Number(salary),
            location,
            jobType,
            experienceLevel: experience,
            position,
            company: companyId,
            created_by: userId
        });

        return res.status(201).json({
            message: "New job created successfully.",
            job,
            success: true
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Server error while posting the job.",
            success: false
        });
    }
}

// student k liye - get all jobs
export const getAllJobs = async (req, res) => {
    try {
        const keyword = req.query.keyword?.trim() || ""; // ✅ Trim whitespace
        let query = keyword
            ? {
                  $or: [
                      { title: { $regex: keyword, $options: "i" } },
                      { description: { $regex: keyword, $options: "i" } },
                  ],
              }
            : {}; // ✅ Return all jobs if keyword is empty

        const jobs = await Job.find(query)
            .populate("company") // ✅ No need for explicit path
            .sort({ createdAt: -1 });

        return res.status(200).json({
            jobs,
            success: true,
            message: jobs.length ? "Jobs fetched successfully." : "No jobs found.",
        });
    } catch (error) {
        console.error("Error fetching jobs:", error);
        return res.status(500).json({
            message: "Error fetching jobs.",
            success: false,
        });
    }
};

// student - get job by ID
export const getJobById = async (req, res) => {
    try {
        const jobId = req.params.id;

        // Validate jobId
        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            return res.status(400).json({
                message: "Invalid jobId provided.",
                success: false
            });
        }

        const job = await Job.findById(jobId).populate({
            path: "applications"
        });

        if (!job) {
            return res.status(404).json({
                message: "Job not found.",
                success: false
            });
        }

        return res.status(200).json({ job, success: true });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Error fetching job by ID.",
            success: false
        });
    }
}

// admin - get all jobs created by admin
export const getAdminJobs = async (req, res) => {
    try {
        const adminId = req.id;

        // Validate adminId
        if (!mongoose.Types.ObjectId.isValid(adminId)) {
            return res.status(400).json({
                message: "Invalid adminId provided.",
                success: false
            });
        }

        const jobs = await Job.find({ created_by: adminId }).populate({
            path: 'company',
            // This sort is incorrect in the populate, should use a different method to sort
            options: { sort: { createdAt: -1 } }
        });

        if (!jobs || jobs.length === 0) {
            return res.status(404).json({
                message: "Jobs not found.",
                success: false
            });
        }

        return res.status(200).json({
            jobs,
            success: true
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: "Error fetching admin's jobs.",
            success: false
        });
    }
}
