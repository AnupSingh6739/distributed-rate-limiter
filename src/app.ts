import express from "express";
import { loadLuaScript } from "./limiter/loadLua";
import { rateLimiter } from "./middleware/rateLimiter";

async function start() {
  const app = express();

  const luaSha = await loadLuaScript();

  app.use(rateLimiter(luaSha));

  app.get("/api/data", (_req, res) => {
    res.json({ message: "Success" });
  });

  app.listen(3000, () => {
    console.log("Server running on port 3000");
  });
}

start();
