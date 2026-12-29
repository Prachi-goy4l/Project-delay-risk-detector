const mongoose = require("mongoose");
const { createSchemaOptions } = require("./schemaOptions");

const notificationSchema = new mongoose.Schema(
  {
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    recipientEmail: { type: String, trim: true, maxlength: 255 },
    title: { type: String, trim: true, maxlength: 255 },
    message: { type: String, trim: true, maxlength: 1000 },
    type: { type: String, trim: true, maxlength: 50 },
    relatedId: { type: String, trim: true, maxlength: 100 },
    read: { type: Boolean, default: false },
  },
  createSchemaOptions({ timestamps: true }),
);

module.exports = mongoose.model("Notification", notificationSchema);
