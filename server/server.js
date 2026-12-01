/**
 * Atukorala Bakery & Restaurant - Backend Server (Est. 1926, Kegalle District)
 * Production REST API maintaining all predefined menu items and local /images/ paths.
 * Zero external dependency runtime with Express compatibility.
 */

const express = require('express');
const cors = require('cors');
const url = require('url');

const PORT = process.env.PORT || 5000;
const app = express();
app.use(cors());

// Kegalle District Delivery Fees
const deliveryFees = {
  "Kegalle Town": 200,
  "Mawanella": 350,
  "Rambukkana": 300,
  "Warakapola": 400,
  "Kegalle Suburbs": 250
};

// Zone Coordinates for GPS Routing Simulation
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
  lat: 7.2525,
  lng: 80.3423,
  established: 1926,
  hours: "6.00 AM - 9.00 PM Daily",
  phone: "+94 35 222 2345",
  whatsapp: "+94 77 123 4567"
};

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

// In-Memory Live Orders Queue
let orders = [
  {
    id: 'ATK-4821',
    time: '12:15 PM',
    name: 'Dilshan Perera',
    phone: '0771234567',
    zone: 'Kegalle Town',
    address: 'No 45, Kandy Road, Kegalle',
    items: [
      { id: 4, name: 'Thai Noodles', category: 'Rice & Kottu', price: 900, qty: 2 },
      { id: 13, name: 'Fruit Juice', category: 'Beverages', price: 250, qty: 2 }
    ],
    subtotal: 2300,
    deliveryFee: 200,
    total: 2500,
    status: 'Out for Delivery',
    riderLocation: { lat: 7.2530, lng: 80.3450 }
  },
  {
    id: 'ATK-4819',
    time: '12:02 PM',
    name: 'Kasun Weerasinghe',
    phone: '0719876543',
    zone: 'Mawanella',
    address: 'Near Clock Tower, Mawanella',
    items: [
      { id: 1, name: 'Rice And Curry', category: 'Rice & Kottu', price: 750, qty: 3 },
      { id: 5, name: 'Viyana Roll', category: 'Short Eats', price: 120, qty: 5 }
    ],
    subtotal: 2850,
    deliveryFee: 350,
    total: 3200,
    status: 'Preparing',
    riderLocation: { lat: 7.2525, lng: 80.3423 }
  },
  {
    id: 'ATK-4815',
    time: '11:45 AM',
    name: 'Chamari Jayawardena',
    phone: '0765554321',
    zone: 'Rambukkana',
    address: 'Station Road, Rambukkana',
    items: [
      { id: 8, name: 'Birthday Cake 1', category: 'Cakes', price: 2200, qty: 1 }
    ],
    subtotal: 2200,
    deliveryFee: 300,
    total: 2500,
    status: 'Delivered',
    riderLocation: { lat: 7.3225, lng: 80.3950 }
  }
];

