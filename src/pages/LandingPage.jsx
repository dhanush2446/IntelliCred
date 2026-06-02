import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  Shield,
  ArrowRight,
  Sparkles,
  FileSearch,
  BarChart3,
  Zap,
  Globe,
  Lock,
  ChevronDown,
  CheckCircle2,
  TrendingUp,
  FileText,
  Brain,
  Layers,
  Star,
} from "lucide-react";

/* ─── Floating Particle Background ─── */
function ParticleField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationId;
    let particles = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.speedY = (Math.random() - 0.5) * 0.3;
        this.opacity = Math.random() * 0.5 + 0.1;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
        if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(196, 168, 110, ${this.opacity})`;
        ctx.fill();
      }
    }

    for (let i = 0; i < 80; i++) particles.push(new Particle());

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => { p.update(); p.draw(); });

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(196, 168, 110, ${0.06 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      animationId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
}

/* ─── Animated Counter ─── */
function AnimatedNumber({ target, suffix = "", duration = 2000 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          let start = 0;
          const step = target / (duration / 16);
          const timer = setInterval(() => {
            start += step;
            if (start >= target) { setCount(target); clearInterval(timer); }
            else setCount(Math.floor(start));
          }, 16);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

/* ─── Feature Card ─── */
function FeatureCard({ icon: Icon, title, description, gradient, delay }) {
  return (
    <div
      className="group relative rounded-3xl p-[1px] overflow-hidden transition-all duration-500 hover:scale-[1.03]"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Animated border gradient */}
      <div className={cn(
        "absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500",
        gradient
      )} />
      <div className="relative bg-[#0c1222]/90 backdrop-blur-xl rounded-3xl p-8 h-full border border-white/[0.06] group-hover:border-transparent transition-all duration-500">
        <div className={cn(
          "w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3",
          gradient
        )}>
          <Icon className="w-7 h-7 text-white" />
        </div>
        <h3 className="text-xl font-bold text-white mb-3 tracking-tight">{title}</h3>
        <p className="text-[15px] text-slate-400 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

/* ─── Process Step ─── */
function ProcessStep({ number, title, description, icon: Icon }) {
  return (
    <div className="relative flex items-start gap-6 group">
      <div className="flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-xl shadow-amber-500/20 group-hover:shadow-amber-500/40 transition-all duration-500 group-hover:scale-110">
          <Icon className="w-7 h-7 text-white" />
        </div>
        <div className="w-[2px] h-full bg-gradient-to-b from-amber-500/30 to-transparent mt-4 hidden lg:block" />
      </div>
      <div className="pb-12">
        <span className="text-xs font-bold text-amber-500/60 uppercase tracking-[0.2em] mb-2 block">Step {number}</span>
        <h4 className="text-xl font-bold text-white mb-2">{title}</h4>
        <p className="text-slate-400 leading-relaxed max-w-md">{description}</p>
      </div>
    </div>
  );
}

/* ─── MAIN LANDING PAGE ─── */
export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#060a14] text-white overflow-x-hidden">
      <ParticleField />

      {/* ═══════════════ NAVBAR ═══════════════ */}
      <nav className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        scrollY > 50
          ? "bg-[#060a14]/80 backdrop-blur-2xl border-b border-white/[0.05] py-3"
          : "bg-transparent py-5"
      )}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
                Intelli-Credit
              </span>
              <span className="hidden sm:inline text-[10px] text-amber-500/60 font-medium tracking-[0.15em] uppercase ml-2">
                AI Platform
              </span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-slate-400 hover:text-white transition-colors">Features</a>
            <a href="#process" className="text-sm text-slate-400 hover:text-white transition-colors">How It Works</a>
            <a href="#stats" className="text-sm text-slate-400 hover:text-white transition-colors">Impact</a>
          </div>
          <Link
            to="/Dashboard"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-sm font-semibold text-white shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-105 transition-all duration-300"
          >
            Launch App
          </Link>
        </div>
      </nav>

      {/* ═══════════════ HERO SECTION ═══════════════ */}
      <section className="relative min-h-screen flex items-center justify-center pt-20">
        {/* Radial glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-amber-500/[0.07] via-transparent to-transparent rounded-full pointer-events-none" />
        <div className="absolute top-20 right-10 w-[400px] h-[400px] bg-gradient-radial from-blue-500/[0.04] to-transparent rounded-full pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-amber-500/20 bg-amber-500/[0.06] mb-8 animate-fade-in">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-sm text-amber-300/80 font-medium">AI‑Powered Credit Intelligence</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl sm:text-6xl lg:text-8xl font-extrabold tracking-tight leading-[0.95] mb-8 animate-fade-in">
            <span className="block bg-gradient-to-b from-white via-white to-white/40 bg-clip-text text-transparent">
              Credit Decisions,
            </span>
            <span className="block mt-2 bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 bg-clip-text text-transparent">
              Reimagined.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed animate-fade-in" style={{ animationDelay: "200ms" }}>
            Transform your credit appraisal workflow with intelligent document analysis,
            real‑time risk assessment, and AI research — all in a single, elegant platform.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20 animate-fade-in" style={{ animationDelay: "400ms" }}>
            <Link
              to="/Dashboard"
              className="group inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 text-base font-bold text-[#0a0e1a] shadow-2xl shadow-amber-500/30 hover:shadow-amber-500/50 hover:scale-105 transition-all duration-300"
            >
              Get Started
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl border border-white/10 bg-white/[0.03] text-base font-semibold text-white hover:bg-white/[0.07] hover:border-white/20 transition-all duration-300"
            >
              Explore Features
            </a>
          </div>

          {/* Scroll indicator */}
          <div className="animate-bounce">
            <ChevronDown className="w-6 h-6 text-slate-600 mx-auto" />
          </div>
        </div>
      </section>

      {/* ═══════════════ TRUSTED BY BANNER ═══════════════ */}
      <section className="relative py-16 border-y border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-xs uppercase tracking-[0.25em] text-slate-600 font-medium mb-10">
            Built for India's leading financial institutions
          </p>
          <div className="flex flex-wrap justify-center items-center gap-x-16 gap-y-6 opacity-40">
            {["SBI", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak", "IndusInd"].map((name) => (
              <span key={name} className="text-lg sm:text-xl font-bold tracking-tight text-slate-400/60">{name}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ FEATURES ═══════════════ */}
      <section id="features" className="relative py-32">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gradient-radial from-violet-500/[0.04] to-transparent rounded-full pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <span className="text-xs font-bold text-amber-500 uppercase tracking-[0.2em] mb-4 block">Features</span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
              <span className="bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent">
                Everything You Need
              </span>
            </h2>
            <p className="text-lg text-slate-400 max-w-xl mx-auto">
              A comprehensive suite of tools designed for modern credit officers who demand precision and speed.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={FileSearch}
              title="Smart Document Analysis"
              description="Upload financial statements, tax returns, and audit reports. Our AI extracts key data points and highlights risk factors, growth signals, and legal flags automatically."
              gradient="bg-gradient-to-br from-violet-500 to-purple-600"
              delay={0}
            />
            <FeatureCard
              icon={Brain}
              title="AI Risk Assessment"
              description="Get instant risk scores powered by machine learning. Analyze financial ratios, industry benchmarks, and historical patterns to make data-driven decisions."
              gradient="bg-gradient-to-br from-amber-500 to-orange-600"
              delay={100}
            />
            <FeatureCard
              icon={Globe}
              title="Real-Time Research"
              description="Automatically scan news, regulatory filings, court records, and credit ratings. Stay informed about borrowers with zero manual effort."
              gradient="bg-gradient-to-br from-cyan-500 to-blue-600"
              delay={200}
            />
            <FeatureCard
              icon={Layers}
              title="Complete Application Lifecycle"
              description="Track applications from draft to approval. Manage status transitions, document collections, and multi-level review workflows seamlessly."
              gradient="bg-gradient-to-br from-emerald-500 to-green-600"
              delay={300}
            />
            <FeatureCard
              icon={BarChart3}
              title="Credit Appraisal Memos"
              description="Generate professional CAM reports with one click. Our AI synthesizes all data into a comprehensive, regulator-ready credit memorandum."
              gradient="bg-gradient-to-br from-rose-500 to-pink-600"
              delay={400}
            />
            <FeatureCard
              icon={Lock}
              title="Enterprise Security"
              description="Bank-grade encryption, role-based access control, and complete audit trails. Built to meet RBI compliance and data protection standards."
              gradient="bg-gradient-to-br from-slate-500 to-slate-600"
              delay={500}
            />
          </div>
        </div>
      </section>

      {/* ═══════════════ STATS ═══════════════ */}
      <section id="stats" className="relative py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-500/[0.02] to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4">
            {[
              { value: 98, suffix: "%", label: "Accuracy Rate" },
              { value: 75, suffix: "%", label: "Time Saved" },
              { value: 500, suffix: "+", label: "Applications Processed" },
              { value: 12, suffix: "x", label: "Faster Analysis" },
            ].map((s, i) => (
              <div key={i} className="text-center group">
                <div className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight bg-gradient-to-b from-amber-300 to-amber-600 bg-clip-text text-transparent mb-3">
                  <AnimatedNumber target={s.value} suffix={s.suffix} />
                </div>
                <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ HOW IT WORKS ═══════════════ */}
      <section id="process" className="relative py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <span className="text-xs font-bold text-amber-500 uppercase tracking-[0.2em] mb-4 block">Process</span>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
              <span className="bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent">
                How It Works
              </span>
            </h2>
          </div>

          <div className="max-w-2xl mx-auto">
            <ProcessStep
              number="01"
              title="Create Application"
              description="Enter the borrower's company details, CIN, PAN, GSTIN and loan requirements to instantly create a credit application file."
              icon={FileText}
            />
            <ProcessStep
              number="02"
              title="Upload Documents"
              description="Drag and drop annual reports, bank statements, ITR filings, and audit reports. Our OCR engine processes them in seconds."
              icon={FileSearch}
            />
            <ProcessStep
              number="03"
              title="Run AI Analysis"
              description="One click triggers comprehensive document analysis — highlighting growth indicators, risk factors, legal concerns, and financial anomalies."
              icon={Brain}
            />
            <ProcessStep
              number="04"
              title="Review & Decide"
              description="Get AI-generated CAM reports, risk scores, and research insights. Make confident, data-backed credit decisions faster than ever."
              icon={TrendingUp}
            />
          </div>
        </div>
      </section>

      {/* ═══════════════ TESTIMONIAL / HIGHLIGHT ═══════════════ */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/[0.03] via-transparent to-violet-500/[0.03] pointer-events-none" />
        <div className="max-w-5xl mx-auto px-6 relative z-10">
          <div className="relative rounded-[2rem] overflow-hidden">
            {/* Glass card */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.06] to-white/[0.02] backdrop-blur-xl" />
            <div className="absolute inset-0 border border-white/[0.08] rounded-[2rem]" />
            <div className="relative p-12 sm:p-16 text-center">
              <div className="flex justify-center gap-1 mb-6">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <blockquote className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white/90 leading-snug mb-8 tracking-tight">
                "Intelli-Credit reduced our credit appraisal turnaround from
                <span className="bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent"> 14 days to just 3 days</span>
                — while improving our risk hit rates by 40%."
              </blockquote>
              <div>
                <p className="text-white font-semibold">
                  Rajesh Kumar
                </p>
                <p className="text-sm text-slate-500">
                  Chief Credit Officer, National Commercial Bank
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ CTA ═══════════════ */}
      <section className="relative py-32">
        <div className="absolute inset-0 bg-gradient-to-t from-amber-500/[0.04] to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-6">
            <span className="bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent">
              Ready to Transform Your
            </span>
            <br />
            <span className="bg-gradient-to-r from-amber-300 to-orange-400 bg-clip-text text-transparent">
              Credit Workflow?
            </span>
          </h2>
          <p className="text-lg text-slate-400 max-w-xl mx-auto mb-12">
            Join India's most innovative credit teams using AI to make faster, smarter lending decisions.
          </p>
          <Link
            to="/Dashboard"
            className="group inline-flex items-center gap-3 px-10 py-5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 text-lg font-bold text-[#0a0e1a] shadow-2xl shadow-amber-500/30 hover:shadow-amber-500/50 hover:scale-105 transition-all duration-300"
          >
            Launch Intelli-Credit
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer className="border-t border-white/[0.05] py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-bold text-white/70">Intelli-Credit</span>
            </div>
            <p className="text-xs text-slate-600">
              © 2026 Intelli-Credit. AI-Powered Credit Intelligence Platform.
            </p>
            <div className="flex items-center gap-6">
              <span className="text-xs text-slate-600 hover:text-slate-400 cursor-pointer transition-colors">Privacy</span>
              <span className="text-xs text-slate-600 hover:text-slate-400 cursor-pointer transition-colors">Terms</span>
              <span className="text-xs text-slate-600 hover:text-slate-400 cursor-pointer transition-colors">Contact</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
