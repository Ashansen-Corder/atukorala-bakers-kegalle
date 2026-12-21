/**
- Atukorala Bakery & Restaurant - Backend Server (Est. 1926, Kegalle District)
- Production REST API maintaining all predefined menu items and local /images/ paths.
- Express API for standalone Node.js and Vercel serverless deployments.
 */

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const PORT = process.env.PORT || 5000;
const app = express();
const corsOptions = {
  origin: '*',
  methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());

const cachedConnection = global.mongooseConnection || (global.mongooseConnection = {
  connection: null,
  promise: null
});

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    const error = new Error('MONGODB_URI is not configured.');
    error.status = 503;
    error.code = 'MONGODB_URI_MISSING';
    throw error;
  }

  let parsedUri;
  try {
    parsedUri = new URL(uri);
  } catch {
    parsedUri = null;
  }
  if (!parsedUri || !['mongodb:', 'mongodb+srv:'].includes(parsedUri.protocol) || !parsedUri.hostname) {
    const error = new Error('MONGODB_URI must be a valid mongodb:// or mongodb+srv:// connection string.');
    error.status = 503;
    error.code = 'MONGODB_URI_INVALID';
    throw error;
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (mongoose.connection.readyState === 2 && cachedConnection.promise) {
    return cachedConnection.promise;
  }

  cachedConnection.promise = mongoose.connect(uri, { bufferCommands: false })
    .then(connection => {
      cachedConnection.connection = connection;
      return connection;
    })
    .catch(error => {
      cachedConnection.promise = null;
      throw error;
    });

  return cachedConnection.promise;
}

const asyncHandler = handler => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

// Kegalle District Delivery Fees
const deliveryFees = {
  "Kegalle Town": 200,
  "Mawanella": 350,
  "Rambukkana": 300,
  "Warakapola": 400,
  "Kegalle Suburbs": 250
};

// Delivery-zone centers are approximate pin defaults, not customer addresses.
const zoneCoordinates = {
  "Kegalle Town": { lat: 7.2535, lng: 80.3465 },
  "Mawanella": { lat: 7.2520, lng: 80.4460 },
  "Rambukkana": { lat: 7.3225, lng: 80.3950 },
  "Warakapola": { lat: 7.2250, lng: 80.2010 },
  "Kegalle Suburbs": { lat: 7.2650, lng: 80.3620 }
};

const BAKERY_LOCATION = {
  name: "Atukorala Bakery & Restaurant",
  branch: "Main Branch - Kegalle Town",
  address: "Main Street, Kegalle, Sabaragamuwa Province, Sri Lanka",
  lat: 7.25327,
  lng: 80.34393,
  established: 1926,
  hours: "6.00 AM - 9.00 PM Daily",
  phone: "+94 35 222 2345",
  whatsapp: "+94 77 123 4567"
};

const orderItemSchema = new mongoose.Schema({
  id: Number,
  name: { type: String, required: true, trim: true },
  category: String,
  price: { type: Number, required: true, min: 0 },
  qty: { type: Number, required: true, min: 1 }
}, { _id: false });

const coordinateSchema = new mongoose.Schema({
  lat: { type: Number, required: true, min: -90, max: 90 },
  lng: { type: Number, required: true, min: -180, max: 180 }
}, { _id: false });

const deliveryLocationSources = ['map', 'gps', 'preset', 'search'];
const deliveryLocationSchema = new mongoose.Schema({
  address: { type: String, required: true, trim: true, maxlength: 500 },
  area: { type: String, required: true, trim: true, maxlength: 120 },
  lat: { type: Number, required: true, min: -90, max: 90 },
  lng: { type: Number, required: true, min: -180, max: 180 },
  distanceKm: { type: Number, required: true, min: 0, max: 2000 },
  deliveryFee: { type: Number, required: true, min: 0 },
  source: { type: String, required: true, enum: deliveryLocationSources }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  time: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  zone: { type: String, required: true, enum: Object.keys(deliveryFees) },
  address: { type: String, required: true, trim: true },
  items: { type: [orderItemSchema], required: true, validate: items => items.length > 0 },
  subtotal: { type: Number, required: true, min: 0 },
  deliveryFee: { type: Number, required: true, min: 0 },
  total: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    required: true,
    enum: ['Pending', 'Preparing', 'Out for Delivery', 'Delivered']
  },
  destinationLocation: { type: coordinateSchema, required: false },
  deliveryLocation: { type: deliveryLocationSchema, required: false },
  riderLocation: { type: coordinateSchema, required: true }
}, { timestamps: true });

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

