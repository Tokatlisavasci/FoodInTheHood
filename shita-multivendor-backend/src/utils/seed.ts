import { User } from '../models/User';
import { hashPassword } from '../utils/crypto';
import { Restaurant } from '../models/Restaurant';
import { Food } from '../models/Food';
import { Category } from '../models/Category';
import { Cuisine } from '../models/Cuisine';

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

function cuisineImage(cuisine: string): string {
  const c = (cuisine || '').toLowerCase();
  if (c.includes('chinese')) return 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=600&h=400&fit=crop';
  if (c.includes('italian')) return 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop';
  if (c.includes('mexican')) return 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&h=400&fit=crop';
  if (c.includes('japanese')) return 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=600&h=400&fit=crop';
  if (c.includes('salad')) return 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=400&fit=crop';
  return 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=400&fit=crop';
}

function foodImage(_name: string): string {
  return 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=400&fit=crop';
}

export async function seedDatabase(): Promise<void> {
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

  // Seed restaurant cuisines
  const cuisineSet = new Set(restaurants.map((r) => r.cuisine));
  for (const c of cuisineSet) {
    const exists = await Cuisine.findOne({ name: c, shopType: 'restaurant' });
    if (!exists) {
      await Cuisine.create({ name: c, image: cuisineImage(c), shopType: 'restaurant' });
      console.log('Created cuisine', c);
    } else {
      exists.image = cuisineImage(c);
      await exists.save();
    }
  }
  // Seed grocery cuisines
  for (const g of ['Produce', 'Dairy', 'Bakery', 'Beverages', 'Snacks']) {
    const exists = await Cuisine.findOne({ name: g, shopType: 'grocery' });
    if (!exists) {
      await Cuisine.create({ name: g, image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&h=400&fit=crop', shopType: 'grocery' });
      console.log('Created grocery cuisine', g);
    }
  }

  for (const r of restaurants) {
    const prefix = r.name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'RES';
    let rest = await Restaurant.findOne({ orderPrefix: prefix });
    const image = cuisineImage(r.cuisine);
    if (!rest) {
      rest = await Restaurant.create({
        name: r.name,
        slug: r.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        image,
        address: '123 Main St',
        location: { type: 'Point', coordinates: [-74.006, 40.7128] },
        orderPrefix: prefix,
        deliveryTime: 30,
        minimumOrder: 10,
        salesTax: 0.08,
        owner: vendor._id,
        deliveryFee: r.deliveryFee,
        isActive: true,
        isAvailable: true,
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
        shopType: 'restaurant',
        cuisines: [r.cuisine] as any,
        categories: [category._id],
      });
      console.log('Created restaurant', r.name);
    } else {
      rest.image = image;
      rest.shopType = 'restaurant';
      rest.cuisines = [r.cuisine] as any;
      rest.categories = [category._id] as any;
      rest.isAvailable = true;
      await rest.save();
      console.log('Updated restaurant', r.name);
    }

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
          image: foodImage(item.name),
          restaurant: rest._id,
          category: category._id,
          variations: [{ title: 'Regular', price: item.price, discounted: 0 }],
          isActive: true,
          isAvailable: true,
        });
        console.log('Created food', item.name);
      } else {
        exists.image = foodImage(item.name);
        await exists.save();
      }
    }
  }
}