import dns from 'node:dns';
dns.setServers(['1.1.1.1', '8.8.8.8']);

import express from 'express';
import 'dotenv/config';
import { MongoClient, ObjectId } from 'mongodb';
import Stripe from 'stripe';
import jwt from 'jsonwebtoken';
import { createAuthMiddleware, JWT_SECRET } from './middleware/authMiddleware.js';
import { startBookingStatusCron } from './jobs/bookingStatusCron.js';

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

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
let paymentsCollection;

const {
  verifyToken,
  verifyRenter,
  verifyOwner,
  verifyAdmin,
  verifyOwnerOrAdmin,
} = createAuthMiddleware(() => usersCollection);

export async function connectToMongoDB() {
  await client.connect();
  const db = client.db('EquipRentalDatabase');
  equipmentCollection = db.collection('equipment');
  bookingsCollection = db.collection('bookings');
  favoritesCollection = db.collection('favorites');
  usersCollection = db.collection('user');
  paymentsCollection = db.collection('payments');
  console.log('You successfully connected to MongoDB!');
  return client;
}

app.get('/', (req, res) => {
  res.send('EquipRent API is running!');
});

// Issue JWT token for authenticated user session
app.post('/api/auth/jwt', async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email || typeof email !== 'string') {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const cleanEmail = email.trim();
    const dbUser = await usersCollection.findOne({ email: cleanEmail });
    if (!dbUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const role = dbUser.role || 'Customer';
    const token = jwt.sign(
      {
        userId: dbUser._id?.toString() || dbUser.id,
        email: cleanEmail,
        role,
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ success: true, token, role });
  } catch (err) {
    console.error('Error issuing JWT:', err);
    res.status(500).json({ success: false, message: 'Failed to issue token' });
  }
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

// Customer Dashboard: Create Pending Booking on Confirm & Proceed
app.post('/api/bookings', verifyToken, verifyRenter, async (req, res) => {
  try {
    const {
      equipmentId,
      equipmentName,
      rentalStartDate,
      rentalEndDate,
      requiredQuantity = 1,
      contactNumber,
      deliveryAddress,
      additionalNotes = '',
      totalAmount,
      currency = 'BDT',
      customerName,
      customerEmail,
      ownerName,
      ownerEmail,
    } = req.body || {};

    if (!equipmentId || !ObjectId.isValid(equipmentId) || !customerEmail || !totalAmount) {
      return res.status(400).json({
        success: false,
        message: 'Missing required booking information.',
      });
    }

    const item = await equipmentCollection.findOne({ _id: new ObjectId(equipmentId) });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Equipment not found.' });
    }

    const qty = Math.max(1, Number(requiredQuantity) || 1);
    if (item.availableQuantity < qty) {
      return res.status(400).json({
        success: false,
        message: `Only ${item.availableQuantity} unit(s) available.`,
      });
    }

    const now = new Date();
    const bookingDoc = {
      equipmentId: String(equipmentId),
      equipmentName: String(equipmentName || item.name),
      rentalStartDate: String(rentalStartDate),
      rentalEndDate: String(rentalEndDate),
      requiredQuantity: qty,
      contactNumber: String(contactNumber || ''),
      deliveryAddress: String(deliveryAddress || ''),
      additionalNotes: String(additionalNotes || ''),
      totalAmount: Number(totalAmount),
      currency: String(currency || item.currency || 'BDT'),
      customerName: String(customerName || ''),
      customerEmail: String(customerEmail).trim(),
      ownerName: String(ownerName || item.owner?.name || ''),
      ownerEmail: String(ownerEmail || item.owner?.email || ''),
      paymentStatus: 'Pending',
      bookingStatus: 'Pending',
      bookingDate: now,
      createdAt: now,
      updatedAt: now,
    };

    const result = await bookingsCollection.insertOne(bookingDoc);
    res.status(201).json({
      success: true,
      data: { ...bookingDoc, _id: result.insertedId },
      message: 'Booking created with Pending status.',
    });
  } catch (err) {
    console.error('Error creating booking:', err);
    res.status(500).json({ success: false, message: 'Failed to create booking' });
  }
});

