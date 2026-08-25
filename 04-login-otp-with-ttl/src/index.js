import express from "express";
import Redis from "ioredis";




// Create an Express application.
const app = express();

// Middleware that allows Express to read JSON request bodies.
// Example: { "message": "Hello Redis!" }
app.use(express.json());

// Create a Redis client.
//
// process.env.REDIS_URL:
// - Looks for a Redis connection URL in the environment variables.
//
// || "redis://localhost:6379":
// - If REDIS_URL is not defined, connect to Redis running locally
//   on the default Redis port 6379.
const redis = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379"
);

// Create a Redis key for storing the OTP for a specific phone number.
function otpKey(phone) {
  // Example:
  // phone = "9876543210"
  // returns "otp:9876543210"
  return `otp:${phone}`;
}

// POST /otp
// Generates an OTP and stores it in Redis.
app.post("/otp", async (req, res) => {
  // Get the phone number from the request body.
  // Example request: { "phone": "9876543210" }
  const { phone } = req.body;

  // Generate a random 6-digit OTP.
  //
  // Math.random() generates a number between 0 and 1.
  // Multiplying by 900000 gives a range of 0–899999.
  // Adding 100000 ensures the result is between 100000–999999.
  // Math.floor() removes the decimal part.
  // toString() converts the number into a string.
  const otp = Math.floor(
    100000 + Math.random() * 900000
  ).toString();

  // Store the OTP in Redis.
  //
  // otpKey(phone) creates a unique Redis key for this phone number.
  // 'EX' tells Redis to set an expiration time.
  // 30 means the OTP will automatically expire after 30 seconds.
  //
  // Example Redis entry:
  // otp:9876543210 → "483721"
  //
  // After 30 seconds, Redis automatically removes it.
  await redis.set(otpKey(phone), otp, "EX", 30);

  // Send a response back to the client.
  res.json({
    success: true,
    message: "OTP generated successfully"
  });
});

// POST /otp/verify
// Verifies the OTP provided by the user.
app.post("/otp/verify", async (req, res) => {
  // Get the phone number and OTP from the request body.
  // Example: { "phone": "9876543210", "otp": "123456" }
  const { phone, otp } = req.body;

  // Get the OTP that was previously stored in Redis.
  const savedOtp = await redis.get(otpKey(phone));

  // If Redis doesn't have an OTP, it either expired
  // or was never generated for this phone number.
  if (!savedOtp) {
    return res
      .status(400)
      .json({ message: "OTP expired or not found" });
  }

  // Compare the OTP entered by the user
  // with the OTP stored in Redis.
  if (savedOtp !== otp) {
    // OTPs don't match, so reject the verification.
    return res
      .status(400)
      .json({ message: "Invalid OTP" });
  }

  // OTP is correct, so delete it from Redis.
  //
  // This makes the OTP single-use.
  // Even if someone tries to use the same OTP again,
  // it will no longer exist in Redis.
  await redis.del(otpKey(phone));

  // Send a successful response.
  res.json({
    message: "OTP verified successfully"
  });
});


// GET /otp/:phone/ttl
// Returns how many seconds are left before the OTP expires.
app.get("/otp/:phone/ttl", async (req, res) => {
  // Get the remaining lifetime of the OTP from Redis.
  //
  // req.params.phone comes from the URL:
  // /otp/9876543210/ttl
  const ttl = await redis.ttl(
    otpKey(req.params.phone)
  );

  // Return the remaining time as JSON.
  // Example: { "ttl": 18 }
  res.json({ ttl });
});


// Start the Express server on port 3000.
app.listen(3000, () => {
  // Print a message in the terminal when the server starts.
  console.log("Server running on port 3000");
});