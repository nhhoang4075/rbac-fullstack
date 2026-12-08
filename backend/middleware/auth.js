// TODO(III.1.8, BR-07, BR-09): read the Bearer token, load the user and permissions
// from the database on every request. Errors: 401 UNAUTHENTICATED, INVALID_TOKEN, TOKEN_EXPIRED.
async function authenticate(req, res, next) {
  next(new Error("authenticate is not implemented"));
}

// TODO(III.1.8): 403 FORBIDDEN when req.permissions lacks the code
function requirePermission(code) {
  return (req, res, next) => next(new Error("requirePermission is not implemented"));
}

module.exports = { authenticate, requirePermission };
