const mongoose = require("mongoose");
const { createSchemaOptions } = require("./schemaOptions");

const meetingRequestSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "'title' is required"], trim: true, maxlength: 255 },
    agenda: { type: String, trim: true, maxlength: 2000 },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", default: null },
    projectName: { type: String, trim: true, maxlength: 255 },
    requesterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    requesterEmail: { type: String, trim: true, maxlength: 255 },
    requesterName: { type: String, trim: true, maxlength: 255 },
    managerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    managerEmail: { type: String, trim: true, maxlength: 255 },
    preferredDate: { type: String, trim: true },
    preferredTime: { type: String, trim: true },
    status: { type: String, trim: true, lowercase: true, default: "pending", maxlength: 30 },
    reviewedById: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },
  },
  createSchemaOptions({ timestamps: true }),
);

module.exports = mongoose.model("MeetingRequest", meetingRequestSchema);