function serializeOrder(order) {
  const { _id, __v, createdAt, updatedAt, ...data } = order.toObject
    ? order.toObject()
    : order;
  return data;
}

function isValidCoordinate(coordinate) {
  return coordinate &&
    Number.isFinite(coordinate.lat) &&
    coordinate.lat >= -90 && coordinate.lat <= 90 &&
    Number.isFinite(coordinate.lng) &&
    coordinate.lng >= -180 && coordinate.lng <= 180;
}

function isValidDeliveryLocation(location) {
  return location &&
    typeof location.address === 'string' && location.address.trim().length > 0 &&
    location.address.trim().length <= 500 &&
    typeof location.area === 'string' && location.area.trim().length > 0 &&
    location.area.trim().length <= 120 &&
    isValidCoordinate(location) &&
    Number.isFinite(location.distanceKm) && location.distanceKm >= 0 && location.distanceKm <= 2000 &&
    Number.isFinite(location.deliveryFee) && location.deliveryFee >= 0 &&
    deliveryLocationSources.includes(location.source);
}

// =========================================================================
// MENU ITEMS DATA (Formatted directly from local /images/ filenames)
// =========================================================================
const menuItemsData = [
  { id: 1, name: "Rice And Curry", category: "Rice & Kottu", price: 750, image: "/images/rice-and-curry.jpg", desc: "Authentic Sri Lankan rice and curry served with spiced chicken, dhal, and fresh seasonal curries." },
  { id: 2, name: "Pot Nasi Goreng", category: "Rice & Kottu", price: 850, image: "/images/pot_nasi_goreng.jpg", desc: "Classic wok-tossed spicy Indonesian fried rice served in traditional clay pot with chicken satay." },
  { id: 3, name: "Rice And Curry 1", category: "Rice & Kottu", price: 700, image: "/images/rice_and_curry (1).jpg", desc: "Special fragrant village-style rice and curry with fresh country accompaniments." },
  { id: 4, name: "Thai Noodles", category: "Rice & Kottu", price: 900, image: "/images/thai_noodles.jpg", desc: "Signature wok-tossed Thai noodles with seasoned chicken, peppers, and savory herbs." },
  { id: 5, name: "Viyana Roll", category: "Short Eats", price: 120, image: "/images/viyana_roll.jpg", desc: "Freshly baked crispy golden pastry roll stuffed with spiced chicken filling." },
  { id: 6, name: "Samosa", category: "Short Eats", price: 100, image: "/images/samosa.jpg", desc: "Crispy triangular flaky pastry stuffed with seasoned spicy potato and vegetable filling." },
  { id: 7, name: "Sandwich & Frenchfry", category: "Short Eats", price: 450, image: "/images/sandwich&frenchfry.jpg", desc: "Toasted club sandwich served with golden crispy french fries." },
  { id: 8, name: "Birthday Cake 1", category: "Cakes", price: 2200, image: "/images/birthday_cake1.jpg", desc: "Classic rich buttery celebration cake with vanilla frosting, baked fresh to perfection." },
  { id: 9, name: "Birthday Cake 2", category: "Cakes", price: 2400, image: "/images/birthday_cake2.jpg", desc: "Moist chocolate fudge celebration cake decorated with creamy swirls." },
  { id: 10, name: "Kola Keda", category: "Beverages", price: 200, image: "/images/kola_keda.jpg", desc: "Authentic traditional Sri Lankan herbal green soup elixir made with fresh leaves and coconut milk." },
  { id: 11, name: "Bread", category: "Breads", price: 240, image: "/images/bread.jpg", desc: "Freshly baked daily loaf of soft crusty traditional wood-fired bakery bread." },
  { id: 12, name: "Pol Roti", category: "Breads", price: 180, image: "/images/pol_roti.jpg", desc: "Traditional freshly grated coconut flatbread cooked on hot clay plate with lunu miris." },
  { id: 13, name: "Fruit Juice", category: "Beverages", price: 250, image: "/images/fruit_juice.jpg", desc: "Chilled fresh tropical fruit juice blended from ripe Kegalle fruits." },
  { id: 15, name: "Noodles", category: "Rice & Kottu", price: 650, image: "/images/noodles.jpg", desc: "Savory wok-tossed egg noodles tossed with shredded chicken and crispy garden veggies." },
  { id: 16, name: "Pot Biriyani", category: "Rice & Kottu", price: 950, image: "/images/pot_biriyani.jpg", desc: "Slow-cooked fragrant clay pot basmati biriyani served with spiced chicken, boiled egg, and gravy." },
  { id: 17, name: "Lamp Rice", category: "Rice & Kottu", price: 900, image: "/images/Lamp_rice.jpg", desc: "Dutch-Burgher recipe rice baked in fresh banana leaf with mixed meat curry and seeni sambol." },
  { id: 18, name: "Thai Fried Rice", category: "Rice & Kottu", price: 800, image: "/images/thai_fried_rice.jpg", desc: "Aromatic Thai jasmine fried rice with tender chicken, vegetables, and spicy chili seasoning." },
  { id: 19, name: "Srting Hoppers", category: "Rice & Kottu", price: 350, image: "/images/Srting_hoppers.jpg", desc: "Steamed tender rice flour noodles served with coconut kiri hodi and spicy pol sambol." },
  { id: 20, name: "Thosai", category: "Rice & Kottu", price: 280, image: "/images/thosai.jpg", desc: "Crispy savory crepe made with fermented lentils and rice, served with coconut chutney." },
  { id: 21, name: "Pasta", category: "Rice & Kottu", price: 720, image: "/images/pasta.jpg", desc: "Creamy baked Italian pasta tossed with chicken, savory cheese, and herbs." },
  { id: 22, name: "Soup", category: "Rice & Kottu", price: 420, image: "/images/soup.jpg", desc: "Warm and nourishing chicken and vegetable clear broth with aromatic garden herbs." },
  { id: 23, name: "Burger", category: "Short Eats", price: 600, image: "/images/Burger.jpg", desc: "Crispy golden fried chicken burger with fresh lettuce, sliced tomato, and house burger sauce." },
  { id: 24, name: "Thai Salad", category: "Short Eats", price: 480, image: "/images/Thai_salad.jpg", desc: "Fresh vibrant Thai-style vegetable salad tossed with tangy lime and roasted peanuts." },
  { id: 25, name: "Muffins", category: "Cakes", price: 220, image: "/images/muffins.jpg", desc: "Freshly baked soft bakery muffins loaded with decadent dark chocolate chips." },
  { id: 26, name: "Brownies", category: "Cakes", price: 380, image: "/images/Brownies.jpg", desc: "Fudgy rich double chocolate brownies with crisp top and molten chocolate center." },
  { id: 27, name: "Birthday Cake 3", category: "Cakes", price: 2500, image: "/images/birthday_cake3.jpg", desc: "Artisanal multi-layer party celebration cake topped with rich buttercream piping." },
  { id: 28, name: "Birthday Cake 4", category: "Cakes", price: 2800, image: "/images/birthday_cake4.jpg", desc: "Special handcrafted celebration tiered gateau for parties and festivities." },
  { id: 29, name: "Kurakkn Bread", category: "Breads", price: 280, image: "/images/kurakkn_bread.jpg", desc: "Nutritious finger-millet wholesome brown bread loaf baked fresh daily." },
  { id: 30, name: "Fruit Salerd With Icecream", category: "Beverages", price: 380, image: "/images/fruit_salerd_with_icecream.jpg", desc: "Chilled fresh tropical fruit salad served with a scoop of rich creamy vanilla ice cream." },
  { id: 31, name: "Rice And Curry Special", category: "Rice & Kottu", price: 800, image: "/images/rice_and_curry.jpg", desc: "Traditional clay-pot cooked fragrant white rice with chicken curry, pol sambol, and dhal." }
];

