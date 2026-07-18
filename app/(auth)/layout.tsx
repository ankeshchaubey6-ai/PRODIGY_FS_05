"use client";

import {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import {
  motion,
  AnimatePresence,
  useInView,
  useAnimation,
  useMotionValue,
  useSpring,
  type Variants,
} from "framer-motion";
import { cn } from "@/lib/utils";

/* ===================================================================
   Types & Interfaces
   =================================================================== */

interface AuthLayoutClientProps {
  children: ReactNode;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  targetAlpha: number;
}

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  avatar: string;
}

interface Feature {
  icon: ReactNode;
  title: string;
  description: string;
}

interface StatItem {
  value: number;
  suffix: string;
  label: string;
}

/* ===================================================================
   Hooks
   =================================================================== */

/**
 * Tracks mouse position relative to the viewport.
 * Throttled via requestAnimationFrame for performance.
 */
const useMousePosition = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let rafId: number;
    const handleMouseMove = (e: MouseEvent) => {
      rafId = requestAnimationFrame(() => {
        setPosition({ x: e.clientX, y: e.clientY });
      });
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return position;
};

/**
 * Animated count‑up hook using requestAnimationFrame.
 * Starts when element enters viewport (if startOnView is true).
 */
const useCountUp = (
  end: number,
  duration: number = 2000,
  startOnView: boolean = true
) => {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  const animate = useCallback(() => {
    const startTime = performance.now();
    const step = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutExpo
      const eased = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(eased * end));
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setCount(end);
      }
    };
    requestAnimationFrame(step);
  }, [end, duration]);

  useEffect(() => {
    if (!startOnView) {
      animate();
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          animate();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [animate, startOnView]);

  return { count, ref };
};

/**
 * Typewriter effect for a single string.
 * Returns the displayed text and a blinking cursor boolean.
 */
const useTypewriter = (text: string, speed: number = 50) => {
  const [displayed, setDisplayed] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const indexRef = useRef(0);

  useEffect(() => {
    indexRef.current = 0;
    setDisplayed("");
    setIsComplete(false);

    const interval = setInterval(() => {
      setDisplayed((prev) => {
        const next = text.slice(0, prev.length + 1);
        if (next.length === text.length) {
          clearInterval(interval);
          setIsComplete(true);
          return next;
        }
        return next;
      });
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return { displayed, isComplete };
};

/**
 * Manages the canvas particle network.
 * Attaches to a canvas ref and draws floating particles connected by lines.
 * Includes mouse attraction for an interactive feel.
 */
const useParticleCanvas = (
  canvasRef: React.RefObject<HTMLCanvasElement>,
  mousePosition: { x: number; y: number }
) => {
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number>(0);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  const PARTICLE_COUNT = 120;
  const CONNECTION_DISTANCE = 100;
  const MOUSE_RADIUS = 150;
  const MOUSE_FORCE = 0.03;

  // Colour palette
  const colors = [
    "rgba(99, 102, 241, 0.8)",  // indigo
    "rgba(168, 85, 247, 0.7)",  // purple
    "rgba(236, 72, 153, 0.6)",  // pink
    "rgba(59, 130, 246, 0.65)", // blue
  ];

  const initParticles = useCallback(
    (width: number, height: number) => {
      const particles: Particle[] = [];
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          radius: Math.random() * 2.5 + 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 0.3 + Math.random() * 0.4,
          targetAlpha: 0.3 + Math.random() * 0.4,
        });
      }
      particlesRef.current = particles;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [PARTICLE_COUNT]
  );

  const animateParticles = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = contextRef.current;
    if (!canvas || !ctx) return;

    const { width, height } = canvas;
    const particles = particlesRef.current;
    const mouse = mousePosition;

    ctx.clearRect(0, 0, width, height);

    // Update and draw particles
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Mouse attraction
      const dx = mouse.x - p.x;
      const dy = mouse.y - p.y;
      const distToMouse = Math.sqrt(dx * dx + dy * dy);

      if (distToMouse < MOUSE_RADIUS && distToMouse > 0) {
        const force = (MOUSE_RADIUS - distToMouse) / MOUSE_RADIUS;
        const angle = Math.atan2(dy, dx);
        p.vx += Math.cos(angle) * force * MOUSE_FORCE;
        p.vy += Math.sin(angle) * force * MOUSE_FORCE;
      }

      // Add subtle randomness (Brownian motion)
      p.vx += (Math.random() - 0.5) * 0.03;
      p.vy += (Math.random() - 0.5) * 0.03;

      // Damping
      p.vx *= 0.99;
      p.vy *= 0.99;

      p.x += p.vx;
      p.y += p.vy;

      // Wrap around edges
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10;
      if (p.y > height + 10) p.y = -10;

      // Smooth alpha transition
      p.alpha += (p.targetAlpha - p.alpha) * 0.02;

      // Draw particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color.replace(/[\d\.]+\)$/g, `${p.alpha})`);
      ctx.fill();
    }

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i];
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONNECTION_DISTANCE) {
          const opacity = 1 - dist / CONNECTION_DISTANCE;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.08})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    animationFrameRef.current = requestAnimationFrame(animateParticles);
  }, [canvasRef, mousePosition]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    contextRef.current = ctx;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const { width, height } = parent.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
      initParticles(width, height);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    animateParticles();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [canvasRef, animateParticles, initParticles]);
};

