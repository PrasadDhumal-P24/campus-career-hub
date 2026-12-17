const express = require("express");
const controller = require("../controllers/opportunityController");
const validateObjectId = require("../middleware/validateObjectId");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();
const recruiterOnly = [requireAuth, requireRole("recruiter")];

// Public read endpoints (fixed paths must come before "/:id")
router.get("/", controller.list);
router.get("/filters", controller.filters);
router.get("/mine", ...recruiterOnly, controller.mine);
router.get("/:id", validateObjectId(), controller.getOne);

// Write endpoints: recruiters only. Update and delete also check ownership in the controller.
router.post("/", ...recruiterOnly, controller.create);
router.patch("/:id", validateObjectId(), ...recruiterOnly, controller.update);
router.delete("/:id", validateObjectId(), ...recruiterOnly, controller.remove);

module.exports = router;