// Customer Dashboard: My Rentals (paginated)
app.get('/api/bookings/customer', verifyToken, verifyRenter, async (req, res) => {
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

    const totalSpent = allForStats
      .filter((b) => b.paymentStatus === 'Paid')
      .reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);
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

// Customer Dashboard: Cancel unpaid Pending booking
app.delete('/api/bookings/:id', verifyToken, verifyRenter, async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid booking ID' });
    }

    const existing = await bookingsCollection.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    if (existing.paymentStatus === 'Paid') {
      return res.status(400).json({
        success: false,
        message: 'Paid bookings cannot be cancelled here.',
      });
    }

    await bookingsCollection.deleteOne({ _id: new ObjectId(id) });
    res.json({ success: true, message: 'Pending booking cancelled.' });
  } catch (err) {
    console.error('Error cancelling booking:', err);
    res.status(500).json({ success: false, message: 'Failed to cancel booking' });
  }
});

// Customer Dashboard: Favorites
app.post('/api/favorites', verifyToken, async (req, res) => {
  try {
    const {
      userEmail,
      equipmentId,
      equipmentName,
      category,
      location,
      rentalPrice,
      currency,
      rentalType,
    } = req.body || {};

    if (!userEmail || !equipmentId) {
      return res.status(400).json({
        success: false,
        message: 'userEmail and equipmentId are required',
      });
    }

    const existing = await favoritesCollection.findOne({
      userEmail: String(userEmail).trim(),
      equipmentId: String(equipmentId).trim(),
    });

    if (existing) {
      return res.json({
        success: true,
        data: existing,
        alreadyExists: true,
        message: 'Already in favorites',
      });
    }

    const doc = {
      userEmail: String(userEmail).trim(),
      equipmentId: String(equipmentId).trim(),
      equipmentName: String(equipmentName || ''),
      category: String(category || ''),
      location: String(location || ''),
      rentalPrice: Number(rentalPrice) || 0,
      currency: String(currency || 'BDT'),
      rentalType: String(rentalType || 'Daily'),
      createdAt: new Date(),
    };

    const result = await favoritesCollection.insertOne(doc);
    res.status(201).json({
      success: true,
      data: { ...doc, _id: result.insertedId },
      message: 'Added to favorites',
    });
  } catch (err) {
    console.error('Error adding favorite:', err);
    res.status(500).json({ success: false, message: 'Failed to add favorite' });
  }
});

app.get('/api/favorites', verifyToken, async (req, res) => {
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

app.delete('/api/favorites/:id', verifyToken, async (req, res) => {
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
app.post('/api/equipment', verifyToken, verifyOwner, async (req, res) => {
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
app.get('/api/equipment/owner', verifyToken, verifyOwner, async (req, res) => {
  try {
    const { email = '' } = req.query;
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Owner email is required' });
    }

    const cleanEmail = email.trim();
    const [items, ownerBookings, ownerPayments] = await Promise.all([
      equipmentCollection
        .find({ 'owner.email': cleanEmail })
        .sort({ createdAt: -1 })
        .toArray(),
      bookingsCollection
        .find({ $or: [{ ownerEmail: cleanEmail }, { 'owner.email': cleanEmail }] })
        .sort({ createdAt: -1 })
        .toArray(),
      paymentsCollection
        .find({ ownerEmail: cleanEmail, paymentStatus: 'Paid' })
        .toArray(),
    ]);

    const completedBookings = ownerBookings.filter(
      (b) => b.bookingStatus === 'Completed' || b.paymentStatus === 'Paid'
    );
    const earningsSource =
      ownerPayments.length > 0 ? ownerPayments : completedBookings;

    const totalEarnings = earningsSource.reduce(
      (sum, record) => sum + (Number(record.amount ?? record.totalAmount) || 0),
      0
    );

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const monthlyEarnings = earningsSource
      .filter((record) => {
        const d = new Date(
          record.paidAt || record.createdAt || record.bookingDate || 0
        );
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      })
      .reduce(
        (sum, record) =>
          sum + (Number(record.amount ?? record.totalAmount) || 0),
        0
      );

    // Last 6 months earnings breakdown for chart
    const monthlyBreakdown = Array.from({ length: 6 }).map((_, idx) => {
      const target = new Date(currentYear, currentMonth - (5 - idx), 1);
      const label = target.toLocaleString('en-US', { month: 'short' });
      const amount = earningsSource
        .filter((record) => {
          const d = new Date(
            record.paidAt || record.createdAt || record.bookingDate || 0
          );
          return (
            d.getMonth() === target.getMonth() &&
            d.getFullYear() === target.getFullYear()
          );
        })
        .reduce(
          (sum, record) =>
            sum + (Number(record.amount ?? record.totalAmount) || 0),
          0
        );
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

// Single Equipment Details
app.get('/api/equipment/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid equipment ID' });
    }

    const item = await equipmentCollection.findOne({ _id: new ObjectId(id) });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    res.json({ success: true, data: item });
  } catch (err) {
    console.error('Error fetching equipment details:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch equipment details' });
  }
});

// Check equipment availability & calculate total rental amount
app.post('/api/equipment/:id/check-availability', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { rentalStartDate, rentalEndDate, requiredQuantity = 1 } = req.body || {};
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid equipment ID' });
    }

    const item = await equipmentCollection.findOne({ _id: new ObjectId(id) });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    const qty = Math.max(1, Number(requiredQuantity) || 1);
    if (item.availableQuantity < qty) {
      return res.status(400).json({
        success: false,
        available: false,
        message: `Only ${item.availableQuantity} unit(s) available right now.`,
      });
    }

    const start = new Date(rentalStartDate);
    const end = new Date(rentalEndDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      return res.status(400).json({
        success: false,
        available: false,
        message: 'Invalid rental start or end date.',
      });
    }

    const diffDays = Math.max(
      1,
      Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
    );

    let units = diffDays;
    if (item.rentalType === 'Weekly') {
      units = Math.ceil(diffDays / 7);
    } else if (item.rentalType === 'Monthly') {
      units = Math.ceil(diffDays / 30);
    }

    const totalAmount = units * Number(item.rentalPrice) * qty;

    res.json({
      success: true,
      available: true,
      days: diffDays,
      billingUnits: units,
      totalAmount,
      currency: item.currency || 'BDT',
    });
  } catch (err) {
    console.error('Error checking availability:', err);
    res.status(500).json({ success: false, message: 'Failed to check availability' });
  }
});

// Owner Dashboard: Update Equipment
app.patch('/api/equipment/:id', verifyToken, verifyOwnerOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid equipment ID' });
    }

    const existing = await equipmentCollection.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }
    if (
      (req.user?.role || '').toLowerCase() === 'owner' &&
      existing.owner?.email !== req.user?.email
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only update your own equipment',
      });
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
app.delete('/api/equipment/:id', verifyToken, verifyOwnerOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid equipment ID' });
    }

    const existing = await equipmentCollection.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }
    if (
      (req.user?.role || '').toLowerCase() === 'owner' &&
      existing.owner?.email !== req.user?.email
    ) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only delete your own equipment',
      });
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

