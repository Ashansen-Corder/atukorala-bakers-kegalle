import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Bike, Clock3, MapPin, Sparkles, Star } from 'lucide-react';
import DeliveryLocationPicker from './DeliveryLocationPicker';

const entrance = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 }
};

export default function RestaurantHero({
  onOrderNow,
  onChat,
  selectedZone,
  onZoneChange,
  deliveryFees,
  address,
  onAddressChange,
  showLocationPicker,
  onToggleLocationPicker,
  isCartOpen,
  locations,
  locationsError,
  onRetryLocations,
  manualZoneOverride,
  onManualZoneOverrideChange,
  selectedDestination,
  onDestinationChange
}) {
  const shouldReduceMotion = useReducedMotion();
  const fadeUp = shouldReduceMotion ? {} : { hidden: entrance.hidden, visible: entrance.visible };
  const stagger = shouldReduceMotion
    ? {}
    : { hidden: {}, visible: { transition: { staggerChildren: 0.12, delayChildren: 0.08 } } };

  return (
    <section className="hero-mesh relative isolate overflow-hidden border-b border-[#e9dfd4]">
      <div className="pointer-events-none absolute left-[48%] top-1/2 -z-10 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(246,110,36,0.13)_0%,rgba(246,110,36,0.04)_45%,transparent_72%)]" />
      <div className="mx-auto grid min-h-[calc(100svh_-_4.25rem)] w-full max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1.03fr_0.97fr] lg:gap-8 lg:px-10 lg:py-16">
        <motion.div
          className="relative z-10 mx-auto w-full max-w-xl lg:mx-0"
          variants={stagger}
          initial="hidden"
          animate="visible"
        >
          <motion.div
            variants={fadeUp}
            className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#F66E24]/25 bg-white/75 px-4 py-2 shadow-sm backdrop-blur"
          >
            <span className="h-2 w-2 rounded-full bg-[#F66E24] shadow-[0_0_0_4px_rgba(246,110,36,0.12)]" />
            <span className="text-[11px] font-bold tracking-wide text-[#70452f] sm:text-xs">
              Kegalle Main Branch <span className="px-1 text-[#F66E24]">•</span> Est. 1926
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="max-w-2xl font-[Poppins] text-[2.7rem] font-bold leading-[1.12] tracking-[-0.055em] text-[#120F0E] sm:text-5xl lg:text-[3.55rem] xl:text-[4rem]"
          >
            Freshly Baked Daily.
            <br />
            <span className="text-[#F66E24]">Delivered Hot</span> to Your Door.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-5 max-w-lg text-sm leading-7 text-[#5C5552] sm:text-base"
          >
            Discover time-honoured bakery craft, savoury short eats and comforting Sri Lankan
            favourites—made fresh and brought to you with Kegalle Express, every day from 6:00 AM
            to 9:00 PM.
          </motion.p>

          <motion.div variants={fadeUp} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onOrderNow}
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#F66E24] px-7 py-3 text-sm font-bold text-white shadow-[0_12px_24px_-12px_rgba(246,110,36,0.8)] transition duration-200 hover:scale-[1.03] hover:bg-[#e85e18] hover:shadow-[0_16px_30px_-12px_rgba(246,110,36,0.75)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F66E24]"
            >
              Order Now
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={onChat}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#d9c9bb] bg-white/75 px-6 py-3 text-sm font-bold text-[#2c2521] transition hover:border-[#F66E24]/50 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F66E24]"
            >
              <Sparkles className="h-4 w-4 text-[#F66E24]" />
              Chat with AI Assistant
            </button>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-6 grid max-w-xl grid-cols-1 gap-2 rounded-2xl border border-[#eadfd5] bg-white/65 p-2.5 shadow-sm backdrop-blur sm:grid-cols-[auto_1fr_auto] sm:items-center"
          >
            <label className="flex items-center gap-2 rounded-xl bg-[#FBF8F3] px-3 py-2.5 text-xs font-semibold text-[#5C5552] sm:bg-transparent">
              <MapPin className="h-4 w-4 shrink-0 text-[#F66E24]" />
              <span className="sr-only">Select delivery zone</span>
              <select
                value={selectedZone}
                onChange={(event) => onZoneChange(event.target.value)}
                aria-label="Select Kegalle delivery zone"
                className="min-w-0 flex-1 cursor-pointer bg-transparent text-xs font-bold text-[#120F0E] outline-none"
              >
                {Object.keys(deliveryFees).map((zone) => (
                  <option key={zone} value={zone}>
                    {zone} (Rs. {deliveryFees[zone]})
                  </option>
                ))}
              </select>
            </label>
            <input
              type="text"
              value={address}
              onChange={(event) => onAddressChange(event.target.value)}
              placeholder="Your delivery address"
              aria-label="Delivery address"
              className="min-w-0 rounded-xl px-3 py-2.5 text-xs text-[#120F0E] placeholder:text-[#95877d] focus:outline-none sm:border-l sm:border-[#eee4da]"
            />
            <button
              type="button"
              onClick={onToggleLocationPicker}
              aria-expanded={showLocationPicker}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#eadfd5] bg-white px-3 py-2.5 text-[11px] font-bold text-[#70452f] transition hover:border-[#F66E24]/40"
            >
              <MapPin className="h-3.5 w-3.5 text-[#F66E24]" />
              {showLocationPicker ? 'Close map' : 'Set on map'}
            </button>
          </motion.div>

          {showLocationPicker && !isCartOpen && (
            <div className="mt-3 rounded-2xl border border-[#e8d9cb] bg-white p-3 shadow-lg sm:p-4">
              <DeliveryLocationPicker
                locations={locations}
                locationsError={locationsError}
                onRetryLocations={onRetryLocations}
                zone={selectedZone}
                manualZoneOverride={manualZoneOverride}
                onManualZoneOverrideChange={onManualZoneOverrideChange}
                onZoneChange={onZoneChange}
                value={selectedDestination}
                onChange={onDestinationChange}
                streetDetails={address}
                onStreetDetailsChange={onAddressChange}
              />
            </div>
          )}

          <motion.div
            variants={fadeUp}
            className="mt-8 grid max-w-xl grid-cols-3 divide-x divide-[#e7d9cd] border-t border-[#e7d9cd] pt-5"
          >
            <div className="pr-3 sm:pr-5">
              <p className="font-[Poppins] text-sm font-bold tracking-tight text-[#120F0E] sm:text-base">
                100+ Years
              </p>
              <p className="mt-1 text-[10px] leading-4 text-[#766c66] sm:text-xs">of heritage</p>
            </div>
            <div className="px-3 sm:px-5">
              <p className="font-[Poppins] text-sm font-bold tracking-tight text-[#120F0E] sm:text-base">
                6 AM – 9 PM
              </p>
              <p className="mt-1 text-[10px] leading-4 text-[#766c66] sm:text-xs">open daily</p>
            </div>
            <div className="pl-3 sm:pl-5">
              <p className="font-[Poppins] text-sm font-bold tracking-tight text-[#120F0E] sm:text-base">
                Kegalle Express
              </p>
              <p className="mt-1 text-[10px] leading-4 text-[#766c66] sm:text-xs">fast local delivery</p>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          className="relative mx-auto flex w-full max-w-[570px] items-center justify-center px-2 py-8 sm:px-8 lg:py-4"
          initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
        >
          <div className="pointer-events-none absolute inset-[8%] rounded-full bg-[#f7c49c]/40 blur-3xl" />
          <div className="relative aspect-square w-full max-w-[500px] rounded-[36%_64%_57%_43%/43%_42%_58%_57%] border-[10px] border-white/80 bg-white p-2 shadow-[0_35px_80px_-35px_rgba(62,38,23,0.36)] sm:border-[14px]">
            <img
              src="/images/rice_and_curry%20(1).jpg"
              alt="Fresh Sri Lankan rice and curry platter from Atukorala Bakers"
              className="h-full w-full rounded-[inherit] object-cover object-center"
              fetchPriority="high"
            />
            <div className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-tr from-[#2b170d]/10 via-transparent to-white/10" />
          </div>

          <motion.div
            className="absolute right-0 top-[8%] z-10 flex items-center gap-2.5 rounded-2xl border border-white/70 bg-white/85 px-3.5 py-3 shadow-[0_16px_40px_-20px_rgba(40,28,21,0.35)] backdrop-blur-md sm:right-2 sm:px-4"
            animate={shouldReduceMotion ? undefined : { y: [0, -7, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf7ed] text-[#21884a]">
              <Bike className="h-[18px] w-[18px]" />
              <span className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#32b66a]">
                <span className="absolute inset-0 animate-ping rounded-full bg-[#32b66a]/60 motion-reduce:animate-none" />
              </span>
            </span>
            <span>
              <span className="block text-[11px] font-extrabold text-[#211a16] sm:text-xs">Kegalle Express</span>
              <span className="mt-0.5 block text-[10px] font-semibold text-[#528361]">Active now</span>
            </span>
          </motion.div>

          <motion.div
            className="absolute bottom-[18%] left-0 z-10 flex items-center gap-2 rounded-full border border-white/70 bg-white/90 px-3.5 py-2.5 shadow-[0_14px_36px_-18px_rgba(40,28,21,0.4)] backdrop-blur-md sm:left-1 sm:px-4"
            animate={shouldReduceMotion ? undefined : { y: [0, 6, 0] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#fff4e9]">
              <Star className="h-4 w-4 fill-[#F2A62B] text-[#F2A62B]" />
            </span>
            <span className="text-xs font-extrabold text-[#211a16]">4.9</span>
            <span className="text-[10px] font-semibold text-[#756a63] sm:text-[11px]">Loved by Kegalle</span>
          </motion.div>

          <motion.button
            type="button"
            onClick={onOrderNow}
            className="absolute bottom-[5%] right-0 z-10 flex items-center gap-3 rounded-2xl border border-white/70 bg-white/90 p-3 text-left shadow-[0_16px_40px_-20px_rgba(40,28,21,0.4)] backdrop-blur-md transition hover:bg-white sm:right-1 sm:p-3.5"
            animate={shouldReduceMotion ? undefined : { y: [0, -5, 0] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            aria-label="Browse fresh roast paan and the full menu"
          >
            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-[#f8eee4]">
              <img src="/images/bread.jpg" alt="" className="h-full w-full object-cover" />
            </span>
            <span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.12em] text-[#a46a45]">Fresh from the oven</span>
              <span className="mt-0.5 block text-xs font-extrabold text-[#211a16]">Roast Paan</span>
            </span>
            <span className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-[#F66E24] text-white">
              <ArrowRight className="h-4 w-4" />
            </span>
          </motion.button>

          <div className="absolute -bottom-1 right-[20%] hidden items-center gap-1.5 text-[11px] font-semibold text-[#74665c] sm:flex">
            <Clock3 className="h-3.5 w-3.5 text-[#F66E24]" />
            Baked fresh, served with care
          </div>
        </motion.div>
      </div>
    </section>
  );
}
