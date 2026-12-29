const config = require("./config/env");
const { connectDatabase, disconnectDatabase } = require("./config/db");
const { initializeDatabase } = require("./config/seeder");
const { createApp } = require("./app");

async function start() {
  await connectDatabase();
  await initializeDatabase();

  const app = createApp();
  const server = app.listen(config.port, () => {
    console.log(`Worksphere PMS MERN API listening on ${config.port}`);
  });

  const shutdown = async () => {
    server.close();
    await disconnectDatabase();
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

if (require.main === module) {
  start().catch((error) => {
    console.error("Unable to start Worksphere PMS MERN API:", error);
    process.exitCode = 1;
  });
}

module.exports = { start };
