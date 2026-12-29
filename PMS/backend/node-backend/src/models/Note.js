const mongoose = require("mongoose");
const { createSchemaOptions } = require("./schemaOptions");

const noteSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "'projectId' is required"],
    },
    projectName: { type: String, trim: true, maxlength: 255 },
    title: { type: String, required: [true, "'title' is required"], trim: true, maxlength: 255 },
    content: { type: String, required: [true, "'content' is required"] },
    category: { type: String, trim: true, maxlength: 50 },
    isPinned: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    createdByName: { type: String, trim: true, maxlength: 255 },
  },
  createSchemaOptions({ timestamps: true }),
);

module.exports = mongoose.model("Note", noteSchema);
