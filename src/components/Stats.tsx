import { useEffect, useState, useRef } from 'react';
import { useScrollAnimation } from '../hooks/useScrollAnimation';
import { brandConfig } from '../utils/brandConfig';

export default function Stats() {
  const header = useScrollAnimation();

  const stats = [
    { value: 250, suffix: 'B+', label: 'Creator Economy by 2027', showDollar: true },
    { value: 60, suffix: ' sec', label: 'Average Generation Time', showDollar: false },
    { value: 83, suffix: '-91%', label: 'Gross Margins Per Video', showDollar: false },
    { value: 5, suffix: '+', label: 'Unique Roast Styles', showDollar: false },
  ];

  return (
    <section className="py-20 lg:py-32 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div ref={header.ref as any} className={`fade-in-up ${header.isVisible ? 'visible' : ''} text-center mb-16`}>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl lg:text-6xl">
            Built for the Creator Economy
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-x-8 sm:gap-y-12 lg:gap-x-16 lg:gap-y-16">
          {stats.map((stat, index) => (
            <StatCard key={index} {...stat} delay={index * 100} />
          ))}
        </div>

        <div className={`fade-in-up ${header.isVisible ? 'visible' : ''} text-center mt-16`}>
          <p className="text-gray-400 text-sm sm:text-base">{brandConfig.socialProof}</p>
          <p className="text-gray-500 text-xs sm:text-sm mt-2">{brandConfig.trustLine}</p>
        </div>
      </div>
    </section>
  );
}

function StatCard({ value, suffix, label, showDollar, delay }: { value: number; suffix: string; label: string; showDollar: boolean; delay: number }) {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const hasAnimated = useRef(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          setTimeout(() => {
            setIsVisible(true);

            const duration = 2000;
            const steps = 60;
            const increment = value / steps;
            const stepDuration = duration / steps;
            let currentStep = 0;

            const timer = setInterval(() => {
              currentStep++;
              if (currentStep >= steps) {
                setCount(value);
                clearInterval(timer);
              } else {
                setCount(Math.floor(increment * currentStep));
              }
            }, stepDuration);
          }, delay);
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [value, delay]);

  return (
    <div ref={ref} className={`fade-in-up ${isVisible ? 'visible' : ''} text-center`}>
      <div className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-gradient mb-2 lg:mb-3">
        {showDollar ? '$' : ''}{count}{suffix}
      </div>
      <p className="text-gray-400 text-xs sm:text-sm lg:text-base leading-tight">{label}</p>
    </div>
  );
}
