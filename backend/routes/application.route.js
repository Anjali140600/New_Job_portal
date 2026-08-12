

import express from "express";
import {singleUpload} from "../middlewares/multer.js"
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { applyJob,getAppliedJobs,getApplicants, updateStatus } from "../controllers/application.controller.js";

const router=express.Router();
router.route("/apply/:id").get(isAuthenticated,applyJob);

router.route("/get").get(isAuthenticated,getAppliedJobs);
router.route("/:id/applicants").get(isAuthenticated,getApplicants);
router.route("/status/:id/update").post(isAuthenticated,singleUpload,updateStatus);




export default router;