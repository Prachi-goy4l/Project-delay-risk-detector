const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { createSchemaOptions } = require("./schemaOptions");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "'name' is required"], trim: true, maxlength: 255 },
    email: {
      type: String,
      required: [true, "'email' is required"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 255,
    },
    password: {
      type: String,
      required: [true, "'password' is required"],
      minlength: [6, "Password must be at least 6 characters"],
      maxlength: 255,
      select: false,
    },
    role: {
      type: String,
      enum: ["Manager", "Employee"],
      default: "Employee",
    },
    projectIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Project" }],
  },
  createSchemaOptions({ timestamps: true }),
);

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;
  if (this.password.startsWith("$2a$") || this.password.startsWith("$2b$")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
