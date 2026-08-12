import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import authorizeRoles from "../middlewares/authorizeRoles.js";
import { deleteApplication, deleteCompany, deleteJob, deleteUser, getApplications, getCompanies, getDashboard, getJobs, getUsers } from "../controllers/admin.controller.js";

const router = express.Router();
const asyncHandler = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
router.use(isAuthenticated, authorizeRoles("admin"));
router.get("/dashboard", asyncHandler(getDashboard));
router.get("/users", asyncHandler(getUsers));
router.delete("/users/:id", asyncHandler(deleteUser));
router.get("/jobs", asyncHandler(getJobs));
router.delete("/jobs/:id", asyncHandler(deleteJob));
router.get("/companies", asyncHandler(getCompanies));
router.delete("/companies/:id", asyncHandler(deleteCompany));
router.get("/applications", asyncHandler(getApplications));
router.delete("/applications/:id", asyncHandler(deleteApplication));
export default router;
