const router = require("express").Router();
const Permission = require("../models/Permission");
const { authenticate, requirePermission } = require("../middleware/auth");

router.use(authenticate);

// GET /permissions?resource=users — danh mục quyền, sắp theo resource rồi code
router.get("/", requirePermission("permissions:read"), async (req, res) => {
  const filter = req.query.resource ? { resource: String(req.query.resource) } : {};
  const items = await Permission.find(filter).sort({ resource: 1, code: 1 });
  const data = items.map((p) => ({ code: p.code, resource: p.resource, action: p.action, description: p.description }));
  res.json({ data, meta: { totalItems: data.length } });
});

module.exports = router;
