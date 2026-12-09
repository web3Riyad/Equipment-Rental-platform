import dns from 'node:dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);

import express from 'express';
import 'dotenv/config';
import { MongoClient, ObjectId } from 'mongodb';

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
let bookingsCollection;
let favoritesCollection;
let usersCollection;

export async function connectToMongoDB() {
  await client.connect();
  const db = client.db('EquipRentalDatabase');
  equipmentCollection = db.collection('equipment');
  bookingsCollection = db.collection('bookings');
  favoritesCollection = db.collection('favorites');
  usersCollection = db.collection('user');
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

// All Approved Equipment: Server-side search, filter, sort & pagination
app.get('/api/equipment', async (req, res) => {
  try {
    const {
      search = '',
      category = '',
      rentalType = '',
      minPrice = '',
      maxPrice = '',
      availability = '',
      sort = 'recent',
      page = '1',
      limit = '9',
    } = req.query;

    const query = { status: 'Approved' };

    if (typeof search === 'string' && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [
        { name: regex },
        { location: regex },
        { category: regex },
      ];
    }

    if (typeof category === 'string' && category && category !== 'All') {
      query.category = category;
    }

    if (typeof rentalType === 'string' && rentalType && rentalType !== 'All') {
      query.rentalType = rentalType;
    }

    const min = Number(minPrice);
    const max = Number(maxPrice);
    if ((minPrice !== '' && !Number.isNaN(min)) || (maxPrice !== '' && !Number.isNaN(max))) {
      query.rentalPrice = {};
      if (minPrice !== '' && !Number.isNaN(min)) {
        query.rentalPrice.$gte = min;
      }
      if (maxPrice !== '' && !Number.isNaN(max)) {
        query.rentalPrice.$lte = max;
      }
    }

    if (availability === 'available') {
      query.availableQuantity = { $gt: 0 };
    } else if (availability === 'unavailable') {
      query.availableQuantity = { $lte: 0 };
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') {
      sortOption = { rentalPrice: 1 };
    } else if (sort === 'price_desc') {
      sortOption = { rentalPrice: -1 };
    }

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(String(limit), 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      equipmentCollection
        .find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .toArray(),
      equipmentCollection.countDocuments(query),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limitNum));

    res.json({
      success: true,
      data: items,
      total,
      page: pageNum,
      totalPages,
    });
  } catch (err) {
    console.error('Error fetching all equipment:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch equipment' });
  }
});

// Customer Dashboard: My Rentals (paginated)
app.get('/api/bookings/customer', async (req, res) => {
  try {
    const { email = '', page = '1', limit = '5' } = req.query;
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Customer email is required' });
    }

    const query = {
      $or: [{ customerEmail: email.trim() }, { 'customer.email': email.trim() }],
    };

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(String(limit), 10) || 5));
    const skip = (pageNum - 1) * limitNum;

    const [bookings, total, allForStats] = await Promise.all([
      bookingsCollection
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .toArray(),
      bookingsCollection.countDocuments(query),
      bookingsCollection.find(query).toArray(),
    ]);

    const totalSpent = allForStats.reduce(
      (sum, b) => sum + (Number(b.totalAmount) || 0),
      0
    );
    const activeCount = allForStats.filter(
      (b) => b.bookingStatus === 'Confirmed' || b.bookingStatus === 'Active'
    ).length;
    const completedCount = allForStats.filter(
      (b) => b.bookingStatus === 'Completed'
    ).length;

    res.json({
      success: true,
      data: bookings,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
      stats: { totalRentals: total, activeCount, completedCount, totalSpent },
    });
  } catch (err) {
    console.error('Error fetching customer bookings:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch customer rentals' });
  }
});

// Customer Dashboard: Favorites
app.get('/api/favorites', async (req, res) => {
  try {
    const { email = '' } = req.query;
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'User email is required' });
    }

    const favorites = await favoritesCollection
      .find({ userEmail: email.trim() })
      .sort({ createdAt: -1 })
      .toArray();

    res.json({ success: true, data: favorites });
  } catch (err) {
    console.error('Error fetching favorites:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch favorites' });
  }
});

app.delete('/api/favorites/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid favorite ID' });
    }

    const result = await favoritesCollection.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Favorite item not found' });
    }

    res.json({ success: true, message: 'Removed from favorites' });
  } catch (err) {
    console.error('Error removing favorite:', err);
    res.status(500).json({ success: false, message: 'Failed to remove favorite' });
  }
});