/* ===================================================================
   SVG Icons (presentational, production‑ready)
   =================================================================== */

const LogoIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="text-white"
    aria-hidden="true"
  >
    <path
      d="M12 2L2 7L12 12L22 7L12 2Z"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2 17L12 22L22 17"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M2 12L12 17L22 12"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const UsersIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const ZapIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const ShieldIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const HeartIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const GlobeIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

const MessageCircleIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
);

/* ===================================================================
   Data
   =================================================================== */

const testimonials: Testimonial[] = [
  {
    quote:
      "SMP has completely changed how I share my work. The community here is incredibly supportive and engaged.",
    name: "Priya Sharma",
    role: "Full-stack Engineer",
    avatar: "P",
  },
  {
    quote:
      "The real-time collaboration features are a game changer. I've never felt more connected to my peers.",
    name: "Marcus Chen",
    role: "Product Designer",
    avatar: "M",
  },
  {
    quote:
      "Finally a platform that respects creators. The tools are powerful yet simple, and the feedback is instant.",
    name: "Elena Rodriguez",
    role: "Indie Developer",
    avatar: "E",
  },
  {
    quote:
      "SMP helped me grow my audience from zero to 50K in just six months. The discoverability is unmatched.",
    name: "David Kim",
    role: "Content Creator",
    avatar: "D",
  },
];

const features: Feature[] = [
  {
    icon: <UsersIcon />,
    title: "Global Community",
    description: "Connect with millions of creators and builders from every corner of the world.",
  },
  {
    icon: <ZapIcon />,
    title: "Real-time Sharing",
    description: "Share your work instantly and get live feedback as it happens.",
  },
  {
    icon: <ShieldIcon />,
    title: "Enterprise Security",
    description: "Your data and IP are protected with state‑of‑the‑art encryption.",
  },
  {
    icon: <HeartIcon />,
    title: "Supportive Network",
    description: "Join a culture of constructive feedback and genuine encouragement.",
  },
  {
    icon: <GlobeIcon />,
    title: "Multilingual",
    description: "Break language barriers with built‑in translation and localisation.",
  },
  {
    icon: <MessageCircleIcon />,
    title: "Direct Messaging",
    description: "Collaborate privately with encrypted one‑to‑one and group chats.",
  },
];

