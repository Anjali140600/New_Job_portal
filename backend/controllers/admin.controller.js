import { User } from "../models/user.model.js";
import { Job } from "../models/job.model.js";
import { Company } from "../models/company.model.js";
import { Application } from "../models/application.model.js";

export const getDashboard = async (_req, res) => {
    const [users, jobs, companies, applications] = await Promise.all([
        User.countDocuments(), Job.countDocuments(), Company.countDocuments(), Application.countDocuments()
    ]);
    return res.json({ stats: { users, jobs, companies, applications }, success: true });
};

export const getUsers = async (_req, res) => {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    return res.json({ users, success: true });
};

export const getJobs = async (_req, res) => {
    const jobs = await Job.find().populate("company").populate("created_by", "fullname email role").sort({ createdAt: -1 });
    return res.json({ jobs, success: true });
};

export const getCompanies = async (_req, res) => {
    const companies = await Company.find().populate("userId", "fullname email role").sort({ createdAt: -1 });
    return res.json({ companies, success: true });
};

export const getApplications = async (_req, res) => {
    const applications = await Application.find()
        .populate("applicant", "fullname email")
        .populate({ path: "job", select: "title company", populate: { path: "company", select: "name" } })
        .sort({ createdAt: -1 });
    return res.json({ applications, success: true });
};

export const deleteApplication = async (req, res) => {
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) return res.status(404).json({ message: "Application not found.", success: false });
    await Job.findByIdAndUpdate(application.job, { $pull: { applications: application._id } });
    return res.json({ message: "Application deleted.", success: true });
};

export const deleteUser = async (req, res) => {
    if (req.id === req.params.id) return res.status(400).json({ message: "You cannot delete your own admin account.", success: false });
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found.", success: false });
    if (user.role === "admin") return res.status(403).json({ message: "Admin accounts cannot be deleted here.", success: false });
    await Application.deleteMany({ applicant: user._id });
    await User.findByIdAndDelete(user._id);
    return res.json({ message: "User deleted.", success: true });
};

export const deleteJob = async (req, res) => {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found.", success: false });
    await Application.deleteMany({ job: job._id });
    await job.deleteOne();
    return res.json({ message: "Job deleted.", success: true });
};

export const deleteCompany = async (req, res) => {
    const jobs = await Job.find({ company: req.params.id }).select("_id");
    const jobIds = jobs.map(job => job._id);
    await Application.deleteMany({ job: { $in: jobIds } });
    await Job.deleteMany({ company: req.params.id });
    const company = await Company.findByIdAndDelete(req.params.id);
    if (!company) return res.status(404).json({ message: "Company not found.", success: false });
    return res.json({ message: "Company and its jobs deleted.", success: true });
};
