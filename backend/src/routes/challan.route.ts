import { Router } from "express";
import { getChallans, getChallanById, createChallan, updateChallanStatus } from "../controllers/challan.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

router.use(authenticate);

router.get("/", getChallans);
router.get("/:id", getChallanById);
router.post("/", createChallan);
router.put("/:id/status", updateChallanStatus);

export default router;
