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

export async function register(req, res, next) {
  try {
    const { phone: rawPhone, pin, name, state, preferredLanguage } = req.body ?? {};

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
