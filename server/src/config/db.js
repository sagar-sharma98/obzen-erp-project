const dns = require("dns").promises;
const mongoose = require("mongoose");
const env = require("./env");

const getMongoHostDetails = (connectionString) => {
  const sanitizedUri = connectionString.replace("mongodb+srv://", "https://").replace("mongodb://", "https://");
  const parsedUrl = new URL(sanitizedUri);

  return {
    protocol: connectionString.startsWith("mongodb+srv://") ? "mongodb+srv" : "mongodb",
    hostname: parsedUrl.hostname,
  };
};

const verifyMongoDns = async (connectionString) => {
  const { protocol, hostname } = getMongoHostDetails(connectionString);

  if (protocol !== "mongodb+srv") {
    return;
  }

  try {
    await dns.resolveSrv(`_mongodb._tcp.${hostname}`);
  } catch (error) {
    const dnsError = new Error(
      [
        `Could not resolve the MongoDB Atlas SRV record for "${hostname}".`,
        "This usually means one of these is true:",
        "1. The Atlas connection string hostname is incorrect or outdated.",
        "2. The Atlas cluster is paused or deleted.",
        "3. This machine cannot resolve Atlas DNS records right now.",
        "",
        "Next steps:",
        "- Open MongoDB Atlas > Database > Connect > Drivers > Node.js",
        "- Copy the exact connection string again and paste it into server/.env as MONGODB_URI",
        "- Verify Atlas Network Access includes your IP (or 0.0.0.0/0 temporarily for development)",
        "- If the URI is correct but it still fails, switch your system DNS to 8.8.8.8 or 1.1.1.1 and retry",
      ].join("\n")
    );
    dnsError.cause = error;
    throw dnsError;
  }
};

const connectDatabase = async () => {
  if (!env.mongodbUri) {
    throw new Error("MONGODB_URI is missing. Add it in the server .env file.");
  }

  await verifyMongoDns(env.mongodbUri);
  await mongoose.connect(env.mongodbUri);
  console.log("MongoDB connected");
};

module.exports = connectDatabase;