// Owner Dashboard: My Equipment Rentals (paginated)
app.get('/api/bookings/owner', verifyToken, verifyOwner, async (req, res) => {
  try {
    const { email = '', page = '1', limit = '5' } = req.query;
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Owner email is required' });
    }

    const cleanEmail = email.trim();
    const query = { $or: [{ ownerEmail: cleanEmail }, { 'owner.email': cleanEmail }] };
    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(String(limit), 10) || 5));
    const skip = (pageNum - 1) * limitNum;

    const [bookings, total] = await Promise.all([
      bookingsCollection
        .find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .toArray(),
      bookingsCollection.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: bookings,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (err) {
    console.error('Error fetching owner bookings:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch owner rentals' });
  }
});

// Admin Dashboard: Platform Analytics
app.get('/api/admin/analytics', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [
      totalUsers,
      totalEquipment,
      pendingApprovals,
      allBookings,
      allPayments,
    ] = await Promise.all([
      usersCollection.countDocuments({}),
      equipmentCollection.countDocuments({}),
      equipmentCollection.countDocuments({ status: 'Pending' }),
      bookingsCollection.find({}).toArray(),
      paymentsCollection.find({}).toArray(),
    ]);

    const totalBookings = allBookings.length;
    const completedRentals = allBookings.filter(
      (b) => b.bookingStatus === 'Completed'
    ).length;

    const totalRevenue =
      allPayments.length > 0
        ? allPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0)
        : allBookings
            .filter((b) => b.paymentStatus === 'Paid')
            .reduce((sum, b) => sum + (Number(b.totalAmount) || 0), 0);

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyBookings = Array.from({ length: 6 }).map((_, idx) => {
      const target = new Date(currentYear, currentMonth - (5 - idx), 1);
      const label = target.toLocaleString('en-US', { month: 'short' });
      const count = allBookings.filter((b) => {
        const d = new Date(b.createdAt || b.bookingDate || 0);
        return (
          d.getMonth() === target.getMonth() &&
          d.getFullYear() === target.getFullYear()
        );
      }).length;
      return { label, count };
    });

    res.json({
      success: true,
      data: {
        totalUsers,
        totalEquipment,
        totalBookings,
        pendingApprovals,
        completedRentals,
        totalRevenue,
        monthlyBookings,
      },
    });
  } catch (err) {
    console.error('Error fetching admin analytics:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch admin analytics' });
  }
});

