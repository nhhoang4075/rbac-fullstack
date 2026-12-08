const mongoose = require("mongoose");

// TODO(II.1.4): email (unique, lowercase), fullName (2-100), phone (E.164, optional),
// passwordHash (select: false), status active|locked|deleted, roles [ObjectId -> Role],
// lastLoginAt, timestamps. Responses expose "id", never _id, __v or passwordHash.

module.exports = {}; // TODO: export mongoose.model("User", schema)
