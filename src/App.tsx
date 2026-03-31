/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from "motion/react";
import { 
  LayoutDashboard, 
  MapPin, 
  Factory, 
  ShoppingCart, 
  Truck, 
  Settings, 
  MessageCircle, 
  CheckCircle2, 
  ArrowRight,
  BarChart3,
  Users,
  Building2,
  Ticket,
  ChevronRight,
  X,
  Send,
  Play,
  Loader2,
  Lock
} from "lucide-react";
import { useState, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

const COLORS = {
  primary: "#FF6B6B", // Guava Pink
  secondary: "#4ECDC4", // Guava Green
  accent: "#FFE66D", // Guava Yellow
  dark: "#2D3436",
  light: "#F7F9F9"
};

const products = [
  {
    id: 1,
    title: "Salesforce Field Tracking & Systems",
    idealFor: "FMCG, Pharma, Distributors, Insurance, Field Sales Team",
    features: [
      "GPS Tracking & Route Monitoring",
      "Territory Assignment & Geo-Fencing",
      "Mobile Order Booking",
      "Commission Calculation Engine",
      "Supervisor Approval Workflow",
      "Offline Mode with Auto Sync"
    ],
    impact: "Increase sales productivity by up to 40% and eliminate fake reporting.",
    icon: <MapPin className="w-8 h-8" />,
    color: "bg-rose-50 text-rose-600"
  },
  {
    id: 2,
    title: "Manufacturing Management System",
    idealFor: "Food Processing, Bottling, Textile, Construction Materials",
    features: [
      "Bill of Material (BOM) Management",
      "Production Planning & Work Orders",
      "Batch Tracking & Cost Analysis",
      "Raw Material & Finished Goods Inventory",
      "Quality Control & Inspection Logs",
      "Waste & Efficiency Report"
    ],
    impact: "Reduce production waste and improve cost control visibility.",
    icon: <Factory className="w-8 h-8" />,
    color: "bg-emerald-50 text-emerald-600"
  },
  {
    id: 3,
    title: "Retail, Restaurant & Bars POS Systems",
    idealFor: "Restaurants, Bars, Supermarkets, Retail Stores",
    features: [
      "Full Screen Modern POS Interface",
      "Waiter PIN Login & Role Control",
      "Table Management & Kitchen Display",
      "Happy Hour Automated Pricing",
      "Stock Deduction & Inventory Alerts",
      "Multi-Payment Support (Cash, Mpesa, Card, Pesapal)"
    ],
    impact: "Reduced delivery dispute and improved logistics accountability.",
    icon: <ShoppingCart className="w-8 h-8" />,
    color: "bg-amber-50 text-amber-600"
  },
  {
    id: 4,
    title: "Invoice Tracking & Dispatch Management",
    idealFor: "Logistics, Distribution, E-commerce",
    features: [
      "Invoice Lifecycle (Pick, Dispatch, Deliver)",
      "Rider Assignment & GPS Tracking",
      "Delivery Confirmation & Signature Capture",
      "Return Handling & Delivery Logs",
      "Performance & Efficiency Reports"
    ],
    impact: "Reduce delivery disputes and improves logistic accountability.",
    icon: <Truck className="w-8 h-8" />,
    color: "bg-blue-50 text-blue-600"
  }
];

const customSolutions = [
  { name: "Sacco Management Systems", icon: <Users className="w-5 h-5" /> },
  { name: "Rental Management Systems", icon: <Building2 className="w-5 h-5" /> },
  { name: "Gate & Visitor Management", icon: <CheckCircle2 className="w-5 h-5" /> },
  { name: "Queue Management System", icon: <LayoutDashboard className="w-5 h-5" /> },
  { name: "Betting Shop Platforms", icon: <Ticket className="w-5 h-5" /> },
  { name: "Multi-Branch Enterprise", icon: <Settings className="w-5 h-5" /> }
];

export default function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [scrolled, setScrolled] = useState(false);
  
  // Video Ad State
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] = useState("");
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    
    const checkApiKey = async () => {
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      }
    };
    checkApiKey();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleGenerateVideo = async () => {
    if (!hasApiKey) {
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }

    setIsGenerating(true);
    setGenerationStatus("Initializing video generation...");

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: 'A high-quality, cinematic 30-second commercial for GuavaAI ERP. Show a sleek, modern office with diverse professionals using tablets and large screens displaying colorful data visualizations, GPS tracking maps, and manufacturing production lines. The atmosphere is energetic and efficient. Text overlays: "GuavaAI: Powering Your Business", "Intelligent ERP", "Seamless Logistics". 16:9 aspect ratio.',
        config: {
          numberOfVideos: 1,
          resolution: '1080p',
          aspectRatio: '16:9'
        }
      });

      setGenerationStatus("Generating cinematic frames... (this may take a few minutes)");

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
        setGenerationStatus("Processing video data... almost there!");
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (downloadLink) {
        const response = await fetch(downloadLink, {
          method: 'GET',
          headers: {
            'x-goog-api-key': process.env.GEMINI_API_KEY || '',
          },
        });
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
      }
    } catch (error: any) {
      console.error("Video generation failed:", error);
      if (error.message?.includes("Requested entity was not found")) {
        setHasApiKey(false);
        setGenerationStatus("API Key error. Please re-select your key.");
      } else {
        setGenerationStatus("Generation failed. Please try again.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] font-sans text-white selection:bg-[#FF6B6B] selection:text-white">
      {/* Navbar */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? "bg-black/60 backdrop-blur-xl border-b border-white/10 py-4" : "bg-transparent py-6"}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#FF6B6B] rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-rose-900/20">G</div>
            <span className="text-2xl font-bold tracking-tight">Guava<span className="text-[#FF6B6B]">AI</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8 font-medium">
            <a href="#solutions" className="text-gray-400 hover:text-[#FF6B6B] transition-colors">Solutions</a>
            <a href="#custom" className="text-gray-400 hover:text-[#FF6B6B] transition-colors">Custom ERP</a>
            <button className="bg-white text-black px-6 py-2.5 rounded-full hover:bg-[#FF6B6B] hover:text-white transition-all transform hover:scale-105 active:scale-95">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-40 pb-24 overflow-hidden">
        <div className="absolute top-0 right-0 -z-10 w-full h-full bg-[radial-gradient(circle_at_70%_30%,#FF6B6B15_0%,transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-rose-500/10 text-rose-400 rounded-full text-sm font-semibold mb-8 border border-rose-500/20">
              <BarChart3 className="w-4 h-4" />
              <span>Next-Gen Enterprise Intelligence</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-bold leading-[0.95] mb-8 tracking-tighter">
              The Future of <br />
              <span className="text-[#FF6B6B]">Business</span> is <br />
              Expressive.
            </h1>
            <p className="text-xl text-gray-400 mb-10 max-w-lg leading-relaxed">
              GuavaAI delivers high-performance ERP solutions optimized for the modern, data-driven enterprise.
            </p>
            <div className="flex flex-wrap gap-4">
              <button className="bg-[#FF6B6B] text-white px-10 py-5 rounded-2xl font-bold text-lg shadow-2xl shadow-rose-500/20 hover:shadow-rose-500/40 transition-all transform hover:-translate-y-1">
                Get Started Free
              </button>
              <button 
                onClick={() => {
                  const el = document.getElementById('video-ad');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-white/5 text-white border border-white/10 px-10 py-5 rounded-2xl font-bold text-lg hover:bg-white/10 transition-all flex items-center gap-2 backdrop-blur-sm"
              >
                Watch Brand Film <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative"
          >
            <div className="relative z-10 bg-[#1a1a1a] p-3 rounded-[3rem] shadow-2xl border border-white/5 group overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#FF6B6B20] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <img 
                src="https://picsum.photos/seed/dark-erp/1200/900" 
                alt="ERP Dashboard" 
                className="rounded-[2.5rem] w-full grayscale-[0.2] group-hover:grayscale-0 transition-all duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <button 
                  onClick={() => {
                    const el = document.getElementById('video-ad');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20 hover:scale-110 transition-transform group/play"
                >
                  <div className="w-16 h-16 bg-[#FF6B6B] rounded-full flex items-center justify-center shadow-xl shadow-rose-500/40 group-hover/play:bg-white group-hover/play:text-[#FF6B6B] transition-colors">
                    <Play className="w-8 h-8 fill-current" />
                  </div>
                </button>
              </div>
            </div>
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-[#FF6B6B20] rounded-full filter blur-[100px] animate-pulse" />
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-[#4ECDC415] rounded-full filter blur-[100px] animate-pulse delay-1000" />
          </motion.div>
        </div>
      </section>

      {/* Video Ad Section */}
      <section id="video-ad" className="py-32 bg-[#141414] border-y border-white/5 overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_50%,#4ECDC410_0%,transparent_50%)]" />
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <div>
              <h2 className="text-5xl md:text-6xl font-bold mb-8 tracking-tight leading-[1.1]">Experience <br /> GuavaAI <br /> in Motion.</h2>
              <p className="text-xl text-gray-400 mb-12 leading-relaxed max-w-md">
                Watch our latest brand film generated in real-time by AI. See how we're transforming the enterprise landscape one deployment at a time.
              </p>
              
              {!videoUrl && !isGenerating && (
                <button 
                  onClick={handleGenerateVideo}
                  className="bg-[#FF6B6B] text-white px-10 py-5 rounded-2xl font-bold text-lg shadow-2xl shadow-rose-500/20 hover:shadow-rose-500/40 transition-all flex items-center gap-3 group"
                >
                  {hasApiKey ? <Play className="w-6 h-6 fill-current" /> : <Lock className="w-6 h-6" />}
                  {hasApiKey ? "Generate Brand Film" : "Select API Key to Generate"}
                </button>
              )}

              {isGenerating && (
                <div className="space-y-6 max-w-md">
                  <div className="flex items-center gap-4 text-[#FF6B6B] font-bold text-xl">
                    <Loader2 className="w-7 h-7 animate-spin" />
                    <span>{generationStatus}</span>
                  </div>
                  <div className="w-full bg-white/5 h-3 rounded-full overflow-hidden border border-white/5">
                    <motion.div 
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 120, ease: "linear" }}
                      className="h-full bg-gradient-to-r from-[#FF6B6B] to-[#4ECDC4]"
                    />
                  </div>
                  <p className="text-sm text-gray-500 italic">This usually takes about 2-3 minutes. Please don't close the tab.</p>
                </div>
              )}

              {videoUrl && (
                <button 
                  onClick={() => setVideoUrl(null)}
                  className="text-gray-500 hover:text-white transition-colors text-sm font-bold flex items-center gap-2 mt-8"
                >
                  <X className="w-4 h-4" /> Reset and Generate New Ad
                </button>
              )}
            </div>

            <div className="relative aspect-video bg-black rounded-[3rem] overflow-hidden border border-white/10 shadow-2xl group ring-1 ring-white/5">
              {videoUrl ? (
                <video 
                  src={videoUrl} 
                  controls 
                  autoPlay 
                  loop 
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-12 bg-gradient-to-br from-[#1a1a1a] to-black">
                  <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-8 border border-white/10 group-hover:scale-110 transition-transform duration-500">
                    <Play className="w-10 h-10 text-gray-700" />
                  </div>
                  <h4 className="text-2xl font-bold mb-3 text-gray-300 tracking-tight">AI Brand Film</h4>
                  <p className="text-gray-500 max-w-xs leading-relaxed">Click the generate button to create a cinematic 30-second ad for GuavaAI powered by Veo.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Product Catalog */}
      <section id="solutions" className="py-32 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-5xl font-bold mb-6 tracking-tight">Core Solutions</h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg">Specialized systems engineered for the most demanding business environments.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {products.map((product, idx) => (
              <motion.div 
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group bg-[#141414] p-10 rounded-[2.5rem] hover:bg-[#1a1a1a] transition-all duration-500 border border-white/5 hover:border-white/10"
              >
                <div className="flex justify-between items-start mb-8">
                  <div className={`p-5 rounded-2xl bg-white/5 text-[#FF6B6B] group-hover:bg-[#FF6B6B] group-hover:text-white transition-all duration-500`}>
                    {product.icon}
                  </div>
                </div>
                <h3 className="text-3xl font-bold mb-3 group-hover:text-[#FF6B6B] transition-colors">{product.title}</h3>
                <p className="text-sm font-bold text-rose-500/80 mb-6 uppercase tracking-[0.2em]">Ideal for: {product.idealFor}</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
                  {product.features.map((feature, fIdx) => (
                    <div key={fIdx} className="flex items-center gap-3 text-gray-400 text-sm group-hover:text-gray-300 transition-colors">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#4ECDC4]" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-8 border-t border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-emerald-500/10 rounded-xl">
                      <BarChart3 className="w-6 h-6 text-emerald-400" />
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Business Impact</span>
                      <p className="text-sm font-medium text-gray-300 leading-relaxed">{product.impact}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Custom Solutions Grid */}
      <section id="custom" className="py-32 bg-[#0f0f0f]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <div>
              <h2 className="text-5xl font-bold mb-6 tracking-tight">Enterprise Customization</h2>
              <p className="text-gray-500 text-lg">Fully modular SaaS or On-Premise deployment for global scale.</p>
            </div>
            <button className="bg-white text-black px-10 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-[#FF6B6B] hover:text-white transition-all group shadow-xl shadow-white/5">
              Request Custom Quote <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {customSolutions.map((sol, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className="bg-[#1a1a1a] p-8 rounded-3xl hover:bg-[#222] transition-all border border-white/5 hover:border-white/10 group"
              >
                <div className="flex items-center gap-5">
                  <div className="p-4 bg-white/5 text-rose-400 rounded-2xl group-hover:bg-[#FF6B6B] group-hover:text-white transition-all duration-500">
                    {sol.icon}
                  </div>
                  <h4 className="font-bold text-xl tracking-tight">{sol.name}</h4>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-32 bg-[#0a0a0a] relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#FF6B6B]/5 rounded-full blur-[120px] -z-10" />
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-[#141414] rounded-[3rem] p-12 md:p-20 border border-white/5 shadow-2xl relative overflow-hidden">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-5xl font-bold mb-8 tracking-tight">Let's build your <br /><span className="text-[#FF6B6B]">future</span> together.</h2>
                <p className="text-gray-400 text-lg mb-12 leading-relaxed">
                  Ready to transform your business operations? Our team is standing by to help you choose the right ERP solution.
                </p>
                <div className="space-y-8">
                  <div className="flex items-center gap-6 group">
                    <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-[#FF6B6B] group-hover:bg-[#FF6B6B] group-hover:text-white transition-all duration-500 border border-white/5">
                      <MessageCircle className="w-8 h-8" />
                    </div>
                    <div>
                      <span className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Call Us</span>
                      <a href="tel:+254735641725" className="text-2xl font-bold hover:text-[#FF6B6B] transition-colors">+254 735 641 725</a>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 group">
                    <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-[#FF6B6B] group-hover:bg-[#FF6B6B] group-hover:text-white transition-all duration-500 border border-white/5">
                      <Send className="w-8 h-8" />
                    </div>
                    <div>
                      <span className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Email Us</span>
                      <a href="mailto:Clive.hanningtone@mail.com" className="text-2xl font-bold hover:text-[#FF6B6B] transition-colors">Clive.hanningtone@mail.com</a>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-[#1a1a1a] p-10 rounded-[2rem] border border-white/5 shadow-inner">
                <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Full Name</label>
                      <input type="text" className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#FF6B6B] transition-all" placeholder="John Doe" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Company</label>
                      <input type="text" className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#FF6B6B] transition-all" placeholder="Acme Inc." />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Message</label>
                    <textarea className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-[#FF6B6B] transition-all h-32" placeholder="Tell us about your needs..."></textarea>
                  </div>
                  <button className="w-full bg-[#FF6B6B] text-white py-5 rounded-xl font-bold text-lg hover:bg-white hover:text-black transition-all shadow-xl shadow-rose-500/20">
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-white py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-16">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-8">
              <div className="w-10 h-10 bg-[#FF6B6B] rounded-xl flex items-center justify-center text-white font-bold text-xl">G</div>
              <span className="text-2xl font-bold tracking-tight">Guava<span className="text-[#FF6B6B]">AI</span></span>
            </div>
            <p className="text-gray-500 max-w-sm mb-10 text-lg leading-relaxed">
              Redefining the enterprise experience through stunning design and intelligent automation.
            </p>
            <div className="flex gap-5">
              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-[#FF6B6B] transition-all cursor-pointer border border-white/5">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center hover:bg-[#FF6B6B] transition-all cursor-pointer border border-white/5">
                <Settings className="w-6 h-6" />
              </div>
            </div>
          </div>
          <div>
            <h5 className="font-bold text-lg mb-8">Solutions</h5>
            <ul className="space-y-5 text-gray-500">
              <li><a href="#" className="hover:text-[#FF6B6B] transition-colors">Salesforce Tracking</a></li>
              <li><a href="#" className="hover:text-[#FF6B6B] transition-colors">Manufacturing ERP</a></li>
              <li><a href="#" className="hover:text-[#FF6B6B] transition-colors">Retail POS</a></li>
              <li><a href="#" className="hover:text-[#FF6B6B] transition-colors">Dispatch Management</a></li>
            </ul>
          </div>
          <div>
            <h5 className="font-bold text-lg mb-8">Contact</h5>
            <ul className="space-y-5 text-gray-500">
              <li><a href="tel:+254735641725" className="hover:text-[#FF6B6B] transition-colors">+254 735 641 725</a></li>
              <li><a href="mailto:Clive.hanningtone@mail.com" className="hover:text-[#FF6B6B] transition-colors">Clive.hanningtone@mail.com</a></li>
              <li><a href="#contact" className="hover:text-[#FF6B6B] transition-colors">Get a Quote</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 pt-20 mt-20 border-t border-white/5 text-center text-gray-600 text-sm">
          © 2026 GuavaAI ERP Solutions. All rights reserved.
        </div>
      </footer>

      {/* WhatsApp Chatbot */}
      <div className="fixed bottom-8 right-8 z-[100]">
        <AnimatePresence>
          {isChatOpen && (
            <motion.div 
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className="absolute bottom-24 right-0 w-80 bg-[#1a1a1a] rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/10"
            >
              <div className="bg-[#25D366] p-5 flex items-center justify-between text-white">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">GuavaAI Support</h4>
                    <span className="text-[10px] opacity-80 uppercase tracking-widest">+254 356 417 25</span>
                  </div>
                </div>
                <button onClick={() => setIsChatOpen(false)} className="hover:bg-black/10 p-2 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5 h-72 bg-[#0a0a0a] overflow-y-auto flex flex-col gap-4">
                <div className="bg-[#222] p-4 rounded-3xl rounded-tl-none text-sm text-gray-300 shadow-sm max-w-[85%] border border-white/5">
                  Hello! 👋 How can I help you find the perfect ERP solution for your business today?
                </div>
                <div className="bg-[#25D366]/20 p-4 rounded-3xl rounded-tr-none text-sm text-white shadow-sm max-w-[85%] self-end border border-[#25D366]/20">
                  I'm looking for a POS system for my restaurant.
                </div>
                <div className="bg-[#222] p-4 rounded-3xl rounded-tl-none text-sm text-gray-300 shadow-sm max-w-[85%] border border-white/5">
                  Great! Our Retail & Restaurant POS is one of our most popular systems. Would you like a demo?
                </div>
              </div>
              <div className="p-4 bg-[#1a1a1a] flex gap-3 items-center border-t border-white/5">
                <input 
                  type="text" 
                  placeholder="Type a message..." 
                  className="flex-1 bg-white/5 border border-white/10 rounded-full px-5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#25D366] text-white"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && chatMessage.trim()) {
                      window.open(`https://wa.me/25435641725?text=${encodeURIComponent(chatMessage)}`, '_blank');
                      setChatMessage("");
                    }
                  }}
                />
                <button 
                  onClick={() => {
                    if (chatMessage.trim()) {
                      window.open(`https://wa.me/25435641725?text=${encodeURIComponent(chatMessage)}`, '_blank');
                      setChatMessage("");
                    } else {
                      window.open(`https://wa.me/25435641725`, '_blank');
                    }
                  }}
                  className="p-3 bg-[#25D366] text-white rounded-full hover:scale-110 active:scale-95 transition-all shadow-lg shadow-green-500/20"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button 
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="w-18 h-18 bg-[#25D366] rounded-full flex items-center justify-center text-white shadow-2xl shadow-green-500/20 relative border-4 border-white/10"
        >
          <MessageCircle className="w-9 h-9" />
          <span className="absolute top-0 right-0 w-6 h-6 bg-red-500 border-2 border-[#1a1a1a] rounded-full flex items-center justify-center text-[10px] font-bold">1</span>
        </motion.button>
      </div>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  );
}
