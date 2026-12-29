function serializeIds(value) {
  if (Array.isArray(value)) return value.map(serializeIds);
  if (value && typeof value === "object" && value._bsontype === "ObjectId") {
    return String(value);
  }
  return value;
}

function createSchemaOptions(extra = {}) {
  return {
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        for (const [key, val] of Object.entries(ret)) {
          ret[key] = serializeIds(val);
        }
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform(doc, ret) {
        ret.id = String(ret._id);
        delete ret._id;
        return ret;
      },
    },
    ...extra,
  };
}

module.exports = { createSchemaOptions };
