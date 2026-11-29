import express from "express";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";

const app = express();

app.use(express.json());

// Module route-গুলো পরের Phase-এ এখানে যোগ হবে

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
