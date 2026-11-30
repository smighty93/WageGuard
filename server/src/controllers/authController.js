import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import {
  isValidLanguage,
  isValidPin,
  normalizePhone,
  signAuthToken,
  toPublicUser,
} from '../utils/auth.js';

const BCRYPT_ROUNDS = 10;
const VALID_SKILL_LEVELS = new Set(['unskilled', 'semi-skilled', 'skilled', 'highly-skilled']);

export async function register(req, res, next) {
  try {
    const {
      phone: rawPhone,
      pin,
      name,
      state,
      preferredLanguage,
      skillLevel,
      employmentCategory,
    } = req.body ?? {};

    const phone = normalizePhone(rawPhone);
    if (!phone) {
      return res.status(400).json({ message: 'Enter a valid 10-digit phone number' });
    }

    if (!isValidPin(pin)) {
      return res.status(400).json({ message: 'PIN must be exactly 4 digits' });
    }

    const trimmedName = typeof name === 'string' ? name.trim() : '';
    if (!trimmedName) {
      return res.status(400).json({ message: 'Name is required' });
    }

    if (preferredLanguage !== undefined && !isValidLanguage(preferredLanguage)) {
      return res.status(400).json({ message: 'Preferred language must be en, ta, or hi' });
    }

    const validatedSkillLevel =
      skillLevel && VALID_SKILL_LEVELS.has(skillLevel) ? skillLevel : 'unskilled';

    const existing = await User.findOne({ phone });
    if (existing) {
      return res.status(409).json({ message: 'Phone number is already registered' });
    }

    const pinHash = await bcrypt.hash(pin, BCRYPT_ROUNDS);
    const user = await User.create({
      phone,
      pinHash,
      name: trimmedName,
      state: typeof state === 'string' ? state.trim() : '',
      preferredLanguage: preferredLanguage || 'en',
      skillLevel: validatedSkillLevel,
      employmentCategory:
        typeof employmentCategory === 'string' && employmentCategory.trim()
          ? employmentCategory.trim().slice(0, 100)
          : 'Construction / Building Operations',
    });

    const token = signAuthToken(user._id);
    return res.status(201).json({
      token,
      user: toPublicUser(user),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'Phone number is already registered' });
    }
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { phone: rawPhone, pin } = req.body ?? {};

    const phone = normalizePhone(rawPhone);
    if (!phone || !isValidPin(pin)) {
      return res.status(400).json({ message: 'Enter a valid 10-digit phone number and 4-digit PIN' });
    }

    const user = await User.findOne({ phone }).select('+pinHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid phone number or PIN' });
    }

    const matches = await bcrypt.compare(pin, user.pinHash);
    if (!matches) {
      return res.status(401).json({ message: 'Invalid phone number or PIN' });
    }

    const token = signAuthToken(user._id);
    return res.json({
      token,
      user: toPublicUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

export function getMe(req, res) {
  return res.json({ user: toPublicUser(req.user) });
}

export async function updateProfile(req, res, next) {
  try {
    const { name, state, preferredLanguage, skillLevel, employmentCategory } = req.body ?? {};
    const updates = {};

    if (name !== undefined) {
      const trimmedName = typeof name === 'string' ? name.trim() : '';
      if (!trimmedName) {
        return res.status(400).json({ message: 'Name cannot be empty' });
      }
      updates.name = trimmedName;
    }

    if (state !== undefined) {
      updates.state = typeof state === 'string' ? state.trim().slice(0, 80) : '';
    }

    if (preferredLanguage !== undefined) {
      if (!isValidLanguage(preferredLanguage)) {
        return res.status(400).json({ message: 'Preferred language must be en, ta, or hi' });
      }
      updates.preferredLanguage = preferredLanguage;
    }

    if (skillLevel !== undefined) {
      if (!VALID_SKILL_LEVELS.has(skillLevel)) {
        return res.status(400).json({
          message: 'Skill level must be unskilled, semi-skilled, skilled, or highly-skilled',
        });
      }
      updates.skillLevel = skillLevel;
    }

    if (employmentCategory !== undefined) {
      updates.employmentCategory =
        typeof employmentCategory === 'string' ? employmentCategory.trim().slice(0, 100) : '';
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    return res.json({
      message: 'Profile updated successfully',
      user: toPublicUser(updatedUser),
    });
  } catch (error) {
    return next(error);
  }
}

export async function changePin(req, res, next) {
  try {
    const { oldPin, newPin } = req.body ?? {};

    if (!isValidPin(oldPin) || !isValidPin(newPin)) {
      return res.status(400).json({ message: 'Both old PIN and new PIN must be 4 digits' });
    }

    if (oldPin === newPin) {
      return res.status(400).json({ message: 'New PIN must be different from current PIN' });
    }

    const user = await User.findById(req.user._id).select('+pinHash');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const matches = await bcrypt.compare(oldPin, user.pinHash);
    if (!matches) {
      return res.status(401).json({ message: 'Current PIN is incorrect' });
    }

    user.pinHash = await bcrypt.hash(newPin, BCRYPT_ROUNDS);
    await user.save();

    return res.json({ message: 'PIN updated successfully' });
  } catch (error) {
    return next(error);
  }
}
