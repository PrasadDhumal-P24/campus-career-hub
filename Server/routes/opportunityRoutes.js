const express = require("express");
const controller = require("../controllers/opportunityController");
const validateObjectId = require("../middleware/validateObjectId");

const router = express.Router();

// Public read endpoints
router.get("/", controller.list);
router.get("/:id", validateObjectId, controller.getOne);

// Write endpoints. TODO(auth): add requireAuth + requireRole("recruiter")
// here once /api/auth exists. These are open for now, same as the original MVP.
router.post("/", controller.create);
router.patch("/:id", validateObjectId, controller.update);
router.delete("/:id", validateObjectId, controller.remove);

module.exports = router;
