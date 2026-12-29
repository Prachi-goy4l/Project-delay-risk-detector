const mongoose = require("mongoose");
const { createSchemaOptions } = require("./schemaOptions");

const meetingSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "'title' is required"], trim: true, maxlength: 255 },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", default: null },
    projectName: { type: String, trim: true, maxlength: 255 },
    date: { type: String, trim: true },
    time: { type: String, trim: true },
    duration: { type: Number, default: null },
    agenda: { type: String, trim: true, maxlength: 2000 },
    link: { type: String, trim: true, maxlength: 500 },
    organizerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    organizerEmail: { type: String, trim: true, maxlength: 255 },
    organizerName: { type: String, trim: true, maxlength: 255 },
    attendeeIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    attendeeEmails: [{ type: String, trim: true }],
    status: { type: String, trim: true, default: "Scheduled", maxlength: 30 },
  },
  createSchemaOptions({ timestamps: true }),
);

module.exports = mongoose.model("Meeting", meetingSchema);