// Scan images directory to ensure 100% of image files are loaded
(function syncAllImages() {
  try {
    const fs = require('fs');
    const path = require('path');
    const imagesDir = path.join(__dirname, '../client/public/images');
    if (fs.existsSync(imagesDir)) {
      const files = fs.readdirSync(imagesDir);
      const existing = new Set(menuItemsData.map(i => path.basename(i.image)));
      const excluded = new Set(['images.jpeg', 'images.jpg', 'delivery-bike.png', 'delivery-bike-transparent.png']);
      files.forEach(file => {
        if (existing.has(file) || excluded.has(file.toLowerCase()) || file.toLowerCase().startsWith('images.')) return;
        const ext = path.extname(file);
        if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext.toLowerCase())) {
          const raw = path.basename(file, ext);
          const title = raw.replace(/[-_]/g, ' ').replace(/&/g, ' & ').split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
          menuItemsData.push({
            id: menuItemsData.length + 1,
            name: title,
            category: 'Rice & Kottu',
            price: 550,
            image: `/images/${file}`,
            desc: `Freshly prepared delicious ${title} at Atukorala Bakery.`
          });
        }
      });
    }
  } catch (err) {
    console.log('Image auto-discovery note:', err.message);
  }
})();

// Multilingual AI Agent Processor (English, Sinhala, Singlish)
function processAIChat(userMessage = '', clientLang = 'en') {
  const q = userMessage.toLowerCase().trim();
  const hasSinhalaScript = /[\u0D80-\u0DFF]/.test(userMessage);
  const detectedLang = hasSinhalaScript ? 'si' : (clientLang || 'en');

  // Budget detection (e.g. 500, 1000, under 600)
  const budgetMatch = q.match(/(?:budget|under|below|adu|aduma|keeyada|mila|rupees|rs\.?|රු\.?)\s*(\d{2,4})|(\d{2,4})\s*(?:ta adu|aduwa|budget|under|below|rupees|rs\.?|ta)/i);
  let budgetLimit = null;
  if (budgetMatch) {
    budgetLimit = parseInt(budgetMatch[1] || budgetMatch[2], 10);
  }

  // Budget Match
  if (budgetLimit) {
    const affordable = menuItemsData.filter(i => i.price <= budgetLimit).sort((a, b) => b.price - a.price);
    if (affordable.length > 0) {
      if (detectedLang === 'si') {
        return {
          reply: `ඔබේ රු. ${budgetLimit.toLocaleString()} අයවැයට ගැලපෙන අතුකෝරල කෑම මෙන්න! ඔබට කැමති අයිතමය කෙලින්ම කරත්තයට (Cart) එක්කර ගත හැක.`,
          language: 'si',
          recommendedItems: affordable.slice(0, 4)
        };
      } else if (q.includes('adu') || q.includes('puluwan') || clientLang === 'singlish') {
        return {
          reply: `Obe Rs. ${budgetLimit.toLocaleString()} budget ekata galapena Atukorala kema menna! Kemathi eka kelinma Cart ekata add karaganna puluwan.`,
          language: 'singlish',
          recommendedItems: affordable.slice(0, 4)
        };
      } else {
        return {
          reply: `Here are our menu items within your budget of Rs. ${budgetLimit.toLocaleString()}:`,
          language: 'en',
          recommendedItems: affordable.slice(0, 4)
        };
      }
    }
  }

  // Rice, Kottu & Noodles Inquiries
  if (q.includes('kottu') || q.includes('noodles') || q.includes('rice') || q.includes('බත්') || q.includes('කොත්තු') || q.includes('නූඩ්ල්ස්')) {
    const items = menuItemsData.filter(i => i.category === 'Rice & Kottu');
    if (detectedLang === 'si') {
      return {
        reply: `අපගේ විශේෂ බත් සහ නූඩ්ල්ස් වර්ග! Rice And Curry (රු. 750), Pot Nasi Goreng (රු. 850), Thai Noodles (රු. 900), සහ Pot Biriyani (රු. 950):`,
        language: 'si',
        recommendedItems: items.slice(0, 4)
      };
    } else if (clientLang === 'singlish' || q.includes('thiyenawada')) {
      return {
        reply: `Ape Rice And Curry (Rs. 750), Pot Nasi Goreng (Rs. 850), Thai Noodles (Rs. 900) saha Pot Biriyani (Rs. 950) thiyenawa!`,
        language: 'singlish',
        recommendedItems: items.slice(0, 4)
      };
    } else {
      return {
        reply: `Our signature Rice, Noodles, and main dishes prepared fresh daily:`,
        language: 'en',
        recommendedItems: items.slice(0, 4)
      };
    }
  }

  if (q.includes('cake') || q.includes('brownie') || q.includes('muffin') || q.includes('කේක්') || q.includes('දොදොල්')) {
    const items = menuItemsData.filter(i => i.category === 'Cakes');
    const reply = detectedLang === 'si'
      ? 'අපගේ නැවුම් කේක්, මෆින් සහ බ්‍රව්නීස් වර්ග:'
      : clientLang === 'singlish'
        ? 'Ape fresh cakes, muffins saha brownies mewa balanna:'
        : 'Explore our freshly baked cakes, muffins, and brownies:';
    return { reply, language: detectedLang, recommendedItems: items.slice(0, 4) };
  }

  if (q.includes('drink') || q.includes('juice') || q.includes('beverage') || q.includes('බීම')) {
    const items = menuItemsData.filter(i => i.category === 'Beverages');
    const reply = detectedLang === 'si'
      ? 'අපගේ බීම සහ නැවුම් පලතුරු යුෂ වර්ග:'
      : clientLang === 'singlish'
        ? 'Ape drinks saha fresh fruit juice mewa thiyenawa:'
        : 'Our drinks and fresh fruit juices:';
    return { reply, language: detectedLang, recommendedItems: items.slice(0, 4) };
  }

  if (q.includes('delivery') || q.includes('deliver') || q.includes('fee') || q.includes('charge') || q.includes('ඩිලිවරි') || q.includes('ගාස්තු')) {
    const feeList = Object.entries(deliveryFees)
      .map(([zone, fee]) => `${zone}: Rs. ${fee}`)
      .join(', ');
    const reply = detectedLang === 'si'
      ? `අපගේ කෑගල්ල දිස්ත්‍රික්කයේ බෙදාහැරීමේ ගාස්තු: ${feeList}.`
      : clientLang === 'singlish'
        ? `Kegalle district delivery fees mewa: ${feeList}.`
        : `Delivery fees in the Kegalle District: ${feeList}.`;
    return { reply, language: detectedLang, recommendedItems: [] };
  }

  if (q.includes('bread') || q.includes('roti') || q.includes('පාන්')) {
    const items = menuItemsData.filter(i => i.category === 'Breads');
    const reply = detectedLang === 'si'
      ? 'අපගේ නැවුම්ව පිළියෙල කරන පාන් සහ රොටි වර්ග:'
      : clientLang === 'singlish'
        ? 'Ape fresh bread saha roti mewa thiyenawa:'
        : 'Our freshly baked breads and roti:';
    return { reply, language: detectedLang, recommendedItems: items.slice(0, 4) };
  }

  const reply = detectedLang === 'si'
    ? 'ඔබට අපගේ මෙනුව, මිල ගණන් හෝ කෑගල්ල දිස්ත්‍රික්කයේ බෙදාහැරීම ගැන දැනගැනීමට අවශ්‍යද?'
    : clientLang === 'singlish'
      ? 'Menu eka, prices hari Kegalle district delivery gena ahanna puluwan!'
      : 'I can help with our menu, prices, and delivery across the Kegalle District.';
  return {
    reply,
    language: detectedLang === 'si' || clientLang === 'singlish' ? detectedLang : 'en',
    recommendedItems: []
  };
}

