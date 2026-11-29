import "dotenv/config";
import { initSchema } from "./config/schema";

const start = async (): Promise<void> => {
  await initSchema();
  console.log("Server setup ok");
};

start().catch((err) => {
  console.error("Startup failed:", err);
  process.exit(1);
});
