import dns from 'node:dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);

import express from 'express';
import 'dotenv/config';
import { MongoClient } from 'mongodb';

const app = express();
const port = process.env.PORT || 5000;

const { MONGODB_USER, MONGODB_PASS } = process.env;
if (!MONGODB_USER || !MONGODB_PASS) {
  throw new Error('Missing MONGODB_USER or MONGODB_PASS in environment');
}

const uri = `mongodb+srv://${encodeURIComponent(MONGODB_USER)}:${encodeURIComponent(MONGODB_PASS)}@cluster0.khhcdmh.mongodb.net/`;
const client = new MongoClient(uri);

export async function connectToMongoDB() {
  await client.connect();
  console.log('You successfully connected to MongoDB!');
  return client;
}

app.get('/', (req, res) => {
  res.send('Hello World!');
});

try {
  await connectToMongoDB();
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
} catch (err) {
  console.error('Failed to start server:', err);
  process.exit(1);
}