const mongoose = require("mongoose");
const asyncHandler = require("../utils/asyncHandler");

function buildQueryFilter(query = {}) {
  const filter = {};
  for (const [key, value] of Object.entries(query)) {
    if (key.startsWith("_") || value === undefined || value === "") continue;
    if (mongoose.isValidObjectId(value)) {
      filter[key] = value;
    } else if (value === "true" || value === "false") {
      filter[key] = value === "true";
    } else {
      filter[key] = new RegExp(`^${String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i");
    }
  }
  return filter;
}

function createCrudController(Model, options = {}) {
  const {
    transformInput = (body) => body,
    beforeCreate,
    beforeUpdate,
    afterSave,
    beforeDelete,
  } = options;

  return {
    list: asyncHandler(async (req, res) => {
      const filter = buildQueryFilter(req.query);
      const items = await Model.find(filter).sort({ _id: 1 });
      res.json(items.map((item) => item.toJSON()));
    }),

    getById: asyncHandler(async (req, res) => {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({});
      }
      const item = await Model.findById(req.params.id);
      if (!item) return res.status(404).json({});
      return res.json(item.toJSON());
    }),

    create: asyncHandler(async (req, res) => {
      const payload = transformInput({ ...req.body });
      if (beforeCreate) await beforeCreate(payload, req);
      const created = await Model.create(payload);
      if (afterSave) await afterSave(created, payload, req);
      return res.status(201).json(created.toJSON());
    }),

    replace: asyncHandler(async (req, res) => {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({});
      }
      const payload = transformInput({ ...req.body });
      if (beforeUpdate) await beforeUpdate(payload, req);
      const updated = await Model.findByIdAndUpdate(req.params.id, payload, {
        new: true,
        runValidators: true,
      });
      if (!updated) return res.status(404).json({});
      if (afterSave) await afterSave(updated, payload, req);
      return res.json(updated.toJSON());
    }),

    update: asyncHandler(async (req, res) => {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({});
      }
      const payload = transformInput({ ...req.body });
      if (beforeUpdate) await beforeUpdate(payload, req);
      const updated = await Model.findByIdAndUpdate(
        req.params.id,
        { $set: payload },
        { new: true, runValidators: true },
      );
      if (!updated) return res.status(404).json({});
      if (afterSave) await afterSave(updated, payload, req);
      return res.json(updated.toJSON());
    }),

    remove: asyncHandler(async (req, res) => {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(404).json({});
      }
      const existing = await Model.findById(req.params.id);
      if (!existing) return res.status(404).json({});
      if (beforeDelete) await beforeDelete(existing, req);
      await Model.findByIdAndDelete(req.params.id);
      return res.json({});
    }),
  };
}

module.exports = createCrudController;
