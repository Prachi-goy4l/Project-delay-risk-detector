const { Notification } = require("../models");
const createCrudController = require("./createCrudController");

function normalizeNotificationInput(body) {
  if (body.userId && !body.recipientId) {
    body.recipientId = body.userId;
  }
  return body;
}

module.exports = createCrudController(Notification, {
  transformInput: normalizeNotificationInput,
});
