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
  if (c.includes('turkish') || c.includes('türk')) return 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=600&h=400&fit=crop';
  if (c.includes('chinese')) return 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=600&h=400&fit=crop';
  if (c.includes('italian')) return 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop';
  if (c.includes('mexican')) return 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&h=400&fit=crop';
  if (c.includes('japanese')) return 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=600&h=400&fit=crop';
  if (c.includes('salad')) return 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=400&fit=crop';
  if (c.includes('american') || c.includes('burger') || c.includes('fast')) return 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=400&fit=crop';
  if (c.includes('dessert') || c.includes('tatlı')) return 'https://images.unsplash.com/photo-1519676867240-f03562e64548?w=600&h=400&fit=crop';
  if (c.includes('produce') || c.includes('grocery') || c.includes('market')) return 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&h=400&fit=crop';
  if (c.includes('dairy') || c.includes('süt')) return 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600&h=400&fit=crop';
  if (c.includes('bakery') || c.includes('fırın')) return 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&h=400&fit=crop';
  return 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&h=400&fit=crop';
}

function foodImage(name: string): string {
  const n = (name || '').toLowerCase();
  if (n.includes('pizza')) return 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop';
  if (n.includes('burger')) return 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=400&fit=crop';
  if (n.includes('sushi') || n.includes('roll') || n.includes('nigiri')) return 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=600&h=400&fit=crop';
  if (n.includes('taco') || n.includes('burrito') || n.includes('nacho') || n.includes('quesadilla')) return 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&h=400&fit=crop';
  if (n.includes('salad') || n.includes('salata')) return 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=400&fit=crop';
  if (n.includes('kebap') || n.includes('kebab') || n.includes('şiş') || n.includes('sis')) return 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=600&h=400&fit=crop';
  if (n.includes('lahmacun')) return 'https://images.unsplash.com/photo-1600628421055-4d30de868b8f?w=600&h=400&fit=crop';
  if (n.includes('pide')) return 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=600&h=400&fit=crop';
  if (n.includes('döner') || n.includes('doner') || n.includes('dürüm') || n.includes('durum')) return 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=600&h=400&fit=crop';
  if (n.includes('baklava') || n.includes('künefe') || n.includes('kunefe')) return 'https://images.unsplash.com/photo-1519676867240-f03562e64548?w=600&h=400&fit=crop';
  if (n.includes('chicken') || n.includes('wing') || n.includes('tavuk')) return 'https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?w=600&h=400&fit=crop';
  if (n.includes('pasta') || n.includes('noodle') || n.includes('lasagna') || n.includes('spaghetti')) return 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=600&h=400&fit=crop';
  if (n.includes('rice') || n.includes('curry') || n.includes('pilav')) return 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600&h=400&fit=crop';
  if (n.includes('soup') || n.includes('çorba') || n.includes('corba')) return 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=600&h=400&fit=crop';
  if (n.includes('sandwich') || n.includes('wrap') || n.includes('tost')) return 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&h=400&fit=crop';
  if (n.includes('cake') || n.includes('dessert') || n.includes('ice') || n.includes('sütlaç') || n.includes('sutlac') || n.includes('kazandibi') || n.includes('tiramisu') || n.includes('churro')) return 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&h=400&fit=crop';
  if (n.includes('coffee') || n.includes('latte') || n.includes('kahve')) return 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&h=400&fit=crop';
  if (n.includes('tea') || n.includes('çay') || n.includes('cay') || n.includes('ayran') || n.includes('limonata') || n.includes('kola') || n.includes('soda') || n.includes('juice') || n.includes('smoothie')) return 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&h=400&fit=crop';
  if (n.includes('breakfast') || n.includes('kahvaltı') || n.includes('simit') || n.includes('poğaça') || n.includes('pogaca') || n.includes('börek') || n.includes('borek') || n.includes('ekmek') || n.includes('açma') || n.includes('acma')) return 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&h=400&fit=crop';
  if (n.includes('yumurta') || n.includes('egg')) return 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600&h=400&fit=crop';
  if (n.includes('peynir') || n.includes('cheese') || n.includes('yoğurt') || n.includes('yogurt') || n.includes('süt') || n.includes('milk') || n.includes('tereyağı') || n.includes('butter')) return 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600&h=400&fit=crop';
  if (n.includes('domates') || n.includes('salatalık') || n.includes('marul') || n.includes('elma') || n.includes('muz') || n.includes('meyve') || n.includes('sebze') || n.includes('fruit') || n.includes('vegetable') || n.includes('avocado')) return 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&h=400&fit=crop';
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
    restaurants = [];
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

  // Ensure cuisines exist for static restaurants
  const staticCuisineSet = new Set(['Turkish', 'Fast Food', 'Japanese', 'Italian', 'Mexican', 'American', 'Chinese', 'Salads', 'Desserts', 'Produce', 'Dairy', 'Bakery', 'Beverages', 'Snacks']);
  for (const c of staticCuisineSet) {
    const exists = await Cuisine.findOne({ name: c, shopType: 'restaurant' });
    if (!exists) {
      await Cuisine.create({ name: c, image: cuisineImage(c), shopType: 'restaurant' });
      console.log('Created static cuisine', c);
    }
  }

  // Static Turkish restaurants & menus (always seeded, in addition to API data)
  const staticRestaurants: { name: string; cuisine: string; rating: number; deliveryFee: number; menu: { name: string; price: number }[] }[] = [
    { name: 'Kebapçı Halil Usta', cuisine: 'Turkish', rating: 4.8, deliveryFee: 0, menu: [
      { name: 'Adana Kebap', price: 180 }, { name: 'Urfa Kebap', price: 170 }, { name: 'Beyti Kebap', price: 200 },
      { name: 'Kuzu Şiş', price: 220 }, { name: 'Lahmacun', price: 60 }, { name: 'Pide (Kıymalı)', price: 90 },
      { name: 'Ayran', price: 25 }, { name: 'Baklava', price: 80 }
    ] },
    { name: 'Pideci Ahmet', cuisine: 'Turkish', rating: 4.6, deliveryFee: 10, menu: [
      { name: 'Karışık Pide', price: 110 }, { name: 'Kıymalı Pide', price: 95 }, { name: 'Kaşarlı Pide', price: 85 },
      { name: 'Kuşbaşılı Pide', price: 120 }, { name: 'Lahmacun', price: 55 }, { name: 'Mercimek Çorbası', price: 45 },
      { name: 'Şalgam', price: 20 }
    ] },
    { name: 'Dönerci Mehmet', cuisine: 'Fast Food', rating: 4.5, deliveryFee: 5, menu: [
      { name: 'Döner Dürüm', price: 95 }, { name: 'İskender Kebap', price: 160 }, { name: 'Döner Porsiyon', price: 130 },
      { name: 'Tavuk Döner', price: 85 }, { name: 'Patates Kızartması', price: 45 }, { name: 'Kola', price: 30 }
    ] },
    { name: 'Sushi House Tokyo', cuisine: 'Japanese', rating: 4.7, deliveryFee: 15, menu: [
      { name: 'Salmon Sushi Roll', price: 150 }, { name: 'Tuna Nigiri', price: 120 }, { name: 'California Roll', price: 135 },
      { name: 'Miso Soup', price: 40 }, { name: 'Edamame', price: 35 }, { name: 'Green Tea', price: 30 }
    ] },
    { name: 'Pizza Bella', cuisine: 'Italian', rating: 4.4, deliveryFee: 0, menu: [
      { name: 'Margherita Pizza', price: 140 }, { name: 'Pepperoni Pizza', price: 160 }, { name: 'Quattro Formaggi', price: 175 },
      { name: 'Lasagna', price: 130 }, { name: 'Tiramisu', price: 70 }, { name: 'Limonata', price: 35 }
    ] },
    { name: 'Taco Fiesta', cuisine: 'Mexican', rating: 4.3, deliveryFee: 8, menu: [
      { name: 'Beef Taco', price: 75 }, { name: 'Chicken Burrito', price: 110 }, { name: 'Nachos', price: 60 },
      { name: 'Quesadilla', price: 90 }, { name: 'Guacamole', price: 45 }, { name: 'Churros', price: 50 }
    ] },
    { name: 'Burger Station', cuisine: 'American', rating: 4.5, deliveryFee: 0, menu: [
      { name: 'Classic Burger', price: 120 }, { name: 'Cheeseburger', price: 135 }, { name: 'Bacon Burger', price: 150 },
      { name: 'Chicken Wings', price: 90 }, { name: 'Onion Rings', price: 40 }, { name: 'Milkshake', price: 55 }
    ] },
    { name: 'Çin Mutfağı', cuisine: 'Chinese', rating: 4.2, deliveryFee: 12, menu: [
      { name: 'Kung Pao Chicken', price: 125 }, { name: 'Fried Rice', price: 95 }, { name: 'Spring Rolls', price: 45 },
      { name: 'Chow Mein', price: 110 }, { name: 'Sweet & Sour Pork', price: 130 }, { name: 'Wonton Soup', price: 50 }
    ] },
    { name: 'Salata Bar', cuisine: 'Salads', rating: 4.6, deliveryFee: 0, menu: [
      { name: 'Caesar Salad', price: 85 }, { name: 'Greek Salad', price: 80 }, { name: 'Quinoa Bowl', price: 95 },
      { name: 'Smoothie', price: 45 }, { name: 'Avocado Toast', price: 70 }
    ] },
    { name: 'Tatlıcı Zeynep', cuisine: 'Desserts', rating: 4.9, deliveryFee: 5, menu: [
      { name: 'Baklava (4 adet)', price: 90 }, { name: 'Künefe', price: 110 }, { name: 'Sütlaç', price: 55 },
      { name: 'Kazandibi', price: 60 }, { name: 'Türk Kahvesi', price: 30 }, { name: 'Çay', price: 15 }
    ] },
  ];

  for (const r of staticRestaurants) {
    const prefix = r.name.replace(/[^A-Za-zÇçĞğİıÖöŞşÜü]/g, '').slice(0, 3).toUpperCase() || 'RES';
    let rest = await Restaurant.findOne({ name: r.name });
    const image = cuisineImage(r.cuisine);
    if (!rest) {
      rest = await Restaurant.create({
        name: r.name,
        slug: r.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-çğıöşü]/g, ''),
        image,
        address: 'İstanbul, Türkiye',
        location: { type: 'Point', coordinates: [29.0, 41.0] },
        orderPrefix: prefix + Math.floor(Math.random() * 1000),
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
      console.log('Created static restaurant', r.name);
    } else {
      rest.image = image;
      rest.shopType = 'restaurant';
      rest.cuisines = [r.cuisine] as any;
      rest.categories = [category._id] as any;
      rest.isAvailable = true;
      await rest.save();
      console.log('Updated static restaurant', r.name);
    }

    for (const item of r.menu) {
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

  // Seed grocery stores
  const groceryStores = [
    { name: 'Taze Market', cuisine: 'Produce', rating: 4.5, deliveryFee: 0, menu: [
      { name: 'Domates (1 kg)', price: 35 }, { name: 'Salatalık (1 kg)', price: 25 }, { name: 'Marul', price: 20 },
      { name: 'Elma (1 kg)', price: 40 }, { name: 'Muz (1 kg)', price: 45 }, { name: 'Ekmek', price: 15 }
    ] },
    { name: 'Sütçü Amca', cuisine: 'Dairy', rating: 4.7, deliveryFee: 5, menu: [
      { name: 'Süt (1 L)', price: 30 }, { name: 'Yoğurt (1 kg)', price: 55 }, { name: 'Peynir (500g)', price: 80 },
      { name: 'Tereyağı (250g)', price: 70 }, { name: 'Yumurta (10 adet)', price: 60 }
    ] },
    { name: 'Fırın Evi', cuisine: 'Bakery', rating: 4.8, deliveryFee: 0, menu: [
      { name: 'Simit', price: 15 }, { name: 'Poğaça', price: 20 }, { name: 'Açma', price: 18 },
      { name: 'Börek (porsiyon)', price: 45 }, { name: 'Ekmek', price: 12 }, { name: 'Kurabiye (250g)', price: 50 }
    ] },
  ];
  for (const g of groceryStores) {
    const prefix = g.name.replace(/[^A-Za-zÇçĞğİıÖöŞşÜü]/g, '').slice(0, 3).toUpperCase() || 'GRS';
    let rest = await Restaurant.findOne({ name: g.name });
    const image = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&h=400&fit=crop';
    if (!rest) {
      rest = await Restaurant.create({
        name: g.name,
        slug: g.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-çğıöşü]/g, ''),
        image,
        address: 'İstanbul, Türkiye',
        location: { type: 'Point', coordinates: [29.0, 41.0] },
        orderPrefix: prefix + Math.floor(Math.random() * 1000),
        deliveryTime: 25,
        minimumOrder: 10,
        salesTax: 0.08,
        owner: vendor._id,
        deliveryFee: g.deliveryFee,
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
        rating: g.rating,
        shopType: 'grocery',
        cuisines: [g.cuisine] as any,
        categories: [category._id],
      });
      console.log('Created grocery store', g.name);
    } else {
      rest.image = image;
      rest.shopType = 'grocery';
      rest.cuisines = [g.cuisine] as any;
      rest.categories = [category._id] as any;
      rest.isAvailable = true;
      await rest.save();
      console.log('Updated grocery store', g.name);
    }
    for (const item of g.menu) {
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