import { promises as fs } from "fs";
import path from "path";

const dataDir = path.join(process.cwd(), "data");

export const readJsonFile = async <T>(fileName: string): Promise<T> => {
  const filePath = path.join(dataDir, fileName);
  const content = await fs.readFile(filePath, "utf-8");
  return JSON.parse(content) as T;
};

export const writeJsonFile = async <T>(fileName: string, value: T) => {
  const filePath = path.join(dataDir, fileName);
  await fs.writeFile(filePath, JSON.stringify(value, null, 2), "utf-8");
};
