const mongoose = require("mongoose");

// TODO(II.1.4): email (unique, lowercase), fullName (2-100), phone (E.164, optional),
// passwordHash (select: false), status active|locked|deleted, roles [ObjectId -> Role],
// lastLoginAt, timestamps. Responses expose "id", never _id, __v or passwordHash.
const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, trim: true, lowercase: true, match: /^\S+@\S+\.\S+$/ },
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    phone: { type: String, default: null, match: /^\+[1-9]\d{7,14}$/ },
    passwordHash: { type: String, required: true, select: false },
    status: { type: String, enum: ["active", "locked", "deleted"], default: "active" },
    roles: [{ type: mongoose.Schema.Types.ObjectId, ref: "Role" }],
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema); // TODO: export mongoose.model("User", schema)
