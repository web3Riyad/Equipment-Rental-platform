import dns from 'node:dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);

import express from 'express';
import 'dotenv/config';
import { MongoClient } from 'mongodb';

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());

// CORS middleware so frontend (localhost:3000 or deployed origin) can access the API
app.use((req, res, next) => {
  const allowedOrigin = process.env.CLIENT_URL || '*';
  res.header('Access-Control-Allow-Origin', allowedOrigin);
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

const { MONGODB_USER, MONGODB_PASS } = process.env;
if (!MONGODB_USER || !MONGODB_PASS) {
  throw new Error('Missing MONGODB_USER or MONGODB_PASS in environment');
}

const uri = `mongodb+srv://${encodeURIComponent(MONGODB_USER)}:${encodeURIComponent(MONGODB_PASS)}@cluster0.khhcdmh.mongodb.net/`;
const client = new MongoClient(uri);

let equipmentCollection;

export async function connectToMongoDB() {
  await client.connect();
  const db = client.db('EquipRentalDatabase');
  equipmentCollection = db.collection('equipment');
  console.log('You successfully connected to MongoDB!');
  return client;
}

app.get('/', (req, res) => {
  res.send('EquipRent API is running!');
});

// Featured Equipment: 6 approved items using MongoDB limit
app.get('/api/equipment/featured', async (req, res) => {
  try {
    const featured = await equipmentCollection
      .find({ status: 'Approved' })
      .sort({ createdAt: -1 })
      .limit(6)
      .toArray();

    res.json({ success: true, data: featured });
  } catch (err) {
    console.error('Error fetching featured equipment:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch featured equipment' });
  }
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
