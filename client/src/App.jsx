import React, { useState, useEffect, useRef } from 'react';
import {
  ShoppingCart,
  Search,
  MapPin,
  Plus,
  RefreshCw,
  MessageCircle,
  ArrowRight
} from 'lucide-react';

import KegalleExpressBikeAnimation from './components/KegalleExpressBikeAnimation';
import AIChatbot from './components/AIChatbot';
import LiveTrackingMap from './components/LiveTrackingMap';
import { apiRequest } from './api';

// ==========================================
// PREDEFINED MENU ITEMS - FORMATTED FROM IMAGE FILENAMES
// ==========================================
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
  { id: 14, name: "Noodles", category: "Rice & Kottu", price: 650, image: "/images/noodles.jpg", desc: "Savory wok-tossed egg noodles tossed with shredded chicken and crispy garden veggies." },
  { id: 15, name: "Pot Biriyani", category: "Rice & Kottu", price: 950, image: "/images/pot_biriyani.jpg", desc: "Slow-cooked fragrant clay pot basmati biriyani served with spiced chicken, boiled egg, and gravy." },
  { id: 16, name: "Lamp Rice", category: "Rice & Kottu", price: 900, image: "/images/Lamp_rice.jpg", desc: "Dutch-Burgher recipe rice baked in fresh banana leaf with mixed meat curry and seeni sambol." },
  { id: 17, name: "Thai Fried Rice", category: "Rice & Kottu", price: 800, image: "/images/thai_fried_rice.jpg", desc: "Aromatic Thai jasmine fried rice with tender chicken, vegetables, and spicy chili seasoning." },
  { id: 18, name: "Srting Hoppers", category: "Rice & Kottu", price: 350, image: "/images/Srting_hoppers.jpg", desc: "Steamed tender rice flour noodles served with coconut kiri hodi and spicy pol sambol." },
  { id: 19, name: "Thosai", category: "Rice & Kottu", price: 280, image: "/images/thosai.jpg", desc: "Crispy savory crepe made with fermented lentils and rice, served with coconut chutney." },
  { id: 20, name: "Pasta", category: "Rice & Kottu", price: 720, image: "/images/pasta.jpg", desc: "Creamy baked Italian pasta tossed with chicken, savory cheese, and herbs." },
  { id: 21, name: "Soup", category: "Rice & Kottu", price: 420, image: "/images/soup.jpg", desc: "Warm and nourishing chicken and vegetable clear broth with aromatic garden herbs." },
  { id: 22, name: "Burger", category: "Short Eats", price: 600, image: "/images/Burger.jpg", desc: "Crispy golden fried chicken burger with fresh lettuce, sliced tomato, and house burger sauce." },
  { id: 23, name: "Thai Salad", category: "Short Eats", price: 480, image: "/images/Thai_salad.jpg", desc: "Fresh vibrant Thai-style vegetable salad tossed with tangy lime and roasted peanuts." },
  { id: 24, name: "Muffins", category: "Cakes", price: 220, image: "/images/muffins.jpg", desc: "Freshly baked soft bakery muffins loaded with decadent dark chocolate chips." },
  { id: 25, name: "Brownies", category: "Cakes", price: 380, image: "/images/Brownies.jpg", desc: "Fudgy rich double chocolate brownies with crisp top and molten chocolate center." },
  { id: 26, name: "Birthday Cake 3", category: "Cakes", price: 2500, image: "/images/birthday_cake3.jpg", desc: "Artisanal multi-layer party celebration cake topped with rich buttercream piping." },
  { id: 27, name: "Birthday Cake 4", category: "Cakes", price: 2800, image: "/images/birthday_cake4.jpg", desc: "Special handcrafted celebration tiered gateau for parties and festivities." },
  { id: 28, name: "Kurakkn Bread", category: "Breads", price: 280, image: "/images/kurakkn_bread.jpg", desc: "Nutritious finger-millet wholesome brown bread loaf baked fresh daily." },
  { id: 29, name: "Fruit Salerd With Icecream", category: "Beverages", price: 380, image: "/images/fruit_salerd_with_icecream.jpg", desc: "Chilled fresh tropical fruit salad served with a scoop of rich creamy vanilla ice cream." },
  { id: 30, name: "Rice And Curry Special", category: "Rice & Kottu", price: 800, image: "/images/rice_and_curry.jpg", desc: "Traditional clay-pot cooked fragrant white rice with chicken curry, pol sambol, and dhal." }
];

