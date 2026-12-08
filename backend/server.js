require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const origins = (process.env.CORS_ORIGINS || "").split(",").filter(Boolean);

app.use(cors({ origin: origins }));
// TODO(III.2.9): expose the Location header if the frontend needs it
app.use(express.json());

app.use("/api/v1", require("./routes/auth"));
app.use("/api/v1/users", require("./routes/users"));
app.use("/api/v1/roles", require("./routes/roles"));
app.use("/api/v1/permissions", require("./routes/permissions"));

// TODO(II.2.3, III.1.6): JSON 404 handler (ENDPOINT_NOT_FOUND)
// TODO(III.1.6, III.2.9): error handler (MALFORMED_JSON, duplicate key -> 409, INTERNAL_ERROR)

async function start() {
  await mongoose.connect(process.env.MONGODB_URI);
  const port = process.env.PORT || 3001;
  app.listen(port, () => console.log(`API listening on port ${port}`));
}

start();
