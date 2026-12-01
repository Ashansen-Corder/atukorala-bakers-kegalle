import React, { useEffect, useRef } from 'react';
import deliveryBoyData from '../assets/delivery-boy.json';

/**
 * Kegalle Express Commercial Delivery Boy / Bike Lottie Animation
 * - Renders the official delivery-boy.json Lottie animation vector
 * - 100% vector SVG rendering with transparent background
 * - Supports custom size, speed, className, and smooth infinite loop
 * - Fully responsive, cleanly cleans up on unmount
 */
export default function KegalleExpressBikeAnimation({
  size = 68,
  className = '',
  speed = 1,
  showLabel = false,
}) {
  const containerRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const initLottie = () => {
      if (!containerRef.current || !window.lottie || !isMounted) return;

      // Clean up previous instance if any
      if (animRef.current) {
        animRef.current.destroy();
      }

      try {
        animRef.current = window.lottie.loadAnimation({
          container: containerRef.current,
          renderer: 'svg',
          loop: true,
          autoplay: true,
          animationData: deliveryBoyData,
          rendererSettings: {
            preserveAspectRatio: 'xMidYMid meet',
            clearCanvas: true,
            progressiveLoad: true,
          },
        });

        if (speed !== 1 && animRef.current) {
          animRef.current.setSpeed(speed);
        }
      } catch (err) {
        console.error('Failed to load Lottie animation:', err);
      }
    };

    if (typeof window !== 'undefined' && window.lottie) {
      initLottie();
    } else if (typeof window !== 'undefined') {
      // Check if script tag is already in DOM
      let script = document.querySelector('script[src="/lottie.min.js"]');
      if (!script) {
        script = document.createElement('script');
        script.src = '/lottie.min.js';
        script.async = true;
        document.head.appendChild(script);
      }
      const onLoad = () => {
        if (isMounted) initLottie();
      };
      script.addEventListener('load', onLoad);
      return () => {
        isMounted = false;
        script.removeEventListener('load', onLoad);
        if (animRef.current) {
          animRef.current.destroy();
          animRef.current = null;
        }
      };
    }

    return () => {
      isMounted = false;
      if (animRef.current) {
        animRef.current.destroy();
        animRef.current = null;
      }
    };
  }, [speed]);

  return (
    <div className={`relative inline-flex flex-col items-center justify-center select-none ${className}`}>
      {/* Lottie Animation Container maintaining aspect ratio & dimensions */}
      <div
        ref={containerRef}
        style={{
          width: size,
          height: size,
        }}
        className="flex items-center justify-center overflow-hidden pointer-events-none drop-shadow-sm"
      />

      {showLabel && (
        <div className="text-center mt-1">
          <span className="text-[10px] font-bold tracking-wider uppercase text-gray-900 block">Kegalle Express</span>
          <span className="text-[9px] text-[#F06225] font-semibold">Daily: 6.00 AM - 9.00 PM</span>
        </div>
      )}
    </div>
  );
}
