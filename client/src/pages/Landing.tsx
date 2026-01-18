import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, ShieldCheck, Activity, LineChart } from "lucide-react";

export default function Landing() {
  const features = [
    {
      icon: Activity,
      title: "Inventory Tracking",
      description: "Real-time updates on stock levels with automated low-stock alerts."
    },
    {
      icon: ShieldCheck,
      title: "Patient Safety",
      description: "Secure customer profiles with history tracking and allergy notes."
    },
    {
      icon: LineChart,
      title: "Business Analytics",
      description: "Comprehensive dashboard to track revenue, orders, and growth trends."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Navbar */}
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-primary/10 p-2 rounded-lg">
                <Activity className="h-6 w-6 text-primary" />
              </div>
              <span className="font-display font-bold text-xl text-slate-900">MediOps</span>
            </div>
            <div className="flex items-center gap-4">
              <a href="/api/login">
                <Button variant="ghost" className="font-medium text-slate-600 hover:text-primary">Log In</Button>
              </a>
              <a href="/api/login">
                <Button className="font-semibold shadow-lg shadow-primary/25">Get Started</Button>
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 lg:pt-40 lg:pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <div className="max-w-2xl animate-in slide-in-from-bottom-10 fade-in duration-700">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-primary text-sm font-semibold mb-6">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                New: AI-Powered Stock Predictions
              </div>
              <h1 className="font-display text-5xl lg:text-7xl font-bold tracking-tight text-slate-900 leading-[1.1] mb-6">
                Modern software for <span className="text-primary">modern pharmacies</span>
              </h1>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed max-w-lg">
                Streamline operations, manage inventory effortlessly, and provide better care for your patients with MediOps.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="/api/login">
                  <Button size="lg" className="w-full sm:w-auto text-lg h-12 px-8 shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all">
                    Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </a>
                <Button variant="outline" size="lg" className="w-full sm:w-auto text-lg h-12 px-8 border-slate-300 text-slate-700 hover:bg-slate-50">
                  View Demo
                </Button>
              </div>
              <div className="mt-8 flex items-center gap-4 text-sm text-slate-500">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-xs font-medium">
                      {String.fromCharCode(64 + i)}
                    </div>
                  ))}
                </div>
                <p>Trusted by 500+ pharmacists</p>
              </div>
            </div>
            
            <div className="relative lg:ml-auto animate-in fade-in zoom-in duration-1000 delay-200">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-slate-200 border border-slate-200 bg-white">
                {/* Abstract UI representation */}
                <div className="aspect-[4/3] bg-slate-50 p-6 grid gap-4">
                  <div className="h-8 w-1/3 bg-slate-200 rounded-lg animate-pulse"></div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="h-24 bg-white rounded-xl shadow-sm border border-slate-100 p-4"></div>
                    <div className="h-24 bg-white rounded-xl shadow-sm border border-slate-100 p-4"></div>
                    <div className="h-24 bg-white rounded-xl shadow-sm border border-slate-100 p-4"></div>
                  </div>
                  <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-100 p-4 grid gap-3">
                    <div className="h-4 w-full bg-slate-100 rounded"></div>
                    <div className="h-4 w-3/4 bg-slate-100 rounded"></div>
                    <div className="h-4 w-5/6 bg-slate-100 rounded"></div>
                  </div>
                </div>
                {/* Unsplash image overlay with blend mode if desired, or just use the abstract UI */}
                {/* medical pharmacy shelf blur background */}
                <img 
                  src="https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&q=80&w=1000" 
                  alt="Pharmacy Interface" 
                  className="absolute inset-0 w-full h-full object-cover opacity-10 mix-blend-multiply"
                />
              </div>
              {/* Decorative blob */}
              <div className="absolute -top-12 -right-12 w-72 h-72 bg-primary/10 rounded-full blur-3xl -z-10"></div>
              <div className="absolute -bottom-12 -left-12 w-72 h-72 bg-accent/10 rounded-full blur-3xl -z-10"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="font-display text-3xl font-bold text-slate-900 mb-4">Everything you need to run your pharmacy</h2>
            <p className="text-lg text-slate-600">Built with precision for healthcare professionals who demand reliability and speed.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:border-primary/20 hover:shadow-lg transition-all duration-300 group">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 text-primary">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
                <div className="mt-6 flex items-center text-primary font-semibold text-sm cursor-pointer group-hover:translate-x-1 transition-transform">
                  Learn more <ArrowRight className="ml-1 w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-primary" />
            <span className="font-display font-bold text-xl text-white">MediOps</span>
          </div>
          <div className="flex gap-8 text-sm font-medium">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
          <p className="text-sm text-slate-500">© 2025 MediOps Inc.</p>
        </div>
      </footer>
    </div>
  );
}
