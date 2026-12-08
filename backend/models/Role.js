const mongoose = require("mongoose");

// TODO(II.1.3): code (unique, ^[a-z][a-z0-9-]{2,49}$, immutable), name (2-100),
// description, isSystem (default false), permissions [String]
const roleSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, match: /^[a-z][a-z0-9-]{2,49}$/, immutable: true },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    description: { type: String, default: "" },
    isSystem: { type: Boolean, default: false, immutable: true },
    permissions: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Role", roleSchema); // TODO: export mongoose.model("Role", schema)
