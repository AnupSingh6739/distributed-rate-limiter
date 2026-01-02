import fs from "fs";
import path from "path";
import { redis } from "../redis/client";

// __dirname is available in CommonJS
const luaPath = path.join(__dirname, "tokenBucket.lua");
export const luaScript = fs.readFileSync(luaPath, "utf8");

export async function loadLuaScript(): Promise<string> {
  const sha = await redis.script("LOAD", luaScript);
  return sha as string;
}
