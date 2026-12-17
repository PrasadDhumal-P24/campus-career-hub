const express = require("express");
const controller = require("../controllers/savedController");
const validateObjectId = require("../middleware/validateObjectId");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth, requireRole("student"));

router.get("/", controller.list);
router.get("/ids", controller.ids);
router.post("/:opportunityId", validateObjectId("opportunityId"), controller.add);
router.delete("/:opportunityId", validateObjectId("opportunityId"), controller.remove);

module.exports = router;
