const { User } = require("../models");
const createCrudController = require("./createCrudController");

module.exports = createCrudController(User);