// Admin Dashboard: All Users & Role Management
app.get('/api/admin/users', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const users = await usersCollection.find({}).sort({ createdAt: -1 }).toArray();
    res.json({ success: true, data: users });
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
});

app.patch('/api/admin/users/:id/role', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body || {};
    if (!['Customer', 'Owner', 'Admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const filter = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { id };
    const result = await usersCollection.findOneAndUpdate(
      filter,
      { $set: { role, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, data: result, message: 'User role updated' });
  } catch (err) {
    console.error('Error updating user role:', err);
    res.status(500).json({ success: false, message: 'Failed to update user role' });
  }
});

app.delete('/api/admin/users/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const filter = ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { id };
    const result = await usersCollection.deleteOne(filter);

    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
});

// Admin Dashboard: All Equipment & Moderation
app.get('/api/admin/equipment', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const items = await equipmentCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    res.json({ success: true, data: items });
  } catch (err) {
    console.error('Error fetching admin equipment:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch equipment' });
  }
});

app.patch('/api/admin/equipment/:id/status', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid equipment ID' });
    }
    if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const result = await equipmentCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          status,
          'moderation.reviewedAt': new Date(),
          updatedAt: new Date(),
        },
      },
      { returnDocument: 'after' }
    );

    if (!result) {
      return res.status(404).json({ success: false, message: 'Equipment not found' });
    }

    res.json({ success: true, data: result, message: `Equipment ${status}` });
  } catch (err) {
    console.error('Error moderating equipment:', err);
    res.status(500).json({ success: false, message: 'Failed to update status' });
  }
});

// Admin Dashboard: All Rentals (paginated)
app.get('/api/admin/bookings', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { page = '1', limit = '5' } = req.query;
    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(String(limit), 10) || 5));
    const skip = (pageNum - 1) * limitNum;

    const [bookings, total] = await Promise.all([
      bookingsCollection
        .find({})
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .toArray(),
      bookingsCollection.countDocuments({}),
    ]);

    res.json({
      success: true,
      data: bookings,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (err) {
    console.error('Error fetching all rentals:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch all rentals' });
  }
});

