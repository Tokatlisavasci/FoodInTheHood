import { User } from '../models/User';
import { hashPassword } from '../utils/crypto';
import { Restaurant } from '../models/Restaurant';
import { Food } from '../models/Food';
import { Category } from '../models/Category';

const API_BASE = 'https://funapi.dev/api/delivery/v1';

interface FunRestaurant {
  id: number;
  name: string;
  cuisine: string;
  rating: number;
  deliveryFee: number;
  open: boolean;
  menuItems: number;
}

interface FunMenuItem {
  id: number;
  name: string;
  price: number;
}

export async function seedDatabase(): Promise<void> {
  // Ensure admin user exists
  let admin = await User.findOne({ email: 'admin@shita.com' });
  if (!admin) {
    const hashed = await hashPassword('admin123');
    admin = await User.create({ name: 'Admin', email: 'admin@shita.com', password: hashed, role: 'ADMIN', isActive: true });
    console.log('Created admin user');
  }

  let vendor = await User.findOne({ email: 'demo@vendor.com' });
  if (!vendor) {
    vendor = await User.create({ name: 'Demo Vendor', email: 'demo@vendor.com', password: 'vendor123', role: 'VENDOR', isActive: true });
    console.log('Created demo vendor');
  }

  let category = await Category.findOne({ title: 'Main' });
  if (!category) {
    category = await Category.create({ title: 'Main', description: 'Main dishes', isActive: true });
    console.log('Created category');
  }

  let restaurants: FunRestaurant[] = [];
  try {
    const res = await fetch(`${API_BASE}/restaurants`);
    const json: any = await res.json();
    restaurants = json.data || [];
  } catch (e) {
    console.error('Failed to fetch restaurants from funapi.dev:', e);
    return;
  }

  for (const r of restaurants) {
    const prefix = r.name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'RES';
    let rest = await Restaurant.findOne({ orderPrefix: prefix });
    if (!rest) {
      rest = await Restaurant.create({
        name: r.name,
        slug: r.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        image: 'https://placehold.co/600x400',
        address: '123 Main St',
        location: { type: 'Point', coordinates: [-74.006, 40.7128] },
        orderPrefix: prefix,
        deliveryTime: 30,
        minimumOrder: 10,
        salesTax: 0.08,
        owner: vendor._id,
        deliveryFee: r.deliveryFee,
        isActive: true,
        isAvailable: r.open !== false,
        openingTimes: [
          { day: 'SUN', times: [{ startTime: ['00', '00'], endTime: ['23', '59'] }] },
          { day: 'MON', times: [{ startTime: ['00', '00'], endTime: ['23', '59'] }] },
          { day: 'TUE', times: [{ startTime: ['00', '00'], endTime: ['23', '59'] }] },
          { day: 'WED', times: [{ startTime: ['00', '00'], endTime: ['23', '59'] }] },
          { day: 'THU', times: [{ startTime: ['00', '00'], endTime: ['23', '59'] }] },
          { day: 'FRI', times: [{ startTime: ['00', '00'], endTime: ['23', '59'] }] },
          { day: 'SAT', times: [{ startTime: ['00', '00'], endTime: ['23', '59'] }] },
        ],
        rating: r.rating,
        shopType: r.cuisine,
        cuisines: [r.cuisine],
      });
      console.log('Created restaurant', r.name);
    }

    // Fetch menu
    let menuItems: FunMenuItem[] = [];
    try {
      const menuRes = await fetch(`${API_BASE}/restaurants/${r.id}/menu`);
      const menuJson: any = await menuRes.json();
      menuItems = menuJson.data || [];
    } catch (e) {
      console.error('Failed to fetch menu for', r.name, e);
    }

    for (const item of menuItems) {
      const exists = await Food.findOne({ title: item.name, restaurant: rest._id });
      if (!exists) {
        await Food.create({
          title: item.name,
          description: item.name,
          image: 'https://placehold.co/600x400',
          restaurant: rest._id,
          category: category._id,
          variations: [{ title: 'Regular', price: item.price, discounted: 0 }],
          isActive: true,
          isAvailable: true,
        });
        console.log('Created food', item.name);
      }
    }
  }
}