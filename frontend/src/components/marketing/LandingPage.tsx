import * as React from 'react';
import {
  ArrowRight,
  ChevronRight,
  Compass,
  Layers3,
  Sparkles,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { HeroDriveScene } from '@/components/marketing/HeroDriveScene';
import { BackgroundBackdrop } from '@/components/marketing/background/BackgroundBackdrop';
import { WebGLBackground } from '@/components/marketing/background/WebGLBackground';

function useLandingScrollProgress() {
  const [scrollProgress, setScrollProgress] = React.useState(0);

  React.useEffect(() => {
    const update = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, window.scrollY / maxScroll));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return scrollProgress;
}

export function LandingPage({ onLaunch }: { onLaunch: () => void }) {
  const [activeFaq, setActiveFaq] = React.useState<number | null>(0);
  const scrollProgress = useLandingScrollProgress();

  const features = [
    {
      title: 'Live station intelligence',
      description: 'See availability, pricing, and charger health in one premium view.',
      icon: Layers3,
    },
    {
      title: 'Battery-aware routing',
      description: 'Plan routes that protect range and minimize charging friction.',
      icon: Compass,
    },
    {
      title: 'Crowdsourced confidence',
      description: 'Leverage real-time driver reports to improve every recommendation.',
      icon: Sparkles,
    },
  ];

  const steps = [
    'Discover nearby stations with live status and transparent pricing.',
    'Receive AI-guided recommendations tuned to your vehicle and route.',
    'Drive with confidence using forecasted availability and smart charging plans.',
  ];

  const faqs = [
    {
      question: 'Who is Voltera for?',
      answer: 'Drivers, fleet operators, and charging networks who want a premium, intelligent EV experience.',
    },
    {
      question: 'Is it real-time?',
      answer: 'Yes. Voltera combines live charging data, network telemetry, and crowdsourced reports.',
    },
    {
      question: 'Does it work across devices?',
      answer: 'The interface is built to scale across mobile, tablet, and desktop experiences.',
    },
  ];

  return (
    <div className="min-h-screen bg-dark-950 text-dark-100 relative overflow-hidden font-sans">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <BackgroundBackdrop />
        <div className="absolute inset-0 opacity-70">
          <WebGLBackground scrollProgress={scrollProgress} />
        </div>
      </div>

      <header className="relative z-50 border-b border-white/8 bg-dark-950/55 backdrop-blur-2xl shrink-0">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-500 text-lg font-bold text-brand-950 shadow-lg shadow-brand-500/25">
              <Zap className="h-5 w-5 fill-brand-950 text-brand-950" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-[0.14em] uppercase text-white font-display">Voltera</p>
              <p className="text-[10px] uppercase font-medium tracking-[0.28em] text-brand-400">Mobility Intelligence</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Badge variant="muted" className="hidden sm:inline-flex border-white/5 bg-white/4 text-foreground-soft font-mono">
              v1.0.4 Production
            </Badge>
            <Button size="sm" onClick={onLaunch}>
              Enter Platform
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-4 pt-8 pb-20 sm:px-6 sm:pt-10 lg:px-8 lg:pt-12">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center xl:gap-12">
          <div className="max-w-2xl text-left">
            <Badge className="mb-5 border-brand-500/30 bg-brand-500/10 px-3 py-1 text-[10px] uppercase tracking-[0.24em] text-brand-300">
              India's Premier EV Operating System
            </Badge>
            <h1 className="max-w-xl text-4xl font-semibold leading-[1.04] tracking-[-0.06em] text-white font-display sm:text-5xl lg:text-6xl">
              The operating system for <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-electric-400 to-indigo-400">EV Ownership</span> in India.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-dark-350 sm:mt-6 sm:text-lg">
              Voltera transforms electric driving across major Indian highway corridors. Real-time PostGIS charger mapping, predictive physics-based route planning, and crowdsourced community telemetry wrapped in an investor-demo level UI.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row">
              <Button size="lg" className="bg-brand-500 px-8 font-semibold text-dark-950 shadow-[0_16px_40px_rgba(52,168,140,0.22)] hover:bg-brand-400" onClick={onLaunch}>
                Launch Console
                <ChevronRight className="ml-1.5 h-4 w-4" />
              </Button>
              <Button variant="secondary" size="lg" className="border-white/12 bg-white/6 font-medium text-white hover:bg-white/10" onClick={onLaunch}>
                Explore Live Stations
              </Button>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 border-t border-dark-800/80 pt-7 sm:mt-12 sm:pt-8">
              <div>
                <p className="text-2xl font-semibold tracking-[-0.03em] text-white">â‚¹19.50/kWh</p>
                <p className="mt-1 text-xs leading-5 text-dark-500">Average Indian charge rate</p>
              </div>
              <div>
                <p className="text-2xl font-semibold tracking-[-0.03em] text-white">80%+ Savings</p>
                <p className="mt-1 text-xs leading-5 text-dark-500">Vs commercial petrol vehicles</p>
              </div>
            </div>
          </div>

          <div className="lg:pl-2 xl:pl-4">
            <HeroDriveScene className="w-full" />
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl border-t border-dark-800 bg-dark-900/10 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto mb-14 max-w-3xl text-center sm:mb-16">
          <Badge variant="muted" className="mb-4">Ecosystem Architecture</Badge>
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
            Designed for high performance. Engineered for Indian highways.
          </h2>
          <p className="mt-4 text-sm leading-7 text-dark-400 sm:text-base">
            Every feature is custom-calibrated around PostGIS geospatial algorithms, dynamic tariff sheets, and driver trust telemetry.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3 lg:gap-6">
          {features.map(({ title, description, icon: Icon }) => (
            <Card key={title} className="group rounded-[24px] border-dark-800/80 bg-dark-900/40 backdrop-blur transition-all duration-300 hover:border-brand-500/25 hover:bg-dark-900/60">
              <CardContent className="p-5 sm:p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-brand-500/15 bg-brand-500/10 text-brand-300 transition-transform duration-300 group-hover:scale-[1.03]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold tracking-[-0.02em] text-white">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-dark-400">{description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-[32px] border border-white/8 bg-dark-900/50 p-7 shadow-[0_20px_80px_rgba(0,0,0,0.2)] backdrop-blur-2xl lg:p-12">
          <div className="max-w-2xl text-left">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand-400">Driver Experience Flow</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
              From low battery warning to high-speed connection.
            </h2>
          </div>
          <div className="mt-10 grid gap-4 sm:mt-12 lg:grid-cols-3 lg:gap-6">
            {steps.map((step, index) => (
              <div key={step} className="flex min-h-[160px] flex-col justify-between rounded-[24px] border border-white/8 bg-dark-950/60 p-5 shadow-[0_12px_30px_rgba(0,0,0,0.14)] transition-all duration-300 hover:border-brand-500/20 hover:bg-dark-950/70 sm:p-6">
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-500/20 bg-brand-500/12 text-xs font-semibold text-brand-300">
                  0{index + 1}
                </div>
                <p className="mt-4 text-sm leading-7 text-dark-350">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="mb-10 text-center sm:mb-12">
          <Badge variant="muted" className="mb-4">Common Questions</Badge>
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
            Everything you need to know.
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div key={faq.question} className="overflow-hidden rounded-2xl border border-white/8 bg-dark-900/40 backdrop-blur transition-colors hover:border-white/12">
              <button
                type="button"
                className="flex w-full min-h-11 items-center justify-between px-5 py-4 text-left text-sm font-semibold text-white transition-colors hover:bg-white/4 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-6"
                onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                aria-expanded={activeFaq === index}
                aria-controls={`faq-panel-${index}`}
              >
                <span>{faq.question}</span>
                <ChevronRight className={cn('h-4 w-4 shrink-0 transition-transform text-dark-500', activeFaq === index && 'rotate-90 text-brand-400')} />
              </button>
              {activeFaq === index ? (
                <div id={`faq-panel-${index}`} className="border-t border-white/6 bg-dark-950/20 px-5 pb-5 pt-2 text-xs leading-7 text-dark-400 sm:px-6">
                  {faq.answer}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <footer className="relative z-10 border-t border-dark-800 bg-dark-950/80 backdrop-blur py-12">
        <div className="mx-auto flex flex-col gap-6 text-xs text-dark-500 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 max-w-7xl px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-500 text-dark-950 font-bold">
              <Zap className="h-4 w-4 fill-dark-950 text-dark-950" />
            </div>
            <div>
              <p className="font-bold text-white tracking-wide uppercase">Voltera</p>
              <p className="text-[9px] text-dark-600">Mobility Intelligence for India</p>
            </div>
          </div>

          <p>© 2026 Voltera. Engineered with active PostGIS query structures and React Query state managers.</p>

          <div className="flex items-center gap-4 text-dark-400">
            <a href="#" className="transition hover:text-white">API Documentation</a>
            <a href="#" className="transition hover:text-white">Terms of Service</a>
            <a href="#" className="transition hover:text-white">Grid Security</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
