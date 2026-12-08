require("dotenv").config();
// TODO(III.1.7, III.1.11): 10 permissions, 4 system roles with the matrix in II.1.5,
// and the minimum user data required by the assignment.
const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")
const Permission = require("./models/Permission")
const Role = require("./models/Role")
const User = require("./models/User")

const PERMISSIONS = [
  ["users:read", "Xem danh sách và chi tiết người dùng"],
  ["users:create", "Tạo người dùng"],
  ["users:update", "Sửa thông tin, khóa/mở khóa người dùng"],
  ["users:delete", "Xóa người dùng"],
  ["roles:read", "Xem vai trò và quyền của vai trò"],
  ["roles:create", "Tạo vai trò"],
  ["roles:update", "Sửa vai trò, thay bộ quyền của vai trò"],
  ["roles:delete", "Xóa vai trò"],
  ["roles:assign", "Gán / gỡ vai trò cho người dùng"],
  ["permissions:read", "Xem danh mục quyền"],
].map(([code, description]) => ({
  code,
  resource: code.split(":")[0],
  action: code.split(":")[1],
  description,
}));

const ROLES = [
  {
    code: "super-admin",
    name: "Quản trị viên tối cao",
    isSystem: true,
    permissions: PERMISSIONS.map((p) => p.code),
  },
  {
    code: "auditor",
    name: "Kiểm toán viên",
    isSystem: true,
    permissions: ["users:read", "roles:read", "permissions:read"],
  },
  {
    code: "user-manager",
    name: "Quản lý người dùng",
    isSystem: true,
    permissions: ["users:read", "users:create", "users:update", "roles:read", "roles:assign", "permissions:read"],
  },
  {
    code: "member",
    name: "Thành viên",
    isSystem: true,
    permissions: [],
  },
  {
    code: "tro-giang",
    name: "Trợ giảng",
    isSystem: false,
    permissions: ["users:read", "roles:read"],
  },
];

const USERS = require("./seed-users.json");

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([
    Permission.deleteMany({}), Role.deleteMany({}), User.deleteMany({}),
  ]);
  await Promise.all([
    Permission.init(),
    Role.init(),
    User.init(),
  ])
  await Permission.insertMany(PERMISSIONS);
  const roles = await Role.insertMany(ROLES);
  const roleId = Object.fromEntries(roles.map((r) => [r.code, r._id]));

  for (const u of USERS) {
    await User.create({
      email: u.email,
      fullName: u.fullName,
      passwordHash: await bcrypt.hash(process.env.SEED_PASSWORD, 10),
      roles: u.roles.map((code) => roleId[code])
    })
  }
  await mongoose.disconnect();
})();

console.log("Seed done");
