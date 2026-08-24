import express from 'express';
import Redis from 'ioredis';

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
const BANNER_KEY = "app:banner";

app.post("/banner", async (req, res) => {
  await redis.set(
    BANNER_KEY,
    req.body.message || "Welcome to Yash aur redis!"
  );

  res.json({ success: true });
});

// GET /banner
// Fetches the current banner message from Redis.
app.get("/banner", async (req, res) => {
  // Get the value stored under BANNER_KEY.
  // If the key doesn't exist, Redis returns null.
  const message = await redis.get(BANNER_KEY);

  // Send the message back to the client as JSON.
  // Example response: { "message": "Welcome to Yash aur redis!" }
  res.json({ message });
});


// DELETE /banner
// Deletes the banner from Redis.
app.delete("/banner", async (req, res) => {
  // Delete the key and its stored value from Redis.
  await redis.del(BANNER_KEY);

  // Tell the client that the operation was successful.
  res.json({ success: true });
});


// GET /banner/exists
// Checks whether the banner currently exists in Redis.
app.get("/banner/exists", async (req, res) => {
  // Redis EXISTS returns:
  // 1 → key exists
  // 0 → key does not exist
  const exists = await redis.exists(BANNER_KEY);

  // Convert Redis's 1/0 result into a JavaScript true/false.
  // Example response: { "exists": true }
  res.json({ exists: Boolean(exists) });
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});