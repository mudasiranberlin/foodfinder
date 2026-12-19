import { validationResult } from 'express-validator';
import Food from '../models/Food.js';
import { getOpenStatus, haversineKm } from '../utils/openStatus.js';
import { isCloudinaryConfigured, uploadFiles } from '../services/cloudinary.js';

function decorateFood(food, userLat, userLng) {
  const obj = food.toObject ? food.toObject() : { ...food };
  obj.openStatus = getOpenStatus(obj.businessHours);
  if (userLat != null && userLng != null) {
    obj.distance = haversineKm(+userLat, +userLng, obj.latitude, obj.longitude);
  } else {
    obj.distance = null;
  }
  return obj;
}

export async function listFoods(req, res) {
  try {
    const {
      category,
      q,
      status = 'approved',
      openNow,
      verified,
      lat,
      lng,
      minRating,
      limit = 50,
      page = 1,
      isDemo,
    } = req.query;

    const filter = {};
    // Public only sees approved; admin can pass status
    if (req.userRole === 'admin' && status && status !== 'all') {
      filter.status = status;
    } else if (req.userRole !== 'admin') {
      filter.status = 'approved';
    } else if (status === 'all') {
      // no status filter
    } else {
      filter.status = status || 'approved';
    }

    if (category && category !== 'All') filter.category = category;
    if (verified === 'true') filter.isVerified = true;
    if (isDemo === 'true') filter.isDemo = true;
    if (isDemo === 'false') filter.isDemo = false;
    if (minRating) filter.averageRating = { $gte: Number(minRating) };
    if (q) filter.$text = { $search: q };

    let foods = await Food.find(filter)
      .sort({ createdAt: -1 })
      .limit(Math.min(Number(limit) || 50, 100))
      .skip((Math.max(Number(page) || 1, 1) - 1) * (Number(limit) || 50))
      .populate('createdBy', 'name');

    let result = foods.map((f) => decorateFood(f, lat, lng));

    if (openNow === 'true') {
      result = result.filter((f) => f.openStatus?.status === 'open');
    }

    if (lat != null && lng != null) {
      result.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
    }

    const total = await Food.countDocuments(filter);
    res.json({ foods: result, total, page: Number(page) || 1 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to load food listings. Please try again.' });
  }
}

export async function getFood(req, res) {
  try {
    const food = await Food.findById(req.params.id).populate('createdBy', 'name');
    if (!food) return res.status(404).json({ message: 'Food listing not found' });
    if (food.status !== 'approved' && req.userRole !== 'admin') {
      return res.status(404).json({ message: 'Food listing not found' });
    }
    const { lat, lng } = req.query;
    res.json({ food: decorateFood(food, lat, lng) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to load restaurant details.' });
  }
}

export async function createFood(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  try {
    const uploaded = isCloudinaryConfigured()
      ? await uploadFiles(req.files || [], 'food-finder-cambodia/foods')
      : [];
    const images = isCloudinaryConfigured()
      ? uploaded.map((file) => file.secure_url)
      : (req.files || []).map((f) => `/uploads/${f.filename}`);
    const body = req.body;
    let businessHours = body.businessHours;
    if (typeof businessHours === 'string') {
      try {
        businessHours = JSON.parse(businessHours);
      } catch {
        businessHours = undefined;
      }
    }

    const isAdmin = req.userRole === 'admin';
    const food = await Food.create({
      name: body.name,
      category: body.category,
      description: body.description || '',
      images,
      address: body.address,
      city: body.city || 'Phnom Penh',
      phone: body.phone || '',
      email: body.email || '',
      telegram: body.telegram || '',
      latitude: Number(body.latitude),
      longitude: Number(body.longitude),
      businessHours,
      priceRange: body.priceRange || '',
      status: isAdmin && body.status === 'approved' ? 'approved' : 'pending',
      isDemo: false,
      isVerified: isAdmin && body.status === 'approved',
      createdBy: req.userId,
    });

    res.status(201).json({
      message:
        food.status === 'pending'
          ? 'Your food submission has been received and is waiting for approval.'
          : 'Food listing created.',
      food,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to submit food listing. Please try again.' });
  }
}

export async function updateFood(req, res) {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) return res.status(404).json({ message: 'Not found' });

    const isAdmin = req.userRole === 'admin';
    const isOwner = food.createdBy?.toString() === req.userId;
    if (!isAdmin && !isOwner) {
      return res.status(403).json({ message: 'Not allowed' });
    }

    const fields = [
      'name',
      'category',
      'description',
      'address',
      'city',
      'phone',
      'email',
      'telegram',
      'latitude',
      'longitude',
      'priceRange',
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) food[f] = req.body[f];
    }
    if (req.body.businessHours) {
      let bh = req.body.businessHours;
      if (typeof bh === 'string') bh = JSON.parse(bh);
      food.businessHours = bh;
    }
    if (req.files?.length) {
      const uploaded = isCloudinaryConfigured()
        ? await uploadFiles(req.files, 'food-finder-cambodia/foods')
        : [];
      const newImgs = isCloudinaryConfigured()
        ? uploaded.map((file) => file.secure_url)
        : req.files.map((f) => `/uploads/${f.filename}`);
      food.images = [...(food.images || []), ...newImgs].slice(0, 6);
    }
    if (isAdmin) {
      if (req.body.status) food.status = req.body.status;
      if (req.body.isVerified !== undefined) food.isVerified = req.body.isVerified === true || req.body.isVerified === 'true';
      if (req.body.isDemo !== undefined) food.isDemo = req.body.isDemo === true || req.body.isDemo === 'true';
    }
    await food.save();
    res.json({ message: 'Updated', food });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Update failed' });
  }
}

export async function deleteFood(req, res) {
  try {
    const food = await Food.findByIdAndDelete(req.params.id);
    if (!food) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Delete failed' });
  }
}

export async function approveFood(req, res) {
  try {
    const food = await Food.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', isVerified: true },
      { new: true }
    );
    if (!food) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Approved', food });
  } catch (err) {
    res.status(500).json({ message: 'Approve failed' });
  }
}

export async function rejectFood(req, res) {
  try {
    const food = await Food.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', isVerified: false },
      { new: true }
    );
    if (!food) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Rejected', food });
  } catch (err) {
    res.status(500).json({ message: 'Reject failed' });
  }
}

export async function getCategories(_req, res) {
  const cats = [
    { id: 'Khmer', name: 'Khmer', emoji: '🍛' },
    { id: 'Noodles', name: 'Noodles', emoji: '🍜' },
    { id: 'Street Food', name: 'Street Food', emoji: '🍢' },
    { id: 'Seafood', name: 'Seafood', emoji: '🦀' },
    { id: 'Café & Drinks', name: 'Café & Drinks', emoji: '☕' },
    { id: 'Desserts', name: 'Desserts', emoji: '🍧' },
    { id: 'Halal', name: 'Halal', emoji: '☪️' },
  ];
  res.json({ categories: cats });
}