const statsData: StatItem[] = [
  { value: 50000, suffix: "+", label: "Creators" },
  { value: 2000000, suffix: "+", label: "Posts" },
  { value: 99, suffix: "%", label: "Uptime" },
];

/* ===================================================================
   Subcomponents
   =================================================================== */

/**
 * Animated counter display.
 */
const StatCounter = ({ value, suffix, label }: StatItem) => {
  const { count, ref } = useCountUp(value, 2500, true);
  return (
    <motion.div
      ref={ref}
      className="text-center"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <p className="text-2xl md:text-3xl font-bold text-white tabular-nums">
        {count}
        {suffix}
      </p>
      <p className="text-zinc-400 text-sm">{label}</p>
    </motion.div>
  );
};

/**
 * Auto‑rotating testimonial carousel.
 */
const TestimonialCarousel = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const resetInterval = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    }, 6000);
  }, []);

  useEffect(() => {
    resetInterval();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [resetInterval]);

  return (
    <div className="border border-white/10 rounded-2xl p-6 bg-white/5 backdrop-blur-sm max-w-sm">
      <div className="relative overflow-hidden min-h-[140px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0"
          >
            <p className="text-zinc-300 text-sm leading-relaxed mb-4">
              &ldquo;{testimonials[activeIndex].quote}&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-brand-gradient flex items-center justify-center">
                <span className="text-white text-xs font-bold">
                  {testimonials[activeIndex].avatar}
                </span>
              </div>
              <div>
                <p className="text-white text-sm font-medium">
                  {testimonials[activeIndex].name}
                </p>
                <p className="text-zinc-500 text-xs">
                  {testimonials[activeIndex].role}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pagination dots */}
      <div className="flex justify-center gap-2 mt-4">
        {testimonials.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              setActiveIndex(idx);
              resetInterval();
            }}
            className={cn(
              "w-2 h-2 rounded-full transition-all duration-300",
              idx === activeIndex
                ? "bg-white w-4"
                : "bg-white/30 hover:bg-white/50"
            )}
            aria-label={`Go to testimonial ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

/**
 * Particle background canvas.
 */
const ParticleCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mousePos = useMousePosition();
  useParticleCanvas(canvasRef, mousePos);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
    />
  );
};

/* ===================================================================
   Main Component: AuthLayoutClient
   =================================================================== */

export default function AuthLayoutClient({ children }: AuthLayoutClientProps) {
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const { displayed: heroText, isComplete: heroComplete } = useTypewriter(
    "Connect.\nShare.\nInspire.",
    60
  );

  // Parallax values for mouse‑driven movement on the left panel
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 25, stiffness: 150 };
  const orbX = useSpring(mouseX, springConfig);
  const orbY = useSpring(mouseY, springConfig);
  const contentX = useSpring(mouseX, { damping: 35, stiffness: 80 });
  const contentY = useSpring(mouseY, { damping: 35, stiffness: 80 });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = leftPanelRef.current?.getBoundingClientRect();
      if (!rect) return;
      // Normalise to -0.5 .. 0.5
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      mouseX.set(x * 20); // 20px max shift
      mouseY.set(y * 20);
    },
    [mouseX, mouseY]
  );

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
  }, [mouseX, mouseY]);

  // Animation variants for staggered children
  const fadeInUp: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] },
    },
  };

  const staggerContainer: Variants = {
    hidden: { opacity: 1 },
    visible: {
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3,
      },
    },
  };

  return (
    <div className="min-h-screen flex">
      {/* =============================================
          Left Panel – Immersive Branding Experience
          ============================================= */}
      <div
        ref={leftPanelRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#0a0a0f] select-none"
      >
        {/* Particle network */}
        <ParticleCanvas />

        {/* Gradient orbs that follow mouse */}
        <motion.div
          className="absolute top-[-15%] left-[-5%] w-[700px] h-[700px] rounded-full bg-brand-500/25 blur-[140px] pointer-events-none"
          style={{ x: orbX, y: orbY }}
          aria-hidden="true"
        />
        <motion.div
          className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-purple-600/20 blur-[130px] pointer-events-none"
          style={{ x: orbX, y: orbY }}
          aria-hidden="true"
        />
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] rounded-full bg-pink-600/10 blur-[100px] pointer-events-none" />

        {/* Subtle grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* Content wrapper with parallax */}
        <motion.div
          className="relative z-10 flex flex-col justify-between p-12 w-full h-full"
          style={{ x: contentX, y: contentY }}
        >
          {/* Logo & Brand */}
          <motion.div
            className="flex items-center gap-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="w-10 h-10 rounded-xl bg-brand-gradient flex items-center justify-center shadow-lg shadow-brand-500/20">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="text-white font-semibold text-2xl tracking-tight">
              SMP
            </span>
          </motion.div>

          {/* Hero Section */}
          <motion.div
            className="space-y-6"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            <motion.h1
              variants={fadeInUp}
              className="text-5xl xl:text-6xl font-bold text-white leading-tight tracking-tight"
            >
              <span className="whitespace-pre-line">
                {heroText}
                <motion.span
                  animate={{ opacity: heroComplete ? [1, 0] : 1 }}
                  transition={{
                    repeat: heroComplete ? Infinity : 0,
                    duration: 0.8,
                    repeatType: "reverse",
                  }}
                  className="text-brand-400"
                >
                  |
                </motion.span>
              </span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-zinc-400 text-lg leading-relaxed max-w-sm"
            >
              Join a community of creators, builders, and thinkers. Share your
              journey and discover what others are building.
            </motion.p>

            {/* Feature Grid */}
            <motion.div
              variants={fadeInUp}
              className="grid grid-cols-2 gap-4 max-w-lg mt-8"
            >
              {features.map((feature, idx) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05, duration: 0.4 }}
                  className="flex gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors duration-300 group cursor-default"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-brand-400 group-hover:bg-brand-500/20 group-hover:text-brand-300 transition-all shrink-0">
                    {feature.icon}
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">
                      {feature.title}
                    </p>
                    <p className="text-zinc-500 text-xs mt-0.5 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Testimonial */}
            <motion.div variants={fadeInUp}>
              <TestimonialCarousel />
            </motion.div>
          </motion.div>

          {/* Stats & Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="space-y-6"
          >
            <div className="flex gap-8">
              {statsData.map((stat) => (
                <StatCounter key={stat.label} {...stat} />
              ))}
            </div>

            <p className="text-zinc-600 text-xs">
              © {new Date().getFullYear()} SMP. All rights reserved.
            </p>
          </motion.div>
        </motion.div>

        {/* Decorative curved border on the right edge */}
        <div className="absolute right-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent" />
      </div>

      {/* =============================================
          Right Panel – Authentication Form Container
          ============================================= */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-background relative overflow-hidden">
        {/* Background subtle pattern */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="w-full max-w-md relative z-10">
          {/* Mobile logo (visible below lg) */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl bg-brand-gradient flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="font-semibold text-lg">SMP</span>
          </div>

          {/* Auth content container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative max-h-[calc(100vh-2rem)] overflow-y-auto rounded-[28px] border border-white/10 bg-[#0a0a0f] p-4 shadow-[0_20px_80px_-30px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-6"
          >
            <div className="absolute inset-0 pointer-events-none rounded-[28px] bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.16),_transparent_42%),radial-gradient(circle_at_bottom_right,_rgba(236,72,153,0.14),_transparent_45%)]" />

            {/* Content (the actual auth form passed as children) */}
            <div className="relative z-10">{children}</div>
          </motion.div>

          {/* Additional links */}
          <p className="text-center text-xs text-zinc-500 mt-6">
            By continuing, you agree to our{" "}
            <a href="#" className="underline hover:text-zinc-300 transition-colors">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="underline hover:text-zinc-300 transition-colors">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}