// Stripe Payment: Create Checkout Session & Pending Booking
app.post('/api/payments/create-checkout-session', verifyToken, verifyRenter, async (req, res) => {
  try {
    if (!stripe) {
      return res.status(500).json({
        success: false,
        message: 'Stripe is not configured on the server (missing STRIPE_SECRET_KEY).',
      });
    }

    const {
      bookingId: existingBookingId,
      equipmentId,
      equipmentName,
      rentalStartDate,
      rentalEndDate,
      requiredQuantity = 1,
      contactNumber,
      deliveryAddress,
      additionalNotes = '',
      totalAmount,
      currency = 'BDT',
      customerName,
      customerEmail,
      ownerName,
      ownerEmail,
    } = req.body || {};

    let bookingId = '';
    let bookingDoc = null;

    if (existingBookingId && ObjectId.isValid(existingBookingId)) {
      const existing = await bookingsCollection.findOne({
        _id: new ObjectId(existingBookingId),
      });
      if (!existing) {
        return res.status(404).json({ success: false, message: 'Booking not found.' });
      }
      if (existing.paymentStatus === 'Paid') {
        return res.status(400).json({ success: false, message: 'Booking is already paid.' });
      }
      bookingId = existing._id.toString();
      bookingDoc = existing;
    } else {
      if (!equipmentId || !ObjectId.isValid(equipmentId) || !customerEmail || !totalAmount) {
        return res.status(400).json({
          success: false,
          message: 'Missing required booking or payment information.',
        });
      }

      const item = await equipmentCollection.findOne({ _id: new ObjectId(equipmentId) });
      if (!item) {
        return res.status(404).json({ success: false, message: 'Equipment not found.' });
      }

      const qty = Math.max(1, Number(requiredQuantity) || 1);
      if (item.availableQuantity < qty) {
        return res.status(400).json({
          success: false,
          message: `Only ${item.availableQuantity} unit(s) available.`,
        });
      }

      const now = new Date();
      bookingDoc = {
        equipmentId: String(equipmentId),
        equipmentName: String(equipmentName || item.name),
        rentalStartDate: String(rentalStartDate),
        rentalEndDate: String(rentalEndDate),
        requiredQuantity: qty,
        contactNumber: String(contactNumber || ''),
        deliveryAddress: String(deliveryAddress || ''),
        additionalNotes: String(additionalNotes || ''),
        totalAmount: Number(totalAmount),
        currency: String(currency || item.currency || 'BDT'),
        customerName: String(customerName || ''),
        customerEmail: String(customerEmail).trim(),
        ownerName: String(ownerName || item.owner?.name || ''),
        ownerEmail: String(ownerEmail || item.owner?.email || ''),
        paymentStatus: 'Pending',
        bookingStatus: 'Pending',
        bookingDate: now,
        createdAt: now,
        updatedAt: now,
      };

      const bookingResult = await bookingsCollection.insertOne(bookingDoc);
      bookingId = bookingResult.insertedId.toString();
    }

    const clientUrl =
      req.headers.origin || process.env.CLIENT_URL || 'http://localhost:3000';
    const stripeCurrency = String(bookingDoc.currency || 'bdt').toLowerCase();
    const qty = Number(bookingDoc.requiredQuantity) || 1;

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: bookingDoc.customerEmail,
      line_items: [
        {
          price_data: {
            currency: stripeCurrency,
            product_data: {
              name: bookingDoc.equipmentName,
              description: `Rental: ${bookingDoc.rentalStartDate} to ${bookingDoc.rentalEndDate} (Qty: ${qty})`,
            },
            unit_amount: Math.round(bookingDoc.totalAmount * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        bookingId,
        equipmentId: String(bookingDoc.equipmentId),
        customerEmail: bookingDoc.customerEmail,
      },
      success_url: `${clientUrl}/payment/success?session_id={CHECKOUT_SESSION_ID}&bookingId=${bookingId}`,
      cancel_url: `${clientUrl}/dashboard/customer?tab=rentals&cancelled=true`,
    });

    res.json({
      success: true,
      url: session.url,
      sessionId: session.id,
      bookingId,
    });
  } catch (err) {
    console.error('Error creating Stripe checkout session:', err);
    res.status(500).json({
      success: false,
      message: err?.message || 'Failed to create Stripe checkout session',
    });
  }
});

// Stripe Payment: Verify Session, Update Booking & Record Payment
app.post('/api/payments/verify-session', verifyToken, async (req, res) => {
  try {
    if (!stripe) {
      return res.status(500).json({
        success: false,
        message: 'Stripe is not configured on the server.',
      });
    }

    const { sessionId, bookingId } = req.body || {};
    if (!sessionId || !bookingId || !ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid sessionId and bookingId are required.',
      });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (!session || session.payment_status !== 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Payment has not been completed.',
      });
    }

    const transactionId =
      typeof session.payment_intent === 'string'
        ? session.payment_intent
        : session.id;

    const existingPayment = await paymentsCollection.findOne({ transactionId });
    const booking = await bookingsCollection.findOne({ _id: new ObjectId(bookingId) });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (existingPayment) {
      return res.json({
        success: true,
        alreadyVerified: true,
        booking,
        payment: existingPayment,
      });
    }

    const now = new Date();
    const updatedBooking = await bookingsCollection.findOneAndUpdate(
      { _id: new ObjectId(bookingId) },
      {
        $set: {
          paymentStatus: 'Paid',
          bookingStatus: 'Confirmed',
          transactionId,
          updatedAt: now,
        },
      },
      { returnDocument: 'after' }
    );

    // Decrement equipment available quantity
    if (ObjectId.isValid(booking.equipmentId)) {
      await equipmentCollection.updateOne(
        { _id: new ObjectId(booking.equipmentId) },
        {
          $inc: { availableQuantity: -(Number(booking.requiredQuantity) || 1) },
          $set: { updatedAt: now },
        }
      );
    }

    const paymentDoc = {
      bookingId: String(bookingId),
      equipmentId: booking.equipmentId,
      equipmentName: booking.equipmentName,
      customerEmail: booking.customerEmail,
      customerName: booking.customerName,
      ownerEmail: booking.ownerEmail,
      amount: Number(booking.totalAmount),
      currency: booking.currency || 'BDT',
      transactionId,
      stripeSessionId: session.id,
      paymentMethod: 'Stripe',
      paymentStatus: 'Paid',
      paidAt: now,
      createdAt: now,
    };

    const payRes = await paymentsCollection.insertOne(paymentDoc);

    res.json({
      success: true,
      booking: updatedBooking,
      payment: { ...paymentDoc, _id: payRes.insertedId },
    });
  } catch (err) {
    console.error('Error verifying Stripe session:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to verify payment session',
    });
  }
});

try {
  await connectToMongoDB();
  startBookingStatusCron({ bookingsCollection, equipmentCollection });
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
} catch (err) {
  console.error('Failed to start server:', err);
  process.exit(1);
}

export default app;