app.get(['/', '/api'], (req, res) => {
  res.json({
    name: BAKERY_LOCATION.name,
    status: 'ok',
    location: BAKERY_LOCATION
  });
});

app.get('/api/menu', (req, res) => {
  res.json(menuItemsData);
});

app.get('/api/locations', (req, res) => {
  res.json({ bakery: BAKERY_LOCATION, zones: zoneCoordinates });
});

app.get('/api/orders', asyncHandler(async (req, res) => {
  await connectDB();
  const orders = await Order.find().sort({ createdAt: -1 }).lean();
  return res.json((orders || []).map(serializeOrder));
}));

app.post('/api/orders', asyncHandler(async (req, res) => {
  const payload = req.body || {};
  const { name, phone, zone, address, items, destinationLocation, deliveryLocation } = payload;
  const hasDeliveryLocation = deliveryLocation !== undefined && deliveryLocation !== null;
  const requestedDestination = hasDeliveryLocation && isValidCoordinate(deliveryLocation)
    ? deliveryLocation
    : destinationLocation;
  if (
    typeof name !== 'string' || !name.trim() ||
    typeof phone !== 'string' || !phone.trim() ||
    typeof address !== 'string' || !address.trim() ||
    !Object.prototype.hasOwnProperty.call(deliveryFees, zone) ||
    !isValidCoordinate(requestedDestination) ||
    !Array.isArray(items) || items.length === 0
  ) {
    return res.status(400).json({ error: 'Please provide customer details, a valid delivery zone and delivery pin, and at least one item.' });
  }
  if (hasDeliveryLocation && !isValidDeliveryLocation(deliveryLocation)) {
    return res.status(400).json({ error: 'Delivery location must include a readable address, area, valid coordinates, distance, fee, and supported source.' });
  }
  if (hasDeliveryLocation && deliveryLocation.deliveryFee !== deliveryFees[zone]) {
    return res.status(400).json({ error: 'Delivery fee must match the selected pricing zone.' });
  }

  const validItems = items.every(item =>
    item &&
    typeof item.name === 'string' && item.name.trim() &&
    Number.isFinite(Number(item.price)) &&
    Number(item.price) >= 0 &&
    Number.isInteger(Number(item.qty)) &&
    Number(item.qty) > 0
  );
  if (!validItems) {
    return res.status(400).json({ error: 'Each order item must have a valid price and positive quantity.' });
  }

  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0);
  const deliveryFee = deliveryFees[zone];
  const order = {
    id: `ATK-${Date.now()}-${new mongoose.Types.ObjectId().toString().slice(-6).toUpperCase()}`,
    time: new Date().toLocaleTimeString('en-LK', {
      timeZone: 'Asia/Colombo',
      hour: 'numeric',
      minute: '2-digit'
    }),
    name: name.trim(),
    phone: phone.trim(),
    zone,
    address: address.trim(),
    items,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    status: 'Pending',
    destinationLocation: {
      lat: Number(requestedDestination.lat),
      lng: Number(requestedDestination.lng)
    },
    deliveryLocation: hasDeliveryLocation ? {
      address: deliveryLocation.address.trim(),
      area: deliveryLocation.area.trim(),
      lat: Number(deliveryLocation.lat),
      lng: Number(deliveryLocation.lng),
      distanceKm: Number(deliveryLocation.distanceKm),
      deliveryFee,
      source: deliveryLocation.source
    } : undefined,
    riderLocation: {
      lat: BAKERY_LOCATION.lat,
      lng: BAKERY_LOCATION.lng
    }
  };

  await connectDB();
  const savedOrder = await Order.create(order);
  return res.status(201).json({
    message: 'Order placed successfully.',
    order: serializeOrder(savedOrder)
  });
}));

