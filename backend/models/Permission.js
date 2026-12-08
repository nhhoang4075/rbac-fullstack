const mongoose = require("mongoose");

// TODO(II.1.2): code (unique, "users:read"), resource, action, description
const permissionSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  resource: { type: String, required: true },
  action: { type: String, required: true },
  description: { type: String, default: "" },
});

module.exports = mongoose.model("Permission", permissionSchema); // TODO: export mongoose.model("Permission", schema)
