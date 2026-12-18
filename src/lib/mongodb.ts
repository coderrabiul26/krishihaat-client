import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("MONGODB_URI is missing in web environment");
}
const mongoUri: string = uri;

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

const client = new MongoClient(mongoUri);
const clientPromise = global._mongoClientPromise ?? client.connect();

if (process.env.NODE_ENV !== "production") {
  global._mongoClientPromise = clientPromise;
}

function getDbNameFromUri(connectionString: string): string {
  const match = connectionString.match(/^mongodb(?:\+srv)?:\/\/[^/]+\/([^?]*)/);
  if (match && match[1]) {
    try {
      const decoded = decodeURIComponent(match[1]);
      if (decoded) return decoded;
    } catch {
      if (match[1]) return match[1];
    }
  }
  return "krishihaat";
}

export async function getMongoDb() {
  const connected = await clientPromise;
  return connected.db(getDbNameFromUri(mongoUri));
}
