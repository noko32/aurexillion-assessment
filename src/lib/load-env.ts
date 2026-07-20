import fs from "fs";
import path from "path";

if (!process.env.DATABASE_URL) {
  try {
    const envPath = path.resolve(process.cwd(), ".env");
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, "utf-8");
      for (const line of envContent.split("\n")) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith("#")) {
          const [key, ...values] = trimmed.split("=");
          const value = values.join("=");
          if (key && value) {
            let cleanVal = value.trim();
            if ((cleanVal.startsWith('"') && cleanVal.endsWith('"')) || 
                (cleanVal.startsWith("'") && cleanVal.endsWith("'"))) {
              cleanVal = cleanVal.slice(1, -1);
            }
            process.env[key.trim()] = cleanVal;
          }
        }
      }
    }
  } catch (err) {
    console.warn("Could not load .env file:", err);
  }
}
