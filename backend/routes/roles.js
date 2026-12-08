const router = require("express").Router();

// TODO GET / (roles:read): q, page, limit, sort name|code|createdAt; include userCount
// TODO POST / (roles:create, 201 + Location): PERMISSION_NOT_FOUND, BR-02, ROLE_CODE_EXISTS
// TODO GET /:roleId (roles:read): 404 ROLE_NOT_FOUND
// TODO PATCH /:roleId (roles:update): only name, description
// TODO DELETE /:roleId (roles:delete, 204): 409 SYSTEM_ROLE_PROTECTED / ROLE_IN_USE
// TODO GET /:roleId/permissions (roles:read)
// TODO PUT /:roleId/permissions (roles:update): replace all; BR-02 on added and removed, BR-05

module.exports = router;