// Multilingual AI Agent Processor (English, Sinhala, Singlish)
function processAIChat(userMessage = '', clientLang = 'en') {
  const q = userMessage.toLowerCase().trim();
  const hasSinhalaScript = /[\u0D80-\u0DFF]/.test(userMessage);
  let detectedLang = hasSinhalaScript ? 'si' : (clientLang || 'en');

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

  // Short Eats, Buns & Rolls
  if (q.includes('short eat') || q.includes('bun') || q.includes('roll') || q.includes('samosa') || q.includes('burger') || q.includes('මාළු පාන්') || q.includes('රෝල්ස්')) {
    const items = menuItemsData.filter(i => i.category === 'Short Eats' || i.category === 'Breads');
    if (detectedLang === 'si') {
      return {
        reply: `අපගේ නැවුම් බේකරි ෂෝට් ඊට්ස් සහ බනිස් වර්ග:`,
        language: 'si',
        recommendedItems: items.slice(0, 4)
      };
    } else if (clientLang === 'singlish' || q.includes('thiyenawada')) {
      return {
        reply: `Viyana Roll (Rs. 120), Samosa (Rs. 100), Burger (Rs. 600) saha Sandwich & Frenchfry (Rs. 450) thiyenawa!`,
        language: 'singlish',
        recommendedItems: items.slice(0, 4)
      };
    } else {
      return {
        reply: `Freshly baked daily! Check out our traditional Viyana Roll, Samosa, Burger, and Sandwich:`,
        language: 'en',
        recommendedItems: items.slice(0, 4)
      };
    }
  }

  // Cakes & Sweets
  if (q.includes('cake') || q.includes('dodol') || q.includes('muffin') || q.includes('brownie') || q.includes('කේක්') || q.includes('දොදොල්')) {
    const items = menuItemsData.filter(i => i.category === 'Cakes');
    if (detectedLang === 'si') {
      return {
        reply: `1926 සිට ප්‍රසිද්ධ අපගේ බටර් කේක්, මෆින්, බ්‍රව්නීස් සහ සැමරුම් කේක්:`,
        language: 'si',
        recommendedItems: items.slice(0, 4)
      };
    } else if (clientLang === 'singlish') {
      return {
        reply: `Birthday Cake 1 (Rs. 2,200), Birthday Cake 2 (Rs. 2,400), Muffins (Rs. 220) saha Brownies (Rs. 380) thiyenawa!`,
        language: 'singlish',
        recommendedItems: items.slice(0, 4)
      };
    } else {
      return {
        reply: `Heritage recipes baked to perfection: Birthday Cake 1, Birthday Cake 2, Muffins, and Brownies:`,
        language: 'en',
        recommendedItems: items.slice(0, 4)
      };
    }
  }

  // Delivery Queries
  if (q.includes('delivery') || q.includes('fee') || q.includes('area') || q.includes('charges') || q.includes('ගාස්තු') || q.includes('ඩිලිවරි')) {
    if (detectedLang === 'si') {
      return {
        reply: `අපගේ කෑගල්ල ඩිලිවරි ගාස්තු:\n• කෑගල්ල නගරය: රු. 200\n• මාවනැල්ල: රු. 350\n• රඹුක්කන: රු. 300\n• වරකපොල: රු. 400\n• තදාසන්න ප්‍රදේශ: රු. 250`,
        language: 'si',
        recommendedItems: []
      };
    } else if (clientLang === 'singlish' || q.includes('keeyada')) {
      return {
        reply: `Kegalle District delivery rates:\n• Kegalle Town: Rs. 200\n• Mawanella: Rs. 350\n• Rambukkana: Rs. 300\n• Warakapola: Rs. 400\n• Suburbs: Rs. 250`,
        language: 'singlish',
        recommendedItems: []
      };
    } else {
      return {
        reply: `We deliver throughout Kegalle District daily 6:00 AM - 9:00 PM:\n• Kegalle Town: Rs. 200\n• Mawanella: Rs. 350\n• Rambukkana: Rs. 300\n• Warakapola: Rs. 400\n• Kegalle Suburbs: Rs. 250`,
        language: 'en',
        recommendedItems: []
      };
    }
  }

  // Default Fallback
  if (detectedLang === 'si') {
    return {
      reply: `ආයුබෝවන්! අතුකෝරල බේකරි AI සහායක වෙත සාදරයෙන් පිළිගනිමු. ඔබට අවශ්‍ය කෑම (කොත්තු, රයිස්, බනිස්, කේක්) හෝ ඔබගේ අයවැය (උදා: රු. 500ට අඩු) පවසන්න:`,
      language: 'si',
      recommendedItems: menuItemsData.slice(0, 3)
    };
  } else if (clientLang === 'singlish' || q.includes('hi') || q.includes('kohomada')) {
    return {
      reply: `Ayubowan! Atukorala Bakery AI ekata kiyanna obe budget eka (e.g. 500ta adu) hari kamathi kema jaathiya, mama recommend karannam!`,
      language: 'singlish',
      recommendedItems: menuItemsData.slice(0, 3)
    };
  } else {
    return {
      reply: `Ayubowan & Welcome to Atukorala Bakers (est 1926)! Tell me your budget (e.g. "under Rs. 700") or favorite food (Kottu, Fried Rice, Breads, Milo) to explore recommendations:`,
      language: 'en',
      recommendedItems: menuItemsData.slice(0, 3)
    };
  }
}

