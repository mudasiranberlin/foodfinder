import User from '../models/User.js';
import Food from '../models/Food.js';
import Review from '../models/Review.js';
import Promotion from '../models/Promotion.js';
import { isCloudinaryConfigured, uploadFiles } from '../services/cloudinary.js';

export async function dashboard(_req, res) {
  try {
    const [
      totalFoods,
      pendingFoods,
      approvedFoods,
      rejectedFoods,
      totalUsers,
      totalReviews,
      pendingReviews,
      activePromos,
    ] = await Promise.all([
      Food.countDocuments(),
      Food.countDocuments({ status: 'pending' }),
      Food.countDocuments({ status: 'approved' }),
      Food.countDocuments({ status: 'rejected' }),
      User.countDocuments({ role: 'user' }),
      Review.countDocuments(),
      Review.countDocuments({ status: 'pending' }),
      Promotion.countDocuments({ status: 'active' }),
    ]);
    res.json({
      stats: {
        totalFoods,
        pendingFoods,
        approvedFoods,
        rejectedFoods,
        totalUsers,
        totalReviews,
        pendingReviews,
        activePromos,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to load dashboard' });
  }
}

export async function listUsers(req, res) {
  try {
    const users = await User.find({ role: { $ne: 'admin' } })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: 'Unable to load users' });
  }
}

export async function updateUser(req, res) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Cannot modify admin accounts here' });
    }
    if (req.body.isActive !== undefined) {
      user.isActive = req.body.isActive === true || req.body.isActive === 'true';
    }
    await user.save();
    res.json({ message: 'User updated', user });
  } catch (err) {
    res.status(500).json({ message: 'Update failed' });
  }
}

export async function deleteUser(req, res) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Cannot delete admin accounts' });
    }
    await user.deleteOne();
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed' });
  }
}

// Promotions
export async function listPromotions(req, res) {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const promotions = await Promotion.find(filter).sort({ order: 1, createdAt: -1 });
    res.json({ promotions });
  } catch (err) {
    res.status(500).json({ message: 'Unable to load promotions' });
  }
}

export async function publicPromotions(_req, res) {
  try {
    const promotions = await Promotion.find({ status: 'active' }).sort({ order: 1 });
    res.json({ promotions });
  } catch (err) {
    res.status(500).json({ message: 'Unable to load promotions' });
  }
}

export async function createPromotion(req, res) {
  try {
    const uploaded = req.file && isCloudinaryConfigured()
      ? await uploadFiles([req.file], 'food-finder-cambodia/promotions')
      : [];
    const image = uploaded[0]?.secure_url || (req.file ? `/uploads/${req.file.filename}` : req.body.image || '');
    const promo = await Promotion.create({
      title: req.body.title,
      description: req.body.description || '',
      image,
      link: req.body.link || '/',
      order: Number(req.body.order) || 0,
      status: req.body.status || 'active',
    });
    res.status(201).json({ message: 'Promotion created', promotion: promo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Create failed' });
  }
}

export async function updatePromotion(req, res) {
  try {
    const promo = await Promotion.findById(req.params.id);
    if (!promo) return res.status(404).json({ message: 'Not found' });
    if (req.body.title !== undefined) promo.title = req.body.title;
    if (req.body.description !== undefined) promo.description = req.body.description;
    if (req.body.link !== undefined) promo.link = req.body.link;
    if (req.body.order !== undefined) promo.order = Number(req.body.order);
    if (req.body.status !== undefined) promo.status = req.body.status;
    if (req.file) {
      const uploaded = isCloudinaryConfigured()
        ? await uploadFiles([req.file], 'food-finder-cambodia/promotions')
        : [];
      promo.image = uploaded[0]?.secure_url || `/uploads/${req.file.filename}`;
    }
    await promo.save();
    res.json({ message: 'Updated', promotion: promo });
  } catch (err) {
    res.status(500).json({ message: 'Update failed' });
  }
}

export async function deletePromotion(req, res) {
  try {
    const promo = await Promotion.findByIdAndDelete(req.params.id);
    if (!promo) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Delete failed' });
  }
}
