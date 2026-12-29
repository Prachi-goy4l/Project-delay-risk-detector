const mongoose = require("mongoose");
const { createSchemaOptions } = require("./schemaOptions");

const teamMemberSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    name: { type: String, required: [true, "'name' is required"], trim: true, maxlength: 255 },
    email: { type: String, trim: true, lowercase: true, maxlength: 255 },
    role: { type: String, trim: true, maxlength: 100 },
    department: { type: String, trim: true, maxlength: 100 },
    projectName: { type: String, trim: true, maxlength: 255 },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", default: null },
    projectIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Project" }],
  },
  createSchemaOptions({ timestamps: true }),
);

teamMemberSchema.virtual("project").get(function getProjectAlias() {
  return this.projectName;
});

module.exports = mongoose.model("TeamMember", teamMemberSchema);
