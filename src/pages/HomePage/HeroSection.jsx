// src/components/HeroSection.js
import React, { useState, useEffect } from "react";
import axios from "axios";

import { API_BASE_URL } from '../../config/api';
const HeroSection = ({ onShopNowClick }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const fetchSlides = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/slides`);
        setSlides(response.data);
        setLoading(false);
      } catch (err) {
        setError(err);
        setLoading(false);
      }
    };
    fetchSlides();
  }, []);

  // Auto slide
  useEffect(() => {
    if (slides.length === 0 || isPaused) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000); // Chuyển slide mỗi 5 giây

    return () => clearInterval(interval);
  }, [slides.length, isPaused]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) =>
      prev === 0 ? slides.length - 1 : prev - 1
    );
  };

  if (loading) {
    return <div>Loading slides...</div>;
  }

  if (error) {
    return <div>Error loading slides: {error.message}</div>;
  }

  if (slides.length === 0) {
    return <div>No slides available.</div>;
  }

  return (
    <section
      className="relative w-full h-screen overflow-hidden bg-black"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Slides */}
      <div
        className="relative w-full h-full flex transition-transform duration-1000 ease-out"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {slides.map((slide, idx) => (
          <article key={idx} className="w-full h-full flex-shrink-0 relative">
            <img
              src={slide.imgUrl?.startsWith('http') ? slide.imgUrl : `${API_BASE_URL}${slide.imgUrl}`}
              alt={slide.title || `Slide ${idx + 1}`}
              className="w-full h-full object-contain"
            />
            {idx === currentSlide && (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-black/20 via-transparent to-black/40">
                <div className="text-center text-white px-6 max-w-4xl">
                  <p className="text-xs md:text-sm font-light tracking-[0.3em] uppercase mb-6 animate-fade-in-up opacity-0 animation-delay-200">
                    New Collection
                  </p>
                  <h1 className="text-5xl md:text-7xl lg:text-8xl font-light tracking-tight mb-8 leading-none animate-fade-in-up opacity-0 animation-delay-400">
                    {slide.title}
                  </h1>
                  <button
                    onClick={onShopNowClick}
                    className="group relative inline-flex items-center gap-3 px-10 py-4 bg-white text-black text-sm font-medium tracking-wider uppercase overflow-hidden transition-all duration-300 hover:gap-5 animate-fade-in-up opacity-0 animation-delay-600"
                  >
                    <span className="relative z-10">Khám phá ngay</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 relative z-10 transition-transform duration-300 group-hover:translate-x-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17 8l4 4m0 0l-4 4m4-4H3"
                      />
                    </svg>
                    <div className="absolute inset-0 bg-black transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
                  </button>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Navigation Buttons */}
      <button
        onClick={prevSlide}
        className="absolute left-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 flex items-center justify-center border border-white/30 text-white backdrop-blur-sm hover:bg-white/20 transition-all duration-300"
        aria-label="Previous slide"
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-6 top-1/2 -translate-y-1/2 z-20 w-12 h-12 flex items-center justify-center border border-white/30 text-white backdrop-blur-sm hover:bg-white/20 transition-all duration-300"
        aria-label="Next slide"
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentSlide(idx)}
            className={`h-0.5 transition-all duration-300 ${
              idx === currentSlide ? "w-12 bg-white" : "w-6 bg-white/50 hover:bg-white/70"
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>

      {/* Scroll Down Indicator */}
      <div className="absolute bottom-8 right-8 z-20 flex flex-col items-center gap-2 text-white/70 animate-bounce-slow">
        <span className="text-xs font-light tracking-wider uppercase hidden md:block">Scroll</span>
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>

      <style>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }

        .animation-delay-200 {
          animation-delay: 0.2s;
        }

        .animation-delay-400 {
          animation-delay: 0.4s;
        }

        .animation-delay-600 {
          animation-delay: 0.6s;
        }

        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
};

export default HeroSection;