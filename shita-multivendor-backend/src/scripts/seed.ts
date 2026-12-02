import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { User } from '../models/User';
import { Restaurant } from '../models/Restaurant';
import { Food } from '../models/Food';
import { Category } from '../models/Category';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/shita-multivendor';

const restaurants = [
  { name: 'Golden Wok', prefix: 'GOL', fee: 2.99, items: [{ name: 'Kung Pao Chicken', price: 13.5 }, { name: 'Vegetable Fried Rice', price: 10 }, { name: 'Spring Rolls (4)', price: 6.5 }] },
  { name: 'Pizzeria Uno Due', prefix: 'PIZ', fee: 3.99, items: [{ name: 'Margherita', price: 12 }, { name: 'Diavola', price: 14.5 }, { name: 'Tiramisu', price: 7 }] },
  { name: 'Taco Norte', prefix: 'TAC', fee: 4.99, items: [{ name: 'Al Pastor Tacos (3)', price: 11 }, { name: 'Chicken Burrito', price: 12.5 }, { name: 'Chips & Salsa', price: 5 }] },
  { name: 'Bento Lab', prefix: 'BEN', fee: 5.99, items: [{ name: 'Salmon Bento', price: 16 }, { name: 'Veggie Ramen', price: 14 }, { name: 'Edamame', price: 5.5 }] },
  { name: 'Green Bowl', prefix: 'GRE', fee: 6.99, items: [{ name: 'Quinoa Power Bowl', price: 13 }, { name: 'Caesar Salad', price: 11 }, { name: 'Lemonade', price: 4 }] },
];

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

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

  for (const r of restaurants) {
    let rest = await Restaurant.findOne({ orderPrefix: r.prefix });
    if (!rest) {
      rest = await Restaurant.create({
        name: r.name,
        slug: r.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        image: 'https://placehold.co/600x400',
        address: '123 Main St',
        location: { type: 'Point', coordinates: [-74.006, 40.7128] },
        orderPrefix: r.prefix,
        deliveryTime: 30,
        minimumOrder: 10,
        salesTax: 0.08,
        owner: vendor._id,
        deliveryFee: r.fee,
        isActive: true,
        isAvailable: true,
      });
      console.log('Created restaurant', r.name);
    }

    for (const item of r.items) {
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

  await mongoose.disconnect();
  console.log('Seed complete');
}

main().catch((e) => { console.error(e); process.exit(1); });