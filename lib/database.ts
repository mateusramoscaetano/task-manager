import { writeFileSync, readFileSync, existsSync } from "fs";
import { join } from "path";

const dataPath = join(process.cwd(), "data", "responses.json");

// Ensure data directory exists
import { mkdirSync } from "fs";
const dataDir = join(process.cwd(), "data");
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

// Initialize data file if it doesn't exist
if (!existsSync(dataPath)) {
  writeFileSync(dataPath, JSON.stringify([]));
}

export const saveResponse = (data: any) => {
  try {
    const responses = JSON.parse(readFileSync(dataPath, "utf8"));
    const newResponse = {
      id: Date.now(),
      ...data,
      created_at: new Date().toISOString(),
    };
    responses.push(newResponse);
    writeFileSync(dataPath, JSON.stringify(responses, null, 2));
    return { success: true, id: newResponse.id };
  } catch (error) {
    console.error("Error saving response:", error);
    return { success: false, error: "Failed to save response" };
  }
};

export const getResponses = () => {
  try {
    const responses = JSON.parse(readFileSync(dataPath, "utf8"));
    return { success: true, data: responses };
  } catch (error) {
    console.error("Error fetching responses:", error);
    return { success: false, error: "Failed to fetch responses" };
  }
};
