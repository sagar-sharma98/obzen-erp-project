const app = require("./app");
const connectDatabase = require("./config/db");
const env = require("./config/env");
const { seedSuperAdmin } = require("./services/auth.service");

const startServer = async () => {
  try {
    await connectDatabase();
    await seedSuperAdmin();

    app.listen(env.port, () => {
      console.log(`Server running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server");
    console.error(error.message);
    process.exit(1);
  }
};

startServer();
