
const { createApp } = require("../src/app");
const { connectDatabase } = require("../src/config/db");

const app = createApp();

let dbConnectionPromise;

module.exports = async (req, res) => {
  try {
    if (!dbConnectionPromise) {
      dbConnectionPromise = connectDatabase().catch((error) => {
        dbConnectionPromise = null;
        throw error;
      });
    }

    await dbConnectionPromise;
    return app(req, res);
  } catch (error) {
    console.error("Vercel API initialization failed:", error);

    return res.status(500).json({
      message: "Server initialization failed",
    });
  }
};
