import app from "./app";
import { env } from "./config/env";
import { initSchema } from "./config/schema";

const start = async (): Promise<void> => {
  await initSchema();
  app.listen(env.PORT, () => {
    console.log(`Server running on port ${env.PORT}`);
  });
};

start().catch((err) => {
  console.error("Startup failed:", err);
  process.exit(1);
});
