import express from "express";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { getAdminJobs, getAllJobs, getJobById, postJob } from "../controllers/job.controller.js";
import authorizeRoles from "../middlewares/authorizeRoles.js";

const router = express.Router();

router.route("/post").post(isAuthenticated, authorizeRoles("recruiter"), postJob);
router.route("/get").get(getAllJobs);
router.route("/getadminjobs").get(isAuthenticated, authorizeRoles("recruiter"), getAdminJobs);
router.route("/get/:id").get(getJobById);

export default router;
