const mongoose = require("mongoose");
const { createSchemaOptions } = require("./schemaOptions");

const taskSchema = new mongoose.Schema(
  {
    taskName: {
      type: String,
      required: [true, "'taskName' is required"],
      trim: true,
      maxlength: 255,
    },
    description: { type: String, trim: true, maxlength: 2000 },
    assignedTo: { type: String, trim: true, maxlength: 255 },
    assignedToUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "'projectId' is required"],
    },
    priority: { type: String, trim: true, default: "Medium", maxlength: 20 },
    deadline: { type: String, trim: true },
    status: { type: String, trim: true, default: "Pending", maxlength: 30 },
  },
  createSchemaOptions({ timestamps: true }),
);

module.exports = mongoose.model("Task", taskSchema);