app.patch('/api/orders/:id/status', asyncHandler(async (req, res) => {
  const orderId = req.params.id.trim();
  if (!orderId || orderId.length > 128) {
    return res.status(400).json({ error: 'Please provide a valid order ID.' });
  }
  const { status } = req.body || {};
  const allowedStatuses = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'];
  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Please provide a valid order status.' });
  }

  await connectDB();
  const order = await Order.findOne({ id: orderId });
  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  order.status = status;
  await order.save();
  return res.json({ message: 'Order status updated successfully.', order: serializeOrder(order) });
}));

app.patch('/api/orders/:id/location', asyncHandler(async (req, res) => {
  const orderId = req.params.id.trim();
  if (!orderId || orderId.length > 128) {
    return res.status(400).json({ error: 'Please provide a valid order ID.' });
  }
  const { riderLocation } = req.body || {};
  if (!isValidCoordinate(riderLocation)) {
    return res.status(400).json({ error: 'Please provide a valid rider location with latitude and longitude.' });
  }

  await connectDB();
  const order = await Order.findOne({ id: orderId });
  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  if (order.status !== 'Out for Delivery') {
    return res.status(409).json({ error: 'Rider GPS can only be updated for an order that is out for delivery.' });
  }

  order.riderLocation = {
    lat: Number(riderLocation.lat),
    lng: Number(riderLocation.lng)
  };
  await order.save();
  return res.json({ message: 'Rider location updated successfully.', order: serializeOrder(order) });
}));

app.post('/api/chat', (req, res) => {
  const { message, language } = req.body || {};
  if (typeof message !== 'string') {
    return res.status(400).json({ error: 'A chat message is required.' });
  }
  return res.json(processAIChat(message, language));
});

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

app.use((err, req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Request body must contain valid JSON.' });
  }
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.status === 503 || err.name?.startsWith('Mongo') || err.name?.startsWith('Mongoose')) {
    console.error('Database request failed:', err);
    const message = err.code === 'MONGODB_URI_MISSING'
      ? 'MONGODB_URI is not configured on the server.'
      : err.code === 'MONGODB_URI_INVALID' || err.name === 'MongoParseError'
        ? 'MONGODB_URI is invalid. Check the MongoDB connection string format.'
        : 'MongoDB Atlas is unavailable. Check the server connection and Atlas network access, then try again.';
    return res.status(503).json({ error: message });
  }
  console.error('Unhandled API error:', err);
  return res.status(500).json({ error: 'Internal server error.' });
});

module.exports = app;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Atukorala Bakery API listening on port ${PORT}`);
  });
}