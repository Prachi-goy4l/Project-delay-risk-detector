const mongoose = require("mongoose");
const { createSchemaOptions } = require("./schemaOptions");

const projectSchema = new mongoose.Schema(
  {
    projectName: {
      type: String,
      required: [true, "'projectName' is required"],
      trim: true,
      maxlength: 255,
    },
    members: { type: String, trim: true, maxlength: 500 },
    description: { type: String, trim: true, maxlength: 2000 },
    startDate: { type: String, trim: true },
    deadline: { type: String, trim: true },
    status: { type: String, trim: true, default: "Not Started", maxlength: 30 },
    assignedUserIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  createSchemaOptions({ timestamps: true }),
);

module.exports = mongoose.model("Project", projectSchema);
