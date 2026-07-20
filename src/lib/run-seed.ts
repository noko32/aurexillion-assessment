import "./load-env";
import { seed } from "./seed";

console.log("Using database URL:", process.env.DATABASE_URL);

seed()
  .then(() => {
    console.log("Seeding complete.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seeding failed:", err);
    process.exit(1);
  });
