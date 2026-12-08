const router = require("express").Router();
const Role = require("../models/Role");
const User = require("../models/User");
const Permission = require("../models/Permission");
const { authenticate, requirePermission } = require("../middleware/auth");
const {
  fail,
  detail,
  notAllowedFields,
  isObjectId,
  parsePaging,
  parseSort,
  escapeRegex,
  pageMeta,
  roleView,
} = require("../utils/http");
const { missingPermissions } = require("../utils/rbac");

router.use(authenticate);

// Số người dùng (chưa bị xóa) đang mang role
const countUsers = (roleId) => User.countDocuments({ roles: roleId, status: { $ne: "deleted" } });

// Kiểm tra mảng mã quyền: đúng kiểu và tồn tại trong danh mục (code mẫu của đề, mục 2.8)
async function checkPermissionList(perms) {
  if (!Array.isArray(perms) || !perms.every((p) => typeof p === "string"))
    return {
      status: 400,
      code: "VALIDATION_ERROR",
      details: [detail("permissions", "INVALID_TYPE", "permissions phải là mảng mã quyền.")],
    };
  const known = new Set((await Permission.find({ code: { $in: perms } })).map((p) => p.code));
  const unknown = perms.filter((p) => !known.has(p));
  if (unknown.length)
    return {
      status: 400,
      code: "PERMISSION_NOT_FOUND",
      details: unknown.map((p) => detail("permissions", "NOT_FOUND", `Quyền '${p}' không tồn tại.`)),
    };
  return null;
}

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
router.post("/", requirePermission("roles:create"), async (req, res) => {
  const body = req.body || {};
  const details = notAllowedFields(body, ["code", "name", "description", "permissions"]);
  if (!body.code) details.push(detail("code", "REQUIRED", "code không được để trống."));
  if (!body.name) details.push(detail("name", "REQUIRED", "name không được để trống."));
  if (details.length) return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", details);

  const perms = body.permissions ?? [];
  const err = await checkPermissionList(perms);
  if (err) return fail(res, err.status, err.code, "Dữ liệu đầu vào không hợp lệ.", err.details);

  const missing = missingPermissions(perms, req.permissions);
  if (missing.length)
    return fail(res, 403, "PRIVILEGE_ESCALATION", `Không thể cấp quyền bạn không có: ${missing.join(", ")}.`);

  if (await Role.exists({ code: body.code }))
    return fail(res, 409, "ROLE_CODE_EXISTS", "Mã vai trò đã tồn tại.");

  const role = await Role.create({ code: body.code, name: body.name, description: body.description, permissions: perms });

  res.status(201).location(`${req.baseUrl}/${role._id}`).json(roleView(role, 0));
});
// PATCH /roles/:roleId — chỉ name, description
router.patch("/:roleId", requirePermission("roles:update"), loadRole, async (req, res) => {
  const body = req.body || {};
  const details = notAllowedFields(body, ["name", "description"]);
  if (details.length) return fail(res, 400, "VALIDATION_ERROR", "Dữ liệu đầu vào không hợp lệ.", details);

  for (const k of ["name", "description"]) if (k in body) req.role[k] = body[k];
  await req.role.save(); // save() chạy lại validator của schema
  res.json(roleView(req.role, await countUsers(req.role._id)));
});
// DELETE /roles/:roleId — BR-05, BR-06
router.delete("/:roleId", requirePermission("roles:delete"), loadRole, async (req, res) => {
  if (req.role.isSystem) return fail(res, 409, "SYSTEM_ROLE_PROTECTED", "Không thể xóa vai trò hệ thống.");
  if ((await countUsers(req.role._id)) > 0)
    return fail(res, 409, "ROLE_IN_USE", "Vai trò đang được gán cho người dùng, không thể xóa.");

  await req.role.deleteOne();
  res.status(204).end();
});
// TODO PUT /roles/:roleId/permissions (roles:update): checkPermissionList, BR-02 cho phần thêm và bớt, BR-05
router.put("/:roleId/permissions", requirePermission("roles:update"), loadRole, async (req, res) => {
  const body = req.body || {};
  const err = await checkPermissionList(body.permissions);
  if (err) return fail(res, err.status, err.code, "Dữ liệu đầu vào không hợp lệ.", err.details);
  const perms = [...new Set(body.permissions)];

  if (req.role.isSystem)
    return fail(res, 409, "SYSTEM_ROLE_PROTECTED", "Không thể đổi bộ quyền của vai trò hệ thống.");

  const added = perms.filter((p) => !req.role.permissions.includes(p));
  const removed = req.role.permissions.filter((p) => !perms.includes(p));
  const missing = missingPermissions([...added, ...removed], req.permissions);
  if (missing.length)
    return fail(res, 403, "PRIVILEGE_ESCALATION", `Không thể thay đổi quyền bạn không có: ${missing.join(", ")}.`);
  
  req.role.permissions = perms;
  await req.role.save();
  res.json(roleView(req.role, await countUsers(req.role._id)));
});

module.exports = router;
