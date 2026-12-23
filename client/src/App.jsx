import React, { useState, useEffect, useRef } from 'react';
import {
  ShoppingCart,
  Search,
  MapPin,
  Plus,
  RefreshCw,
  MessageCircle,
  ArrowRight,
  Store,
  Map,
  ShieldCheck
} from 'lucide-react';

import KegalleExpressBikeAnimation from './components/KegalleExpressBikeAnimation';
import AIChatbot from './components/AIChatbot';
import LiveTrackingMap from './components/LiveTrackingMap';
import DeliveryLocationPicker from './components/DeliveryLocationPicker';
import { apiRequest } from './api';
import {
  DELIVERY_FEES,
  FALLBACK_BAKERY_LOCATION,
  FALLBACK_DELIVERY_ZONES,
  distanceInKm,
  isCoordinate
} from './deliveryLocation';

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

const PAYMENT_METHOD_LABELS = {
  cod: 'Cash on Delivery (COD)',
  bank_transfer: 'Bank Transfer / Deposit',
  card_demo: 'Card / Online Payment (PayHere Preview)'
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('customer'); // 'customer' | 'admin' | 'tracking'
  const [menuItems, setMenuItems] = useState(menuItemsData);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedZone, setSelectedZone] = useState('Kegalle Town');
  const [manualZoneOverride, setManualZoneOverride] = useState(false);
  const [showHeroLocationPicker, setShowHeroLocationPicker] = useState(false);
  const [locations, setLocations] = useState(null);
  const [locationsError, setLocationsError] = useState('');
  const [ordersError, setOrdersError] = useState(null);
  const [selectedDestination, setSelectedDestination] = useState(() => {
    const coordinates = FALLBACK_DELIVERY_ZONES['Kegalle Town'];
    const distanceKm = distanceInKm(FALLBACK_BAKERY_LOCATION, coordinates);
    return {
      ...coordinates,
      area: 'Kegalle Town',
      address: 'Kegalle Town',
      distanceKm,
      routeDurationMinutes: Math.max(1, Math.ceil(distanceKm / 25 * 60)),
      routeSource: 'straight-line',
      deliveryFee: DELIVERY_FEES['Kegalle Town'],
      source: 'preset'
    };
  });
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Checkout form fields
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [paymentReference, setPaymentReference] = useState('');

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
    fetchLocations();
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

  const fetchLocations = async () => {
    try {
      const data = await apiRequest('/api/locations');
      if (!data?.bakery || !data?.zones) {
        throw new Error('The delivery locations API returned an invalid response.');
      }
      setLocations(data);
      setLocationsError(null);
    } catch (e) {
      console.error('Failed to fetch delivery map locations', e);
      setLocationsError({ status: e.status ?? null, message: e.message });
    }
  };

  const fetchOrders = async () => {
    try {
      const data = await apiRequest('/api/orders');
      if (!Array.isArray(data)) {
        throw new Error('The orders API returned an invalid response.');
      }

      setOrders(data);
      setOrdersError(null);
      if (data.length > 0 && !activeTrackingOrderId) {
        setActiveTrackingOrderId(data[0].id);
      }
      return true;
    } catch (e) {
      setOrdersError({ status: e.status ?? null, message: e.message });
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
  const deliveryFee = cart.length > 0 ? (DELIVERY_FEES[selectedZone] || 200) : 0;
  const totalAmount = subtotal + deliveryFee;

  const handleHeroZoneChange = zone => {
    setSelectedZone(zone);
    setManualZoneOverride(true);
    if (selectedDestination.source !== 'preset') return;

    const coordinates = locations?.zones?.[zone] || FALLBACK_DELIVERY_ZONES[zone];
    if (!coordinates) return;
    const distanceKm = distanceInKm(FALLBACK_BAKERY_LOCATION, coordinates);
    setSelectedDestination(current => ({
      ...current,
      ...coordinates,
      area: zone,
      address: zone,
      distanceKm,
      routeDurationMinutes: Math.max(1, Math.ceil(distanceKm / 25 * 60)),
      routeSource: 'straight-line',
      deliveryFee: DELIVERY_FEES[zone] || 200,
      source: 'preset'
    }));
  };

  // Checkout Handler: Synchronizes with Node.js backend & WhatsApp
  const handlePlaceOrder = async () => {
    if (cart.length === 0) return alert('Your cart is empty! Please add some items.');
    if (!custName.trim() || !custPhone.trim() || !custAddress.trim()) {
      return alert('Please enter your name, phone number, and address in Kegalle District.');
    }
    if (!isCoordinate(selectedDestination)) {
      return alert('Choose a valid delivery pin before placing your order.');
    }

    const deliveryLocationAddress = [custAddress.trim(), selectedDestination.address]
      .filter(Boolean)
      .join(', ');
    const calculatedDistance = Number.isFinite(selectedDestination.distanceKm)
      ? selectedDestination.distanceKm
      : distanceInKm(FALLBACK_BAKERY_LOCATION, selectedDestination);
    const orderPayload = {
      name: custName,
      phone: custPhone,
      zone: selectedZone,
      address: custAddress.trim(),
      destinationLocation: {
        lat: selectedDestination.lat,
        lng: selectedDestination.lng
      },
      deliveryLocation: {
        address: deliveryLocationAddress,
        area: selectedDestination.area || selectedZone,
        lat: selectedDestination.lat,
        lng: selectedDestination.lng,
        distanceKm: calculatedDistance,
        deliveryFee,
        source: selectedDestination.source || 'preset'
      },
      items: cart,
      subtotal,
      deliveryFee,
      total: totalAmount,
      paymentMethod,
      paymentStatus: 'pending',
      ...(paymentMethod === 'bank_transfer' && paymentReference.trim()
        ? { paymentReference: paymentReference.trim() }
        : {})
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
      waMsg += `🏠 *Address:* ${deliveryLocationAddress}\n`;
      waMsg += `📌 *Pin:* ${selectedDestination.lat.toFixed(5)}, ${selectedDestination.lng.toFixed(5)}\n`;
      waMsg += `🛣️ *Distance:* ${calculatedDistance.toFixed(1)} km · about ${selectedDestination.routeDurationMinutes || Math.max(1, Math.ceil(calculatedDistance / 25 * 60))} min\n\n`;
      waMsg += `🛒 *Items:*\n`;
      cart.forEach((i, idx) => {
        waMsg += `${idx + 1}. ${i.name} x ${i.qty} - Rs. ${(i.price * i.qty).toLocaleString()}\n`;
      });
      waMsg += `\n💳 *Payment Method:* ${PAYMENT_METHOD_LABELS[paymentMethod]}\n`;
      if (paymentMethod === 'bank_transfer' && paymentReference.trim()) {
        waMsg += `🧾 *Payment Reference / Slip Note:* ${paymentReference.trim()}\n`;
      }
      waMsg += `\n📦 *Subtotal:* Rs. ${subtotal.toLocaleString()}\n`;
      waMsg += `🛵 *Delivery:* Rs. ${deliveryFee.toLocaleString()}\n`;
      waMsg += `💰 *Total:* Rs. ${totalAmount.toLocaleString()}`;

      window.open(`https://wa.me/94771234567?text=${encodeURIComponent(waMsg)}`, '_blank');

      setCart([]);
      setIsCartOpen(false);
      setCustName('');
      setCustPhone('');
      setCustAddress('');
      setPaymentMethod('cod');
      setPaymentReference('');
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

  const updateRiderLocation = async (id, riderLocation) => {
    const data = await apiRequest(`/api/orders/${id}/location`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ riderLocation })
    });
    if (data.order) {
      setOrders(prev => prev.map(order => order.id === id ? data.order : order));
    }
    return data.order;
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
            className="relative w-28 h-28 rounded-full object-contain bg-white p-1 border-2 border-[#F66E24] shadow-lg"
            alt="Atukorala Bakers Logo"
          />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-[#F66E24]">ATUKORALA BAKERS</h1>
        <p className="text-[11px] tracking-widest uppercase text-gray-500 mt-1">Bakery & Restaurant • est 1926</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF8F3] pb-20 text-sm text-[#1A1412] flex flex-col justify-between lg:pb-0">
      {/* 1. CLEAN TOP HEADER (NO LOGIN / SIGN UP BUTTONS) */}
      <header className="sticky top-0 z-40 border-b border-[#e9dfd4] bg-[#FBF8F3]/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          {/* Brand Logo & Title */}
          <button
            type="button"
            className="flex min-w-0 shrink items-center gap-2 sm:gap-3"
            onClick={() => setActiveView('customer')}
          >
            <img
              src="/logo.jpg"
              className="h-9 w-9 shrink-0 rounded-full border-2 border-[#F66E24] bg-white p-0.5 shadow-sm sm:h-10 sm:w-10"
              alt="Atukorala Bakers Logo"
            />
            <div className="min-w-0 text-left">
              <span className="block truncate text-[13px] font-extrabold leading-tight tracking-tight text-[#1A1412] sm:text-base">
                Atukorala Bakers &amp; Restaurant
              </span>
              <span className="hidden text-[11px] font-semibold text-[#9A4A23] sm:block">
                Est. 1926 · Kegalle Main Branch
              </span>
            </div>
          </button>

          {/* Right Controls: View Switcher Tabs & Cart Button */}
          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            {/* View Tabs */}
            <nav aria-label="Main navigation" className="flex items-center gap-1 rounded-full border border-[#e9dfd4] bg-white/80 p-1">
              <button
                onClick={() => setActiveView('customer')}
                className={`rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${activeView === 'customer'
                  ? 'bg-[#1A1412] text-white shadow-sm'
                  : 'text-[#685d55] hover:bg-[#f5eee5] hover:text-[#1A1412]'
                  }`}
              >
                Menu
              </button>
              <button
                onClick={() => setActiveView('admin')}
                className={`rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${activeView === 'admin'
                  ? 'bg-[#1A1412] text-white shadow-sm'
                  : 'text-[#685d55] hover:bg-[#f5eee5] hover:text-[#1A1412]'
                  }`}
              >
                Admin Panel
              </button>
              <button
                onClick={() => setActiveView('tracking')}
                className={`rounded-full px-3.5 py-2 text-xs font-bold transition-colors ${activeView === 'tracking'
                  ? 'bg-[#1A1412] text-white shadow-sm'
                  : 'text-[#685d55] hover:bg-[#f5eee5] hover:text-[#1A1412]'
                  }`}
              >
                Live map
              </button>
            </nav>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex shrink-0 items-center gap-2 rounded-full bg-[#F66E24] px-4 py-2.5 font-bold text-white shadow-sm transition hover:bg-[#D95817]"
              aria-label={`Open cart, ${cart.reduce((sum, item) => sum + item.qty, 0)} items`}
            >
              <ShoppingCart className="h-4 w-4" />
              <span className="text-xs">Cart</span>
              {cart.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#FBF8F3] bg-[#1A1412] px-1 text-[10px] font-extrabold text-white">
                  {cart.reduce((sum, item) => sum + item.qty, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* 2. CUSTOMER STOREFRONT VIEW */}
      {activeView === 'customer' && (
        <main className="flex-1">
          {/* Heritage bakery storefront hero */}
          <section className="hero-mesh relative isolate flex min-h-[calc(100svh_-_4.25rem)] flex-col justify-center overflow-hidden border-b border-[#e9dfd4] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="pointer-events-none absolute -left-32 top-12 h-72 w-72 rounded-full bg-[#F66E24]/10 blur-3xl"></div>
            <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-[#d7a982]/20 blur-3xl"></div>

            {/* Top-Left Corner Dish (Full Image Visible) */}
            <div className="food-float food-float--one pointer-events-none absolute left-3 top-3 z-0 select-none opacity-75 sm:left-0 sm:top-10 sm:opacity-100 lg:left-8 lg:top-12 xl:left-16">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white p-1 shadow-lg sm:h-16 sm:w-16 sm:shadow-xl md:h-20 md:w-20 lg:h-28 lg:w-28 xl:h-36 xl:w-36">
                <img
                  src="/images/rice-and-curry.jpg"
                  alt="Authentic Sri Lankan Rice and Curry"
                  className="h-full w-full rotate-[-5deg] rounded-xl object-contain object-center"
                />
              </div>
            </div>

            {/* Bottom-Left Corner Dish (Full Image Visible) */}
            <div className="food-float food-float--two pointer-events-none absolute bottom-3 left-3 z-0 select-none opacity-75 sm:bottom-10 sm:left-0 sm:opacity-100 lg:bottom-12 lg:left-8 xl:left-16">
              <div className="flex items-end space-x-3">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white p-1 shadow-lg sm:h-20 sm:w-20 sm:shadow-xl md:h-24 md:w-24 lg:h-32 lg:w-32 xl:h-40 xl:w-40">
                  <img
                    src="/images/samosa.jpg"
                    alt="Crispy Golden Samosa"
                    className="h-full w-full rotate-[5deg] rounded-xl object-contain object-center"
                  />
                </div>
                <div className="mb-2 hidden h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white p-1 shadow-lg xl:flex">
                  <img
                    src="/images/pol_roti.jpg"
                    alt="Traditional Pol Roti"
                    className="h-full w-full rotate-[-5deg] rounded-xl object-contain object-center"
                  />
                </div>
              </div>
            </div>

            {/* Top-Right Corner Dish (Full Image Visible) */}
            <div className="food-float food-float--three pointer-events-none absolute right-3 top-3 z-0 select-none opacity-75 sm:right-0 sm:top-10 sm:opacity-100 lg:right-8 lg:top-12 xl:right-16">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white p-1 shadow-lg sm:h-16 sm:w-16 sm:shadow-xl md:h-20 md:w-20 lg:h-28 lg:w-28 xl:h-36 xl:w-36">
                <img
                  src="/images/pol_roti.jpg"
                  alt="Freshly Made Pol Roti"
                  className="h-full w-full rotate-[5deg] rounded-xl object-contain object-center"
                />
              </div>
            </div>

            {/* Bottom-Right Corner Dish (Full Image Visible) */}
            <div className="food-float food-float--four pointer-events-none absolute bottom-3 right-3 z-0 select-none opacity-75 sm:bottom-10 sm:right-0 sm:opacity-100 lg:bottom-12 lg:right-8 xl:right-16">
              <div className="flex items-end space-x-3">
                <div className="mb-2 hidden h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white p-1 shadow-lg xl:flex">
                  <img
                    src="/images/pot_biriyani.jpg"
                    alt="Clay Pot Biriyani"
                    className="h-full w-full rotate-[5deg] rounded-xl object-contain object-center"
                  />
                </div>
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-white p-1 shadow-lg sm:h-20 sm:w-20 sm:shadow-xl md:h-24 md:w-24 lg:h-32 lg:w-32 xl:h-40 xl:w-40">
                  <img
                    src="/images/muffins.jpg"
                    alt="Freshly Baked Muffins"
                    className="h-full w-full rotate-[-5deg] rounded-xl object-contain object-center"
                  />
                </div>
              </div>
            </div>

            {/* Centered Hero Content */}
            <div className="relative z-10 mx-auto w-full max-w-2xl text-center">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#6e503e]/15 bg-white/70 px-3.5 py-1.5 shadow-sm backdrop-blur-sm">
                <img
                  src="/logo.jpg"
                  alt="Atukorala Bakers Emblem"
                  className="h-5 w-5 rounded-full border border-white bg-white object-contain"
                />
                <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#70452f] sm:text-[11px]">
                  Kegalle Main Branch <span className="px-1 text-[#F66E24]">·</span> Est. 1926
                </span>
              </div>

              <h1 className="mb-4 font-serif text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-[#1A1412] sm:text-5xl lg:text-7xl">
                A little taste of <span className="text-[#C85A20]">home.</span>
              </h1>
              <p className="mx-auto mb-7 max-w-xl text-sm leading-relaxed text-[#65564d] sm:text-base">
                Heritage bakes, warm meals and little treats, made fresh and delivered across Kegalle.
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  scrollToMenu();
                }}
                className="mx-auto flex max-w-2xl flex-col items-stretch gap-2 rounded-2xl border border-[#e8d9cb] bg-white/95 p-2 shadow-[0_18px_55px_-24px_rgba(74,45,28,0.35)] sm:flex-row sm:items-center"
              >
                <div className="flex shrink-0 items-center rounded-xl border border-[#eee4da] bg-[#FBF8F3] px-3 py-2.5 sm:border-0 sm:border-r sm:border-[#eee4da] sm:bg-transparent sm:py-1.5 sm:pr-3 sm:rounded-none">
                  <MapPin className="mr-2 h-4 w-4 shrink-0 text-[#F66E24]" />
                  <select
                    value={selectedZone}
                    onChange={(e) => handleHeroZoneChange(e.target.value)}
                    aria-label="Select Kegalle delivery zone"
                    className="w-full cursor-pointer bg-transparent text-xs font-bold text-[#1A1412] focus:outline-none sm:w-auto"
                  >
                    {Object.keys(DELIVERY_FEES).map(zone => (
                      <option key={zone} value={zone}>
                        {zone} (Rs. {DELIVERY_FEES[zone]})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-1 items-center px-3 py-1 sm:py-0">
                  <input
                    type="text"
                    value={custAddress}
                    onChange={(e) => setCustAddress(e.target.value)}
                    placeholder="Enter your delivery address in Kegalle..."
                    className="w-full bg-transparent py-1.5 text-sm text-[#1A1412] placeholder-[#9a8b7f] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1A1412] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#3b2b24] active:scale-[0.98]"
                >
                  <span>FIND FOOD</span>
                  <ArrowRight className="h-4 w-4 text-[#F6b883]" />
                </button>
              </form>

              <div className="mx-auto mt-3 w-full max-w-2xl text-left">
                <button
                  type="button"
                  onClick={() => setShowHeroLocationPicker(open => !open)}
                  aria-expanded={showHeroLocationPicker}
                  className="mx-auto flex items-center gap-1.5 rounded-full border border-[#e8d9cb] bg-white/80 px-3 py-1.5 text-[11px] font-bold text-[#70452f] shadow-sm hover:bg-white"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#F66E24]" />
                  {showHeroLocationPicker ? 'Close exact location picker' : 'Pick an exact delivery spot'}
                </button>
                {showHeroLocationPicker && !isCartOpen && (
                  <div className="mt-3 rounded-2xl border border-[#e8d9cb] bg-white p-3 shadow-lg sm:p-4">
                    <DeliveryLocationPicker
                      locations={locations}
                      locationsError={locationsError}
                      onRetryLocations={fetchLocations}
                      zone={selectedZone}
                      manualZoneOverride={manualZoneOverride}
                      onManualZoneOverrideChange={setManualZoneOverride}
                      onZoneChange={setSelectedZone}
                      value={selectedDestination}
                      onChange={setSelectedDestination}
                      streetDetails={custAddress}
                      onStreetDetailsChange={setCustAddress}
                    />
                  </div>
                )}
              </div>

              <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-[#e8d9cb] bg-white/75 px-4 py-2 shadow-sm backdrop-blur-sm">
                <KegalleExpressBikeAnimation size={32} />
                <span className="text-[11px] font-bold text-[#1A1412]">
                  Kegalle Express Delivery
                </span>
                <span className="hidden text-[#b8a89b] sm:inline">•</span>
                <span className="text-[11px] font-semibold text-[#65564d]">
                  Daily 6:00 AM – 9:00 PM
                </span>
              </div>

              <div className="mt-6 flex items-center justify-center gap-2.5 sm:hidden">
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
                    className="h-14 w-14 rounded-2xl border-2 border-white bg-white p-0.5 object-contain shadow-md"
                  />
                ))}
              </div>
            </div>
          </section>

          {/* Menu Catalog & Category Filter */}
          <div id="menu-catalog" ref={menuSectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 scroll-mt-16">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#A65A32]">
                  From our bakery &amp; kitchen
                </p>
                <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#1A1412] sm:text-4xl">
                  Fresh, every day.
                </h2>
              </div>
              <p className="max-w-sm text-xs leading-relaxed text-[#77695f] sm:text-right">
                Familiar favorites, baked and prepared with care in the heart of Kegalle.
              </p>
            </div>
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-3 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search rice, kottu, short eats, cakes..."
                  className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#F66E24] text-xs shadow-2xs"
                />
              </div>

              {/* Exact Original Categories */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-1 w-full md:w-auto">
                {['all', 'Rice & Kottu', 'Short Eats', 'Cakes', 'Breads', 'Beverages'].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${activeCategory === cat
                      ? 'bg-[#F66E24] text-white shadow-xs'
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
                  className="bg-[#F66E24] hover:bg-[#D95817] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition-all cursor-pointer"
                >
                  Show All Items
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 lg:gap-7">
                {filteredMenu.map(item => (
                  <div
                    key={item.id}
                    className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#eee2d5] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="flex flex-col flex-1">
                      <div className="relative flex aspect-[4/3] w-full shrink-0 items-center justify-center overflow-hidden border-b border-[#f0e5da] bg-[#F8F1E8] p-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          className="block h-full max-h-full w-full max-w-full rounded-lg object-contain object-center transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/logo.jpg';
                          }}
                        />
                        <span className="absolute right-2.5 top-2.5 rounded-full border border-[#f1d3bd] bg-white/95 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-[#9e4b20] shadow-sm backdrop-blur-sm">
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
                          <span className="text-sm font-bold text-[#F66E24]">
                            Rs. {item.price.toLocaleString()}
                          </span>
                          <button
                            onClick={() => addToCart(item)}
                            className="bg-[#F66E24] hover:bg-[#D95817] text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-xs flex items-center space-x-1.5 transition-all active:scale-95 cursor-pointer"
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
              <RefreshCw className="w-3.5 h-3.5 text-[#F66E24]" />
              <span>Refresh Orders</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 mb-6">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
              <p className="text-xs text-gray-500 font-medium">Total Incoming Orders</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-1">{orders.length}</h3>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-2xs">
              <p className="text-xs text-orange-600 font-medium">Pending Processing</p>
              <h3 className="text-2xl font-bold text-[#F66E24] mt-1">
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
                    ? 'bg-[#F66E24] text-white shadow-xs'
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
                className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#F66E24]"
              />
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-2xs">
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 font-semibold text-xs text-gray-700">
              Live Order Queue
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-left text-xs">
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
                        <td className="p-3 font-bold text-[#F66E24]">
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
                          <div className="mt-0.5 max-w-[220px] break-words text-[11px] text-gray-500">{order.address}</div>
                          {isCoordinate(order.deliveryLocation) && (
                            <div className="mt-1 max-w-[220px] break-words text-[10px] leading-relaxed text-gray-600">
                              <div>{order.deliveryLocation.area}: {order.deliveryLocation.lat.toFixed(5)}, {order.deliveryLocation.lng.toFixed(5)}</div>
                              <div>{order.deliveryLocation.distanceKm.toFixed(1)} km · Rs. {order.deliveryLocation.deliveryFee} · {order.deliveryLocation.source}</div>
                            </div>
                          )}
                        </td>
                        <td className="p-3">
                          <ul className="text-[11px] text-gray-600">
                            {order.items.map((i, idx) => (
                              <li key={idx}>• {i.name} (x{i.qty})</li>
                            ))}
                          </ul>
                        </td>
                        <td className="p-3">
                          <div className="font-bold">Rs. {order.total.toLocaleString()}</div>
                          <div className="mt-1 flex flex-wrap gap-1">
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-semibold text-blue-700">
                              {PAYMENT_METHOD_LABELS[order.paymentMethod || 'cod'] || 'Cash on Delivery'}
                            </span>
                            <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                              order.paymentStatus === 'demo_paid'
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-gray-100 text-gray-600'
                            }`}>
                              {order.paymentStatus === 'demo_paid' ? 'Demo Paid' : 'Pending'}
                            </span>
                          </div>
                          {order.paymentMethod === 'bank_transfer' && order.paymentReference && (
                            <div className="mt-1 max-w-[150px] break-words text-[9px] font-normal text-gray-500">
                              Ref: {order.paymentReference}
                            </div>
                          )}
                        </td>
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
            ordersError={ordersError}
            activeOrderId={activeTrackingOrderId}
            locations={locations}
            locationsError={locationsError}
            onRetryOrders={fetchOrders}
            onRetryLocations={fetchLocations}
            onSelectOrder={(id) => setActiveTrackingOrderId(id)}
            onUpdateRiderLocation={updateRiderLocation}
          />
        </div>
      )}

      {!isCartOpen && (
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[#e9dfd4] bg-[#FBF8F3]/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(54,36,23,0.08)] backdrop-blur-lg lg:hidden"
        >
          <div className="mx-auto grid max-w-lg grid-cols-4">
            <button
              type="button"
              onClick={() => {
                setActiveView('customer');
                setTimeout(scrollToMenu, 0);
              }}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[10px] font-semibold ${
                activeView === 'customer' ? 'text-[#C85A20]' : 'text-[#77695f]'
              }`}
              aria-current={activeView === 'customer' ? 'page' : undefined}
            >
              <Store className="h-5 w-5" />
              <span>Menu</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveView('customer');
                setIsCartOpen(true);
              }}
              className="relative flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[10px] font-semibold text-[#77695f]"
              aria-label={`Open cart, ${cart.reduce((sum, item) => sum + item.qty, 0)} items`}
            >
              <ShoppingCart className="h-5 w-5" />
              <span>Cart</span>
              {cart.length > 0 && (
                <span className="absolute right-1/4 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F66E24] px-1 text-[9px] font-bold text-white">
                  {cart.reduce((sum, item) => sum + item.qty, 0)}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('tracking')}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[10px] font-semibold ${
                activeView === 'tracking' ? 'text-[#C85A20]' : 'text-[#77695f]'
              }`}
              aria-current={activeView === 'tracking' ? 'page' : undefined}
            >
              <Map className="h-5 w-5" />
              <span>Live map</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveView('admin')}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-[10px] font-semibold ${
                activeView === 'admin' ? 'text-[#C85A20]' : 'text-[#77695f]'
              }`}
              aria-current={activeView === 'admin' ? 'page' : undefined}
            >
              <ShieldCheck className="h-5 w-5" />
              <span>Admin</span>
            </button>
          </div>
        </nav>
      )}

      {/* 5. CART DRAWER & WHATSAPP CHECKOUT (ABOVE AI AGENT) */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[70] overflow-hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setIsCartOpen(false)}
          />
          <div className="absolute inset-x-0 bottom-0 top-[env(safe-area-inset-top)] md:inset-y-0 md:left-auto md:right-0 md:w-full md:max-w-md">
            <div className="flex h-full w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl md:rounded-none">
              <div className="flex shrink-0 items-center justify-between bg-[#F66E24] p-4 text-white">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  <h2 className="text-sm font-bold">Your Order Cart</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCartOpen(false)}
                  aria-label="Close cart"
                  className="cursor-pointer rounded-lg px-2 py-1 text-lg font-bold text-white hover:bg-white/15"
                >
                  &times;
                </button>
              </div>

              <div className={`min-h-0 overflow-y-auto p-4 text-xs ${cart.length > 0 ? 'max-h-[24vh] shrink-0 divide-y divide-gray-100' : 'flex-1'}`}>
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
                          <span className="text-[11px] text-[#F66E24] font-semibold">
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
                <>
                  <div className="min-h-0 flex-1 space-y-3 overflow-y-auto border-t border-[#eee4da] bg-[#FBF8F3] p-4 text-xs">
                    <div className="space-y-1">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span className="font-semibold text-gray-900">Rs. {subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Delivery Fee ({manualZoneOverride ? 'manual' : 'nearest'} · {selectedZone})</span>
                      <span className="font-semibold text-gray-900">Rs. {deliveryFee.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between gap-2 text-gray-600">
                      <span className="shrink-0">Shop-to-pin route</span>
                      <span className="text-right">
                        {selectedDestination?.distanceKm?.toFixed(1) || '0.0'} km
                        {selectedDestination?.routeDurationMinutes
                          ? ` · about ${selectedDestination.routeDurationMinutes} min`
                          : ''}
                        {selectedDestination?.routeSource
                          ? ` · ${selectedDestination.routeSource === 'road' ? 'road route' : 'estimate'}`
                          : ''}
                      </span>
                    </div>
                    <p className="text-[10px] leading-relaxed text-gray-500">
                      {selectedDestination?.area || selectedZone} · Fee uses the {selectedZone} rate.
                      {manualZoneOverride ? ' Manual zone override selected.' : ' Automatically matched to the nearest listed pricing zone.'}
                    </p>
                    <div className="flex justify-between text-sm font-bold text-gray-900 pt-1.5 border-t border-gray-200">
                      <span>Total</span>
                      <span className="text-[#F66E24]">Rs. {totalAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between gap-2 text-gray-600">
                      <span>Payment Method</span>
                      <span className="text-right font-semibold text-gray-900">{PAYMENT_METHOD_LABELS[paymentMethod]}</span>
                    </div>
                    {paymentMethod === 'bank_transfer' && paymentReference.trim() && (
                      <div className="flex justify-between gap-2 text-gray-600">
                        <span>Payment Reference</span>
                        <span className="max-w-[65%] break-words text-right font-medium text-gray-900">{paymentReference.trim()}</span>
                      </div>
                    )}
                  </div>

                    <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                      placeholder="Your Full Name"
                      aria-label="Your full name"
                      className="w-full rounded-lg border border-[#e4d8cc] bg-white px-3 py-2 text-[#1A1412] focus:outline-none focus:ring-2 focus:ring-[#F66E24]/30"
                    />
                    <input
                      type="text"
                      value={custPhone}
                      onChange={(e) => setCustPhone(e.target.value)}
                      placeholder="Phone Number (e.g., 0771234567)"
                      aria-label="Phone number"
                      className="w-full rounded-lg border border-[#e4d8cc] bg-white px-3 py-2 text-[#1A1412] focus:outline-none focus:ring-2 focus:ring-[#F66E24]/30"
                    />
                    <DeliveryLocationPicker
                      locations={locations}
                      locationsError={locationsError}
                      onRetryLocations={fetchLocations}
                      zone={selectedZone}
                      manualZoneOverride={manualZoneOverride}
                      onManualZoneOverrideChange={setManualZoneOverride}
                      onZoneChange={setSelectedZone}
                      value={selectedDestination}
                      onChange={setSelectedDestination}
                      streetDetails={custAddress}
                      onStreetDetailsChange={setCustAddress}
                    />
                  </div>
                    <section aria-labelledby="payment-method-heading" className="space-y-2 border-t border-[#e9dfd4] pt-3">
                      <div>
                        <h3 id="payment-method-heading" className="text-sm font-bold text-gray-900">Payment Method</h3>
                        <p className="mt-0.5 text-[10px] text-gray-500">Choose how you would like to pay.</p>
                      </div>
                      <div className="space-y-2">
                        {[
                          { id: 'cod', title: 'Cash on Delivery (COD)', subtitle: 'Pay cash when your order arrives' },
                          { id: 'bank_transfer', title: 'Bank Transfer / Deposit', subtitle: 'Transfer to the demo account details below' },
                          { id: 'card_demo', title: 'Card / Online Payment', subtitle: 'PayHere checkout preview' }
                        ].map(option => (
                          <label
                            key={option.id}
                            className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                              paymentMethod === option.id
                                ? 'border-[#F66E24] bg-orange-50/70 ring-1 ring-[#F66E24]/20'
                                : 'border-gray-200 bg-white hover:border-orange-200'
                            }`}
                          >
                            <input
                              type="radio"
                              name="paymentMethod"
                              value={option.id}
                              checked={paymentMethod === option.id}
                              onChange={() => setPaymentMethod(option.id)}
                              className="mt-0.5 h-4 w-4 accent-[#F66E24]"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-2 text-xs font-bold text-gray-900">
                                {option.title}
                                {option.id === 'card_demo' && (
                                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-800">
                                    Demo Mode
                                  </span>
                                )}
                              </span>
                              <span className="mt-0.5 block text-[10px] leading-relaxed text-gray-600">{option.subtitle}</span>
                            </span>
                          </label>
                        ))}
                      </div>

                      {paymentMethod === 'bank_transfer' && (
                        <div className="space-y-2 rounded-xl border border-dashed border-orange-300 bg-orange-50/60 p-3">
                          <p className="text-[10px] font-bold uppercase tracking-wide text-orange-800">
                            Demo bank details — replace before launch
                          </p>
                          <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px]">
                            <dt className="text-gray-500">Bank</dt><dd className="font-semibold text-gray-800">Demo Bank</dd>
                            <dt className="text-gray-500">Account Name</dt><dd className="font-semibold text-gray-800">Atukorala Bakers & Restaurant</dd>
                            <dt className="text-gray-500">Account No.</dt><dd className="font-semibold text-gray-800">0000000000</dd>
                            <dt className="text-gray-500">Branch</dt><dd className="font-semibold text-gray-800">Kegalle (Demo)</dd>
                          </dl>
                          <label htmlFor="payment-reference" className="block text-[10px] font-semibold text-gray-700">
                            Payment Reference / Slip Note <span className="font-normal text-gray-500">(optional)</span>
                          </label>
                          <input
                            id="payment-reference"
                            type="text"
                            value={paymentReference}
                            onChange={event => setPaymentReference(event.target.value)}
                            maxLength={500}
                            placeholder="e.g. transfer reference or slip note"
                            className="w-full rounded-lg border border-[#e4d8cc] bg-white px-3 py-2 text-xs text-[#1A1412] focus:outline-none focus:ring-2 focus:ring-[#F66E24]/30"
                          />
                        </div>
                      )}

                      {paymentMethod === 'card_demo' && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[10px] leading-relaxed text-amber-900">
                          PayHere integration preview only. No card details are requested and no real charge is made yet. Payment remains pending until a live gateway is configured.
                        </div>
                      )}
                    </section>
                  </div>

                  <div className="grid shrink-0 gap-2 border-t border-[#e9dfd4] bg-white px-4 pb-[calc(0.75rem_+_env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgba(54,36,23,0.07)] md:pb-4">
                    <button
                      onClick={handlePlaceOrder}
                      className="flex w-full cursor-pointer items-center justify-center rounded-xl bg-[#F66E24] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#D95817]"
                    >
                      <span>Confirm & Place Order</span>
                    </button>

                    <button
                      onClick={handlePlaceOrder}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#bfe2cb] bg-[#eff8f1] py-2.5 text-xs font-semibold text-[#176b3a] transition hover:bg-[#e2f2e6]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Order via WhatsApp</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 6. MULTILINGUAL AI AGENT (HIDDEN WHILE CART DRAWER IS OPEN) */}
      {!isCartOpen && <AIChatbot onAddToCart={addToCart} menuItems={menuItems} />}

      {/* 7. FOOTER */}
      <footer className="bg-white border-t border-gray-200 mt-8 py-5 text-center text-xs text-gray-500">
        <p className="font-semibold text-gray-800">Atukorala Bakery & Restaurant • Established 1926</p>
        <p className="text-[11px] text-gray-400 mt-0.5">Kegalle District Delivery Service • Sabaragamuwa Province, Sri Lanka</p>
      </footer>
    </div>
  );
}