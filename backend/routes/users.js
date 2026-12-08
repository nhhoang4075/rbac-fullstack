const router = require("express").Router();

// TODO GET / (users:read): q (>=2 chars, escape regex), status, roleId, sort, page, limit (1-100)
//   never return deleted users; Promise.all(find, countDocuments); 400 INVALID_QUERY_PARAMETER
// TODO POST / (users:create, 201 + Location): allow-list, strong password, default role member
//   400 VALIDATION_ERROR / ROLE_NOT_FOUND, 403 FORBIDDEN / PRIVILEGE_ESCALATION,
//   409 EMAIL_ALREADY_EXISTS
// TODO GET /:userId (users:read): 404 USER_NOT_FOUND (also for invalid ObjectId)
// TODO PATCH /:userId (users:update): only fullName, phone, email, status
//   400 FIELD_NOT_ALLOWED, 403 SELF_ACTION_FORBIDDEN, 409 EMAIL_ALREADY_EXISTS / LAST_SUPER_ADMIN
// TODO DELETE /:userId (users:delete, 204): soft delete; BR-03, BR-04
// TODO GET /:userId/roles (users:read): { data, meta: { totalItems } }
// TODO PUT /:userId/roles/:roleId (roles:assign, 204, idempotent): BR-02
// TODO DELETE /:userId/roles/:roleId (roles:assign, 204, idempotent): BR-02, BR-03, BR-04

module.exports = router;