// Kegalle District Delivery Fees
const deliveryFees = {
  "Kegalle Town": 200,
  "Mawanella": 350,
  "Rambukkana": 300,
  "Warakapola": 400,
  "Kegalle Suburbs": 250
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('customer'); // 'customer' | 'admin' | 'tracking'
  const [menuItems, setMenuItems] = useState(menuItemsData);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedZone, setSelectedZone] = useState('Kegalle Town');
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Checkout form fields
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');

  // Live Orders & Tracking state
  const [orders, setOrders] = useState([]);
  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState(null);
  const [adminStatusFilter, setAdminStatusFilter] = useState('All');
  const [adminSearch, setAdminSearch] = useState('');
  const menuSectionRef = useRef(null);

  const scrollToMenu = () => {
    if (menuSectionRef.current) {
      menuSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    fetchOrders();
    fetchMenu();
    const poller = setInterval(fetchOrders, 10000);
    return () => {
      clearTimeout(timer);
      clearInterval(poller);
    };
  }, []);

  useEffect(() => {
    if (activeView === 'admin') {
      fetchOrders();
    }
  }, [activeView]);

  const fetchMenu = async () => {
    try {
      const data = await apiRequest('/api/menu');
      if (Array.isArray(data) && data.length > 0) {
        setMenuItems(data);
      }
    } catch (e) {
      console.warn('Using local predefined menu items because the API request failed.', e);
    }
  };

  const fetchOrders = async () => {
    try {
      const data = await apiRequest('/api/orders');
      if (!Array.isArray(data)) {
        throw new Error('The orders API returned an invalid response.');
      }

      setOrders(data);
      if (data.length > 0 && !activeTrackingOrderId) {
        setActiveTrackingOrderId(data[0].id);
      }
      return true;
    } catch (e) {
      console.error('Failed to fetch orders from backend', e);
      return false;
    }
  };

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...item, qty: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => {
      if (i.id === id) {
        const newQty = i.qty + delta;
        return newQty > 0 ? { ...i, qty: newQty } : null;
      }
      return i;
    }).filter(Boolean));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const deliveryFee = cart.length > 0 ? (deliveryFees[selectedZone] || 200) : 0;
  const totalAmount = subtotal + deliveryFee;

  // Checkout Handler: Synchronizes with Node.js backend & WhatsApp
  const handlePlaceOrder = async () => {
    if (cart.length === 0) return alert('Your cart is empty! Please add some items.');
    if (!custName.trim() || !custPhone.trim() || !custAddress.trim()) {
      return alert('Please enter your name, phone number, and address in Kegalle District.');
    }

    const orderPayload = {
      name: custName,
      phone: custPhone,
      zone: selectedZone,
      address: custAddress,
      items: cart,
      subtotal,
      deliveryFee,
      total: totalAmount
    };

    try {
      const data = await apiRequest('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      const createdOrder = data.order;
      if (!createdOrder?.id) {
        throw new Error('The API did not return the created order.');
      }

      // Structured WhatsApp Order Format
      let waMsg = `🥖 *NEW ATUKORALA BAKERS ORDER* 🍰\n`;
      waMsg += `*Order ID:* ${createdOrder.id}\n\n`;
      waMsg += `👤 *Name:* ${custName}\n`;
      waMsg += `📞 *Phone:* ${custPhone}\n`;
      waMsg += `📍 *Zone:* ${selectedZone}\n`;
      waMsg += `🏠 *Address:* ${custAddress}\n\n`;
      waMsg += `🛒 *Items:*\n`;
      cart.forEach((i, idx) => {
        waMsg += `${idx + 1}. ${i.name} x ${i.qty} - Rs. ${(i.price * i.qty).toLocaleString()}\n`;
      });
      waMsg += `\n📦 *Subtotal:* Rs. ${subtotal.toLocaleString()}\n`;
      waMsg += `🛵 *Delivery:* Rs. ${deliveryFee.toLocaleString()}\n`;
      waMsg += `💰 *Total:* Rs. ${totalAmount.toLocaleString()}`;

      window.open(`https://wa.me/94771234567?text=${encodeURIComponent(waMsg)}`, '_blank');

      setCart([]);
      setIsCartOpen(false);
      setCustName('');
      setCustPhone('');
      setCustAddress('');
      setOrders(prev => [createdOrder, ...prev.filter(order => order.id !== createdOrder.id)]);
      setActiveTrackingOrderId(createdOrder.id);
      await fetchOrders();

      alert(`Order ${createdOrder.id} placed successfully! Synced with Node.js backend & WhatsApp.`);
    } catch (e) {
      console.error(e);
      alert(`Error placing order: ${e.message}`);
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      const data = await apiRequest(`/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (data.order) {
        setOrders(prev => prev.map(order => order.id === id ? data.order : order));
      }
      await fetchOrders();
    } catch (e) {
      console.error(e);
      alert(`Could not update order status: ${e.message}`);
    }
  };

  // Filtered Menu
  const filteredMenu = menuItems.filter(item => {
    const matchesCat = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // Filtered Admin Orders
  const filteredAdminOrders = orders.filter(o => {
    const matchesStatus = adminStatusFilter === 'All' || o.status === adminStatusFilter;
    const matchesSearch =
      o.id.toLowerCase().includes(adminSearch.toLowerCase()) ||
      o.name.toLowerCase().includes(adminSearch.toLowerCase()) ||
      o.phone.includes(adminSearch) ||
      o.zone.toLowerCase().includes(adminSearch.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Preloader Screen with Official Logo
  if (loading) {
    return (
      <div id="preloader" className="fixed inset-0 flex flex-col items-center justify-center bg-white z-50">
        <div className="relative mb-4">
          <div className="absolute -inset-3 rounded-full bg-orange-200/70 blur-lg animate-pulse"></div>
          <img
            src="/logo.jpg"
            className="relative w-28 h-28 rounded-full object-contain bg-white p-1 border-2 border-[#F06225] shadow-lg"
            alt="Atukorala Bakers Logo"
          />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[#F06225]">ATUKORALA BAKERS</h1>
        <p className="text-[11px] tracking-widest uppercase text-gray-500 mt-1">Bakery & Restaurant • est 1926</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 text-gray-800 text-sm flex flex-col justify-between">
      {/* 1. CLEAN TOP HEADER (NO LOGIN / SIGN UP BUTTONS) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Brand Logo & Title */}
          <div
            className="flex items-center space-x-3 cursor-pointer shrink-0"
            onClick={() => setActiveView('customer')}
          >
            <img
              src="/logo.jpg"
              className="w-10 h-10 rounded-full object-contain bg-white p-0.5 border-2 border-[#F06225] shadow-2xs"
              alt="Atukorala Bakers Logo"
            />
            <div>
              <span className="text-base font-extrabold text-gray-950 block leading-tight tracking-tight">
                Atukorala Bakers
              </span>
              <span className="text-[11px] text-[#F06225] font-semibold block">
                Est. 1926 • Kegalle Delivery
              </span>
            </div>
          </div>

          {/* Right Controls: View Switcher Tabs & Cart Button */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* View Tabs */}
            <div className="bg-gray-100 p-1 rounded-xl flex items-center space-x-1">
              <button
                onClick={() => setActiveView('customer')}
                className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeView === 'customer'
                  ? 'bg-gray-950 text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-950'
                  }`}
              >
                Customer
              </button>
              <button
                onClick={() => setActiveView('admin')}
                className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeView === 'admin'
                  ? 'bg-gray-950 text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-950'
                  }`}
              >
                Admin Panel
              </button>
              <button
                onClick={() => setActiveView('tracking')}
                className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeView === 'tracking'
                  ? 'bg-gray-950 text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-950'
                  }`}
              >
                Live Map
              </button>
            </div>

            {/* Cart Button */}
            {activeView === 'customer' && (
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex items-center bg-[#F06225] hover:bg-[#D64E12] text-white px-3.5 py-2 rounded-xl shadow-xs transition-all font-bold cursor-pointer shrink-0"
              >
                <ShoppingCart className="w-4 h-4 sm:mr-1.5" />
                <span className="hidden sm:inline text-xs">Cart</span>
                {cart.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-gray-950 text-[#F7D31E] text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-extrabold border-2 border-white">
                    {cart.reduce((sum, i) => sum + i.qty, 0)}
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 2. CUSTOMER STOREFRONT VIEW */}
      {activeView === 'customer' && (
        <main className="flex-1">
          {/* Full-Viewport Yellow Hero Section */}
          <section className="relative overflow-x-clip bg-[#F7D31E] bg-gradient-to-br from-[#FCE038] via-[#F7D31E] to-[#EFC514] border-b border-amber-400/50 min-h-[calc(100vh-4rem)] py-12 sm:py-16 lg:py-20 flex flex-col justify-center px-4 sm:px-6 lg:px-8">
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[640px] h-72 bg-yellow-200/45 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-24 right-1/4 w-[420px] h-[420px] bg-amber-500/20 rounded-full blur-3xl pointer-events-none"></div>

            {/* Top-Left Corner Dish (Full Image Visible) */}
            <div className="hidden md:block absolute top-6 left-6 lg:top-8 lg:left-12 xl:left-20 pointer-events-none select-none z-0">
              <div className="w-24 h-24 lg:w-32 lg:h-32 xl:w-40 xl:h-40 rounded-3xl overflow-hidden border-4 border-white shadow-xl -rotate-6 bg-white p-1.5 flex items-center justify-center">
                <img
                  src="/images/rice-and-curry.jpg"
                  alt="Authentic Sri Lankan Rice and Curry"
                  className="w-full h-full object-contain object-center rounded-2xl"
                />
              </div>
            </div>

            {/* Bottom-Left Corner Dish (Full Image Visible) */}
            <div className="hidden md:block absolute bottom-6 left-6 lg:bottom-8 lg:left-12 xl:left-20 pointer-events-none select-none z-0">
              <div className="flex items-end space-x-3">
                <div className="w-28 h-28 lg:w-36 lg:h-36 xl:w-44 xl:h-44 rounded-3xl overflow-hidden border-4 border-white shadow-xl rotate-6 bg-white p-1.5 flex items-center justify-center">
                  <img
                    src="/images/samosa.jpg"
                    alt="Crispy Golden Samosa"
                    className="w-full h-full object-contain object-center rounded-2xl"
                  />
                </div>
                <div className="hidden xl:block w-24 h-24 rounded-2xl overflow-hidden border-4 border-white shadow-lg -rotate-6 mb-2 bg-white p-1 flex items-center justify-center">
                  <img
                    src="/images/pol_roti.jpg"
                    alt="Traditional Pol Roti"
                    className="w-full h-full object-contain object-center rounded-xl"
                  />
                </div>
              </div>
            </div>

            {/* Top-Right Corner Dish (Full Image Visible) */}
            <div className="hidden md:block absolute top-6 right-6 lg:top-8 lg:right-12 xl:right-20 pointer-events-none select-none z-0">
              <div className="w-24 h-24 lg:w-32 lg:h-32 xl:w-40 xl:h-40 rounded-3xl overflow-hidden border-4 border-white shadow-xl rotate-6 bg-white p-1.5 flex items-center justify-center">
                <img
                  src="/images/pol_roti.jpg"
                  alt="Freshly Made Pol Roti"
                  className="w-full h-full object-contain object-center rounded-2xl"
                />
              </div>
            </div>

            {/* Bottom-Right Corner Dish (Full Image Visible) */}
            <div className="hidden md:block absolute bottom-6 right-6 lg:bottom-8 lg:right-12 xl:right-20 pointer-events-none select-none z-0">
              <div className="flex items-end space-x-3">
                <div className="hidden xl:block w-24 h-24 rounded-2xl overflow-hidden border-4 border-white shadow-lg rotate-6 mb-2 bg-white p-1 flex items-center justify-center">
                  <img
                    src="/images/pot_biriyani.jpg"
                    alt="Clay Pot Biriyani"
                    className="w-full h-full object-contain object-center rounded-xl"
                  />
                </div>
                <div className="w-28 h-28 lg:w-36 lg:h-36 xl:w-44 xl:h-44 rounded-3xl overflow-hidden border-4 border-white shadow-xl -rotate-6 bg-white p-1.5 flex items-center justify-center">
                  <img
                    src="/images/muffins.jpg"
                    alt="Freshly Baked Muffins"
                    className="w-full h-full object-contain object-center rounded-2xl"
                  />
                </div>
              </div>
            </div>

            {/* Centered Hero Content */}
            <div className="max-w-lg lg:max-w-2xl xl:max-w-3xl mx-auto text-center relative z-10 w-full">
              <div className="inline-flex items-center space-x-2 bg-gray-950/10 backdrop-blur-xs border border-gray-950/15 px-3.5 py-1.5 rounded-full mb-4">
                <img
                  src="/logo.jpg"
                  alt="Atukorala Bakers Emblem"
                  className="w-5 h-5 rounded-full object-contain bg-white border border-white"
                />
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-gray-950">
                  Atukorala Bakery &amp; Restaurant • Est. 1926
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-gray-950 leading-[1.12] mb-3">
                Bakery &amp; Meal Delivery in Kegalle
              </h1>
              <p className="text-gray-900/85 text-xs sm:text-sm lg:text-base font-medium max-w-xl mx-auto leading-relaxed mb-7">
                Order freshly baked short eats, hot rice &amp; curry, celebration cakes, and chilled beverages delivered fast across Kegalle District.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  scrollToMenu();
                }}
                className="bg-white rounded-2xl p-2 shadow-xl border border-black/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl mx-auto"
              >
                <div className="flex items-center bg-gray-50 sm:bg-transparent border border-gray-200 sm:border-0 sm:border-r sm:border-gray-200 rounded-xl sm:rounded-none px-3 py-2.5 sm:py-1.5 sm:pr-3 shrink-0">
                  <MapPin className="w-4 h-4 text-[#F06225] mr-2 shrink-0" />
                  <select
                    value={selectedZone}
                    onChange={(e) => setSelectedZone(e.target.value)}
                    aria-label="Select Kegalle delivery zone"
                    className="bg-transparent text-xs font-bold text-gray-900 focus:outline-none cursor-pointer w-full sm:w-auto"
                  >
                    {Object.keys(deliveryFees).map(zone => (
                      <option key={zone} value={zone}>
                        {zone} (Rs. {deliveryFees[zone]})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex-1 flex items-center px-3 py-1 sm:py-0">
                  <input
                    type="text"
                    value={custAddress}
                    onChange={(e) => setCustAddress(e.target.value)}
                    placeholder="Enter your delivery address in Kegalle..."
                    className="w-full text-xs sm:text-sm text-gray-800 placeholder-gray-400 focus:outline-none bg-transparent py-1.5"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-gray-950 hover:bg-gray-800 text-white font-extrabold text-xs tracking-wider uppercase px-6 py-3 rounded-xl shadow-sm transition-all active:scale-95 flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
                >
                  <span>FIND FOOD</span>
                  <ArrowRight className="w-4 h-4 text-[#F7D31E]" />
                </button>
              </form>

              <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2.5 bg-white/85 backdrop-blur-xs px-4 py-1.5 rounded-full border border-black/10 shadow-xs">
                <KegalleExpressBikeAnimation size={32} />
                <span className="text-[11px] font-bold text-gray-950">
                  Kegalle Express Delivery
                </span>
                <span className="text-gray-400 hidden sm:inline">•</span>
                <span className="text-[11px] font-semibold text-gray-800">
                  Daily: 6.00 AM – 9.00 PM
                </span>
              </div>

              <div className="flex md:hidden items-center justify-center gap-2.5 mt-6">
                {[
                  { src: '/images/rice-and-curry.jpg', alt: 'Rice And Curry' },
                  { src: '/images/samosa.jpg', alt: 'Samosa' },
                  { src: '/images/pol_roti.jpg', alt: 'Pol Roti' },
                  { src: '/images/muffins.jpg', alt: 'Muffins' },
                ].map((thumb) => (
                  <img
                    key={thumb.src}
                    src={thumb.src}
                    alt={thumb.alt}
                    className="w-14 h-14 rounded-2xl object-contain bg-white p-0.5 border-2 border-white shadow-md"
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Menu Catalog & Category Filter */}
          <div id="menu-catalog" ref={menuSectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 scroll-mt-16">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-3 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search rice, kottu, short eats, cakes..."
                  className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#F06225] text-xs shadow-2xs"
                />
              </div>

              {/* Exact Original Categories */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-1 w-full md:w-auto">
                {['all', 'Rice & Kottu', 'Short Eats', 'Cakes', 'Breads', 'Beverages'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeCategory === cat
                      ? 'bg-[#F06225] text-white shadow-xs'
                      : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                      }`}
                  >
                    {cat === 'all' ? 'All Items' : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Menu Items Grid - Full Image Visible (object-contain) Fitted to Container Size */}
            {filteredMenu.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 py-14 px-4 text-center shadow-xs">
                <p className="text-sm font-bold text-gray-800 mb-1">No matching items found</p>
                <p className="text-xs text-gray-500 mb-4">
                  Try another search keyword or browse all bakery &amp; restaurant categories.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                  }}
                  className="bg-[#F06225] hover:bg-[#D64E12] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                >
                  Show All Items
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12 lg:gap-x-14 lg:gap-y-14">
                {filteredMenu.map(item => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between group h-full"
                  >
                    <div className="flex flex-col flex-1">
                      <div className="relative w-full aspect-[4/3] overflow-hidden bg-amber-50/60 border-b border-gray-100 p-2 flex items-center justify-center shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className="max-w-full max-h-full w-auto h-auto object-contain object-center group-hover:scale-105 transition-transform duration-500 block rounded-lg"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/logo.jpg';
                          }}
                        />
                        <span className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur-xs text-[#F06225] border border-orange-200/60 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs tracking-wide">
                          {item.category}
                        </span>
                      </div>

                      <div className="p-4 flex flex-col flex-1 justify-between">
                        <div>
                          <h3 className="font-bold text-gray-900 text-sm mb-1 leading-snug line-clamp-1" title={item.name}>
                            {item.name}
                          </h3>
                          <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed h-8">
                            {item.desc}
                          </p>
                        </div>

                        <div className="pt-3 flex items-center justify-between mt-auto border-t border-gray-50">
                          <span className="text-sm font-bold text-[#F06225]">
                            Rs. {item.price.toLocaleString()}
                          </span>
                          <button
                            onClick={() => addToCart(item)}
                            className="bg-[#F06225] hover:bg-[#D64E12] text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-xs flex items-center space-x-1.5 transition-all active:scale-95 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      )}

      {/* 3. ADMIN DISPATCH DASHBOARD VIEW */}
      {activeView === 'admin' && (
        <div className="max-w-7xl mx-auto px-4 py-8 flex-1 w-full">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 pb-4 border-b border-gray-200 gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Admin Dispatch Dashboard (Node.js Connected)</h2>
              <p className="text-xs text-gray-500">Manage incoming customer orders and update delivery statuses.</p>
            </div>
            <button
              onClick={fetchOrders}
              className="bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-2xs"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#F06225]" />
              <span>Refresh Orders</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
              <p className="text-xs text-gray-500 font-medium">Total Incoming Orders</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{orders.length}</h3>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
              <p className="text-xs text-orange-600 font-medium">Pending Processing</p>
              <h3 className="text-2xl font-bold text-[#F06225] mt-1">
                {orders.filter(o => o.status === 'Pending').length}
              </h3>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
              <p className="text-xs text-blue-600 font-medium">Out for Delivery</p>
              <h3 className="text-2xl font-bold text-blue-600 mt-1">
                {orders.filter(o => o.status === 'Out for Delivery').length}
              </h3>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
              <p className="text-xs text-green-600 font-medium">Estimated Revenue</p>
              <h3 className="text-2xl font-bold text-green-600 mt-1">
                Rs. {orders.reduce((sum, o) => sum + o.total, 0).toLocaleString()}
              </h3>
            </div>
          </div>

          {/* Status Filter & Search */}
          <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs mb-4 flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-1 overflow-x-auto w-full md:w-auto">
              {['All', 'Pending', 'Preparing', 'Out for Delivery', 'Delivered'].map(status => (
                <button
                  key={status}
                  onClick={() => setAdminStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${adminStatusFilter === status
                    ? 'bg-[#F06225] text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="w-full md:w-64">
              <input
                type="text"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="Search orders..."
                className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#F06225]"
              />
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 font-semibold text-xs text-gray-700">
              Live Order Queue
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-200 text-gray-500 font-semibold text-[11px]">
                    <th className="p-3">ID & Time</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">Zone & Address</th>
                    <th className="p-3">Items</th>
                    <th className="p-3">Total (LKR)</th>
                    <th className="p-3">Status / Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredAdminOrders.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="p-6 text-center text-gray-400">
                        No incoming orders yet. Place an order from the customer view!
                      </td>
                    </tr>
                  ) : (
                    filteredAdminOrders.map(order => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="p-3 font-bold text-[#F06225]">
                          {order.id}
                          <div className="text-[10px] text-gray-400 font-normal">{order.time}</div>
                        </td>
                        <td className="p-3">
                          <div className="font-semibold">{order.name}</div>
                          <div className="text-[11px] text-gray-500">{order.phone}</div>
                        </td>
                        <td className="p-3">
                          <span className="bg-orange-50 text-orange-800 px-2 py-0.5 rounded text-[10px] font-bold">
                            {order.zone}
                          </span>
                          <div className="text-[11px] text-gray-500 mt-0.5 max-w-[180px] truncate">{order.address}</div>
                        </td>
                        <td className="p-3">
                          <ul className="text-[11px] text-gray-600">
                            {order.items.map((i, idx) => (
                              <li key={idx}>• {i.name} (x{i.qty})</li>
                            ))}
                          </ul>
                        </td>
                        <td className="p-3 font-bold">Rs. {order.total.toLocaleString()}</td>
                        <td className="p-3 flex items-center space-x-2">
                          <select
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                            className="px-2 py-1 rounded border text-xs font-semibold bg-white"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Preparing">Preparing</option>
                            <option value="Out for Delivery">Out for Delivery</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                          <button
                            onClick={() => {
                              setActiveTrackingOrderId(order.id);
                              setActiveView('tracking');
                            }}
                            className="bg-orange-100 hover:bg-orange-200 text-orange-800 px-2.5 py-1 rounded text-[11px] font-semibold"
                          >
                            Track
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. LIVE GPS RIDER TRACKING VIEW */}
      {activeView === 'tracking' && (
        <div className="max-w-7xl mx-auto px-4 py-8 flex-1 w-full">
          <LiveTrackingMap
            orders={orders}
            activeOrderId={activeTrackingOrderId}
            onSelectOrder={(id) => setActiveTrackingOrderId(id)}
          />
        </div>
      )}

      {/* 5. CART DRAWER & WHATSAPP CHECKOUT (ABOVE AI AGENT) */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setIsCartOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col max-h-screen">
              <div className="p-4 bg-[#F06225] text-white flex items-center justify-between shrink-0">
                <div className="flex items-center space-x-2">
                  <ShoppingCart className="w-4 h-4" />
                  <h2 className="text-sm font-bold">Your Order Cart</h2>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="text-white text-lg font-bold cursor-pointer px-1"
                >
                  &times;
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-gray-50 text-xs">
                {cart.length === 0 ? (
                  <div className="text-center py-10 text-gray-400">
                    <p>Your cart is empty.</p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.id} className="flex items-center justify-between py-2.5">
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <img
                          src={item.image}
                          className="w-12 h-12 rounded-lg object-contain object-center shrink-0 border border-gray-100 bg-amber-50/60 p-0.5"
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/logo.jpg';
                          }}
                        />
                        <div className="min-w-0">
                          <h4 className="font-bold text-gray-800 truncate">{item.name}</h4>
                          <span className="text-[11px] text-[#F06225] font-semibold">
                            Rs. {item.price} x {item.qty}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1.5 shrink-0">
                        <button
                          onClick={() => updateQty(item.id, -1)}
                          className="w-6 h-6 bg-gray-100 rounded font-bold hover:bg-gray-200 cursor-pointer"
                        >
                          -
                        </button>
                        <span className="font-bold w-4 text-center">{item.qty}</span>
                        <button
                          onClick={() => updateQty(item.id, 1)}
                          className="w-6 h-6 bg-orange-100 text-orange-700 rounded font-bold hover:bg-orange-200 cursor-pointer"
                        >
                          +
                        </button>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-gray-400 hover:text-red-500 text-xs px-1 cursor-pointer"
                        >
                          &times;
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-4 pb-6 bg-gray-50 border-t border-gray-200 space-y-2.5 text-xs shrink-0 overflow-y-auto max-h-[58vh]">
                  <div className="space-y-1">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span className="font-semibold text-gray-900">Rs. {subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Delivery Fee ({selectedZone})</span>
                      <span className="font-semibold text-gray-900">Rs. {deliveryFee.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-gray-900 pt-1.5 border-t border-gray-200">
                      <span>Total</span>
                      <span className="text-[#F06225]">Rs. {totalAmount.toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                      placeholder="Your Full Name"
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F06225]"
                    />
                    <input
                      type="text"
                      value={custPhone}
                      onChange={(e) => setCustPhone(e.target.value)}
                      placeholder="Phone Number (e.g., 0771234567)"
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F06225]"
                    />
                    <textarea
                      value={custAddress}
                      onChange={(e) => setCustAddress(e.target.value)}
                      placeholder="Delivery Address in Kegalle District"
                      rows="2"
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#F06225]"
                    />
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <button
                      onClick={() => handlePlaceOrder(false)}
                      className="w-full bg-[#F06225] hover:bg-[#D64E12] text-white py-2.5 rounded-xl font-bold shadow-xs flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <span>Confirm & Place Order</span>
                    </button>

                    <button
                      onClick={() => handlePlaceOrder(true)}
                      className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-xl font-semibold shadow-xs flex items-center justify-center space-x-1.5 text-xs cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Order via WhatsApp</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. MULTILINGUAL AI AGENT (HIDDEN WHILE CART DRAWER IS OPEN) */}
      {!isCartOpen && <AIChatbot onAddToCart={addToCart} />}

      {/* 7. FOOTER */}
      <footer className="bg-white border-t border-gray-200 mt-8 py-5 text-center text-xs text-gray-500">
        <p className="font-semibold text-gray-800">Atukorala Bakery & Restaurant • Established 1926</p>
        <p className="text-[11px] text-gray-400 mt-0.5">Kegalle District Delivery Service • Sabaragamuwa Province, Sri Lanka</p>
      </footer>
    </div>
  );
}