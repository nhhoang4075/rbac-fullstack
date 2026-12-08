const router = require("express").Router();
const Role = require("../models/Role");
const User = require("../models/User");
const Permission = require("../models/Permission");
const { authenticate, requirePermission } = require("../middleware/auth");
const { fail, detail, isObjectId, parsePaging, parseSort, escapeRegex, pageMeta, roleView } = require("../utils/http");

router.use(authenticate);

// Số người dùng (chưa bị xóa) đang mang role
const countUsers = (roleId) => User.countDocuments({ roles: roleId, status: { $ne: "deleted" } });

// Middleware nạp role theo :roleId
async function loadRole(req, res, next) {
  const { roleId } = req.params;
  const role = isObjectId(roleId) ? await Role.findById(roleId) : null;
  if (!role) return fail(res, 404, "ROLE_NOT_FOUND", "Không tìm thấy vai trò.");
  req.role = role;
  next();
}

// GET /roles?q=&page=&limit=&sort=
router.get("/", requirePermission("roles:read"), async (req, res) => {
  const q = req.query;
  const details = [];
  const { page, limit } = parsePaging(q, details);
  const sort = parseSort(q.sort || "name", ["name", "code", "createdAt"], details);
  if (details.length) return fail(res, 400, "INVALID_QUERY_PARAMETER", "Tham số truy vấn không hợp lệ.", details);

  const filter = {};
  if (q.q) {
    const re = { $regex: escapeRegex(String(q.q).trim()), $options: "i" };
    filter.$or = [{ name: re }, { code: re }];
  }
  const [items, totalItems] = await Promise.all([
    Role.find(filter)
      .sort({ ...sort, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Role.countDocuments(filter),
  ]);
  const counts = await Promise.all(items.map((r) => countUsers(r._id)));
  res.json({ data: items.map((r, i) => roleView(r, counts[i])), meta: pageMeta(page, limit, totalItems) });
});

// GET /roles/:roleId
router.get("/:roleId", requirePermission("roles:read"), loadRole, async (req, res) => {
  res.json(roleView(req.role, await countUsers(req.role._id)));
});

// GET /roles/:roleId/permissions
router.get("/:roleId/permissions", requirePermission("roles:read"), loadRole, async (req, res) => {
  const items = await Permission.find({ code: { $in: req.role.permissions } }).sort({ resource: 1, code: 1 });
  const data = items.map((p) => ({ code: p.code, resource: p.resource, action: p.action, description: p.description }));
  res.json({ data, meta: { totalItems: data.length } });
});

// TODO POST /roles (roles:create, 201 + Location): allow-list, checkPermissionList, BR-02, 409 ROLE_CODE_EXISTS
// TODO PATCH /roles/:roleId (roles:update): chỉ name, description
// TODO DELETE /roles/:roleId (roles:delete, 204): 409 SYSTEM_ROLE_PROTECTED / ROLE_IN_USE
// TODO PUT /roles/:roleId/permissions (roles:update): checkPermissionList, BR-02 cho phần thêm và bớt, BR-05

module.exports = router;
