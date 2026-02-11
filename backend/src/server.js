import { app } from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { logger } from "./utils/logger.js";

const start = async () => {
  await connectDB();

  app.listen(env.port, () => {
    logger.info("NyayaSetu backend listening", { port: env.port, env: env.nodeEnv });
  });
};

start().catch((err) => {
  logger.error("Failed to start server", { error: err.message });
  process.exit(1);
});