// User Profile: Get & Update
app.get('/api/users/profile', async (req, res) => {
  try {
    const { email = '' } = req.query;
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const user = await usersCollection.findOne({ email: email.trim() });
    res.json({ success: true, data: user || null });
  } catch (err) {
    console.error('Error fetching profile:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
});

app.patch('/api/users/profile', async (req, res) => {
  try {
    const { email, name, image, phone, address, role } = req.body || {};
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const updateFields = {
      updatedAt: new Date(),
    };
    if (typeof name === 'string') updateFields.name = name.trim();
    if (typeof image === 'string') updateFields.image = image.trim();
    if (typeof phone === 'string') updateFields.phone = phone.trim();
    if (typeof address === 'string') updateFields.address = address.trim();
    if (role === 'Customer' || role === 'Owner') {
      updateFields.role = role;
    }

    await usersCollection.updateOne(
      { email: email.trim() },
      { $set: updateFields },
      { upsert: true }
    );

    const updatedUser = await usersCollection.findOne({ email: email.trim() });
    res.json({ success: true, data: updatedUser, message: 'Profile updated successfully' });
  } catch (err) {
    console.error('Error updating profile:', err);
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
});

// Owner Dashboard: Add Equipment (default status: Pending)
app.post('/api/equipment', async (req, res) => {
  try {
    const body = req.body || {};
    const {
      name,
      description,
      category,
      location,
      rentalPrice,
      currency = 'BDT',
      rentalType,
      availableQuantity,
      condition,
      brand,
      model,
      image,
      termsAndConditions,
      owner,
    } = body;

    if (!name || !category || !location || !rentalPrice || !owner?.email) {
      return res.status(400).json({
        success: false,
        message: 'Missing required equipment fields or owner information',
      });
    }

    const now = new Date();
    const doc = {
      name: String(name).trim(),
      description: String(description || '').trim(),
      category: String(category).trim(),
      location: String(location).trim(),
      rentalPrice: Number(rentalPrice),
      currency: String(currency || 'BDT'),
      rentalType: String(rentalType || 'Daily'),
      availableQuantity: Math.max(0, Number(availableQuantity) || 1),
      condition: String(condition || 'Good').trim(),
      brand: String(brand || '').trim(),
      model: String(model || '').trim(),
      image: String(image || '').trim(),
      termsAndConditions: String(termsAndConditions || '').trim(),
      status: 'Pending',
      owner: {
        name: String(owner.name || '').trim(),
        email: String(owner.email).trim(),
        image: String(owner.image || '').trim(),
      },
      createdAt: now,
      updatedAt: now,
    };

    const result = await equipmentCollection.insertOne(doc);
    res.status(201).json({
      success: true,
      data: { ...doc, _id: result.insertedId },
      message: 'Equipment submitted for approval',
    });
  } catch (err) {
    console.error('Error adding equipment:', err);
    res.status(500).json({ success: false, message: 'Failed to add equipment' });
  }
});

// Owner Dashboard: My Equipment + Owner Analytics
app.get('/api/equipment/owner', async (req, res) => {
  try {
    const { email = '' } = req.query;
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Owner email is required' });
    }

    const cleanEmail = email.trim();
    const [items, ownerBookings] = await Promise.all([
      equipmentCollection
        .find({ 'owner.email': cleanEmail })
        .sort({ createdAt: -1 })
        .toArray(),
      bookingsCollection
        .find({ $or: [{ ownerEmail: cleanEmail }, { 'owner.email': cleanEmail }] })
        .sort({ createdAt: -1 })
        .toArray(),
    ]);

    const completedBookings = ownerBookings.filter(
      (b) => b.bookingStatus === 'Completed' || b.paymentStatus === 'Paid'
    );
    const totalEarnings = completedBookings.reduce(
      (sum, b) => sum + (Number(b.totalAmount) || 0),
      0
    );

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const monthlyEarnings = completedBookings
      .filter((b) => {
        const d = new Date(b.createdAt || b.bookingDate || 0);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);

    // Last 6 months earnings breakdown for chart
    const monthlyBreakdown = Array.from({ length: 6 }).map((_, idx) => {
      const target = new Date(currentYear, currentMonth - (5 - idx), 1);
      const label = target.toLocaleString('en-US', { month: 'short' });
      const amount = completedBookings
        .filter((b) => {
          const d = new Date(b.createdAt || b.bookingDate || 0);
          return (
            d.getMonth() === target.getMonth() &&
            d.getFullYear() === target.getFullYear()
          );
        })
        .reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);
      return { label, amount };
    });

    res.json({
      success: true,
      data: items,
      analytics: {
        totalListed: items.length,
        approvedCount: items.filter((i) => i.status === 'Approved').length,
        pendingCount: items.filter((i) => i.status === 'Pending').length,
        completedRentals: completedBookings.length,
        totalEarnings,
        monthlyEarnings,
        monthlyBreakdown,
      },
    });
  } catch (err) {
    console.error('Error fetching owner equipment:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch owner equipment' });
  }
});

// Owner Dashboard: Update Equipment
app.patch('/api/equipment/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid equipment ID' });
    }

    const allowed = [
      'name',
      'description',
      'category',
      'location',
      'rentalPrice',
      'rentalType',
      'availableQuantity',
      'condition',
      'brand',
      'model',
      'image',
      'termsAndConditions',
    ];
    const updates = { updatedAt: new Date() };
    for (const key of allowed) {
      if (req.body?.[key] !== undefined) {
        updates[key] =
          key === 'rentalPrice' || key === 'availableQuantity'
            ? Number(req.body[key])
            : String(req.body[key]).trim();
      }
    }

    const result = await equipmentCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updates },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    res.json({ success: true, data: result, message: 'Equipment updated successfully' });
  } catch (err) {
    console.error('Error updating equipment:', err);
    res.status(500).json({ success: false, message: 'Failed to update equipment' });
  }
});

// Owner Dashboard: Delete Equipment
app.delete('/api/equipment/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid equipment ID' });
    }

    const result = await equipmentCollection.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    res.json({ success: true, message: 'Equipment deleted successfully' });
  } catch (err) {
    console.error('Error deleting equipment:', err);
    res.status(500).json({ success: false, message: 'Failed to delete equipment' });
  }
});

// Owner Dashboard: My Equipment Rentals
app.get('/api/bookings/owner', async (req, res) => {
  try {
    const { email = '' } = req.query;
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Owner email is required' });
    }

    const cleanEmail = email.trim();
    const bookings = await bookingsCollection
      .find({ $or: [{ ownerEmail: cleanEmail }, { 'owner.email': cleanEmail }] })
      .sort({ createdAt: -1 })
      .toArray();

    res.json({ success: true, data: bookings });
  } catch (err) {
    console.error('Error fetching owner bookings:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch owner rentals' });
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
