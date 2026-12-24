import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./lib/logger";

app.listen(env.PORT, (error) => {
  if (error) {
    logger.fatal({ err: error }, "Server failed to start");
    process.exit(1);
  }
  logger.info(`Server listening on port ${env.PORT}`);
});
