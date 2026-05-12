const { Router } = require("express");
const router = Router();
const serviceController = require("../controllers/serviceController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, serviceController.getAll);
router.get("/status", authMiddleware,serviceController.getStatuses)
router.get("/type", authMiddleware, serviceController.getTypes)
router.post("/", serviceController.post);
router.put("/:id", authMiddleware, serviceController.put);
router.delete("/:id", authMiddleware, serviceController.delete);

module.exports = router;
    