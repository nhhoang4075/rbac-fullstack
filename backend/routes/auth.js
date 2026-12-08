const router = require("express").Router();

// TODO POST /auth/tokens (public, 200)
//   body { grantType: "password", email, password } -> { tokenType, accessToken, expiresIn }
//   400 VALIDATION_ERROR, 401 INVALID_CREDENTIALS (same message for both cases),
//   403 ACCOUNT_LOCKED. JWT payload holds only "sub". Update lastLoginAt.
// TODO GET /me (authenticated, 200): user + sorted effective permissions

module.exports = router;