// REST Dispatcher
app.use((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  const sendJSON = (statusCode, data) => {
    const payload = Buffer.from(JSON.stringify(data), 'utf-8');
    res.writeHead(statusCode, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': payload.length
    });
    res.end(payload);
  };

  const readBody = (callback) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const json = body ? JSON.parse(body) : {};
        callback(json);
      } catch (e) {
        sendJSON(400, { error: 'Invalid JSON body' });
      }
    });
  };

  // GET /api/menu
  if (pathname === '/api/menu' && method === 'GET') {
    sendJSON(200, menuItemsData);
    return;
  }

  // GET /api/orders
  if (pathname === '/api/orders' && method === 'GET') {
    sendJSON(200, orders);
    return;
  }

  // POST /api/orders
  if (pathname === '/api/orders' && method === 'POST') {
    readBody((data) => {
      const { name, phone, zone, address, items, subtotal, deliveryFee, total } = data;
      if (!name || !phone || !address || !items || items.length === 0) {
        sendJSON(400, { error: 'Missing required order details' });
        return;
      }

      const zoneCoord = zoneCoordinates[zone] || zoneCoordinates["Kegalle Town"];
      const newOrder = {
        id: 'ATK-' + Math.floor(1000 + Math.random() * 9000),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        name,
        phone,
        zone: zone || 'Kegalle Town',
        address,
        items,
        subtotal: subtotal || items.reduce((sum, i) => sum + (i.price * i.qty), 0),
        deliveryFee: deliveryFee || (deliveryFees[zone] || 200),
        total: total || (subtotal + deliveryFee),
        status: 'Pending',
        riderLocation: { lat: BAKERY_LOCATION.lat, lng: BAKERY_LOCATION.lng },
        destinationLocation: { lat: zoneCoord.lat, lng: zoneCoord.lng }
      };

      orders.unshift(newOrder);
      console.log(`[ORDER] Created: ${newOrder.id} for ${newOrder.name} in ${newOrder.zone}`);
      sendJSON(201, { message: 'Order placed successfully', order: newOrder });
    });
    return;
  }

  // PATCH /api/orders/:id/status
  if (pathname.startsWith('/api/orders/') && pathname.endsWith('/status') && method === 'PATCH') {
    const id = pathname.split('/')[3];
    readBody((data) => {
      const { status } = data;
      const order = orders.find(o => o.id === id);
      if (!order) {
        sendJSON(404, { error: 'Order not found' });
        return;
      }

      order.status = status;
      const zoneCoord = zoneCoordinates[order.zone] || zoneCoordinates["Kegalle Town"];

      if (status === 'Pending' || status === 'Preparing') {
        order.riderLocation = { lat: BAKERY_LOCATION.lat, lng: BAKERY_LOCATION.lng };
      } else if (status === 'Out for Delivery') {
        order.riderLocation = {
          lat: (BAKERY_LOCATION.lat + zoneCoord.lat) / 2,
          lng: (BAKERY_LOCATION.lng + zoneCoord.lng) / 2
        };
      } else if (status === 'Delivered') {
        order.riderLocation = { lat: zoneCoord.lat, lng: zoneCoord.lng };
      }

      sendJSON(200, { message: 'Order status updated', order });
    });
    return;
  }

  // POST /api/chat
  if (pathname === '/api/chat' && method === 'POST') {
    readBody((data) => {
      const { message, language } = data;
      const result = processAIChat(message, language);
      sendJSON(200, result);
    });
    return;
  }

  // Root Info
  if (pathname === '/' || pathname === '/api') {
    sendJSON(200, {
      name: "Atukorala Bakers Delivery API",
      status: "operational",
      est: 1926,
      district: "Kegalle, Sri Lanka",
      menuItemCount: menuItemsData.length
    });
    return;
  }

  sendJSON(404, { error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`Atukorala Bakers Backend running on port ${PORT}`);
});
