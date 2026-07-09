import * as React from 'react';
import { ArrowRight, BatteryCharging, ChevronRight, Compass, Layers3, Sparkles, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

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

const stats = [
  { value: '24/7', label: 'Live monitoring' },
  { value: '98.6%', label: 'Recommended confidence' },
  { value: '2.3x', label: 'Faster routing' },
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

export function LandingPage() {
  const [activeFaq, setActiveFaq] = React.useState(0);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(52,168,140,0.22),_transparent_32%),radial-gradient(circle_at_85%_20%,_rgba(16,133,235,0.18),_transparent_30%)]" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-12 px-4 py-20 sm:px-6 lg:flex-row lg:items-center lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <Badge className="mb-5">AI-powered EV intelligence</Badge>
            <h1 className="text-4xl font-semibold tracking-[-0.03em] text-foreground sm:text-6xl">
              Charge smarter. Drive farther.
            </h1>
            <p className="mt-6 text-lg leading-8 text-foreground-muted sm:text-xl">
              Voltera helps EV drivers discover reliable charging, compare pricing instantly, and navigate with confidence using real-time intelligence.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="gap-2">
                Get started
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button variant="secondary" size="lg">
                Explore the platform
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-foreground-soft">
              <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-3 py-2">
                <BatteryCharging className="h-4 w-4 text-brand-300" />
                Live charger insights
              </span>
              <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-3 py-2">
                <Zap className="h-4 w-4 text-electric-400" />
                Instant route optimization
              </span>
            </div>
          </div>

          <div className="w-full max-w-xl">
            <Card className="overflow-hidden border-brand-500/20 bg-background-elevated/70 p-0">
              <div className="relative h-[420px] overflow-hidden bg-[linear-gradient(135deg,rgba(52,168,140,0.18),rgba(16,133,235,0.12))] p-6">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,_rgba(255,255,255,0.16),_transparent_22%),radial-gradient(circle_at_80%_80%,_rgba(52,168,140,0.2),_transparent_24%)]" />
                <div className="relative h-full rounded-[28px] border border-white/10 bg-background/80 p-5 shadow-[0_20px_70px_rgba(0,0,0,0.25)]">
                  <div className="flex items-center justify-between text-sm text-foreground-soft">
                    <span>EV route preview</span>
                    <span>Live</span>
                  </div>
                  <div className="mt-6 rounded-[24px] border border-white/10 bg-background-subtle p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-foreground">Route to Harbor Point</p>
                        <p className="text-sm text-foreground-muted">Estimated arrival • 18 min</p>
                      </div>
                      <div className="rounded-full border border-brand-500/20 bg-brand-500/12 px-3 py-1 text-sm font-semibold text-brand-300">
                        Optimal
                      </div>
                    </div>
                    <div className="mt-5 flex items-end justify-between">
                      <div className="space-y-3">
                        <div className="h-20 w-20 rounded-full border border-brand-500/20 bg-brand-500/10" />
                        <div className="h-3 w-24 rounded-full bg-white/10" />
                      </div>
                      <div className="flex flex-col gap-3">
                        <div className="h-16 w-24 rounded-2xl border border-electric-400/20 bg-electric-500/10" />
                        <div className="h-16 w-24 rounded-2xl border border-white/10 bg-white/6" />
                      </div>
                    </div>
                  </div>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-white/6 p-3">
                      <p className="text-xs uppercase tracking-[0.24em] text-foreground-soft">Fastest charge</p>
                      <p className="mt-2 text-lg font-semibold text-foreground">14 min • 80%</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/6 p-3">
                      <p className="text-xs uppercase tracking-[0.24em] text-foreground-soft">Price delta</p>
                      <p className="mt-2 text-lg font-semibold text-foreground">-18% vs average</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {features.map(({ title, description, icon: Icon }) => (
            <Card key={title} className="group border-white/10 bg-background-elevated/70 transition hover:-translate-y-1 hover:border-brand-500/20">
              <CardHeader>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-brand-500/20 bg-brand-500/10 text-brand-300">
                  <Icon className="h-5 w-5" />
                </div>
                <CardTitle className="mt-4">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-[32px] border border-white/10 bg-background-elevated/70 p-8 lg:p-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-foreground-soft">How Voltera works</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-foreground sm:text-4xl">
              From discovery to arrival, every step feels effortless.
            </h2>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {steps.map((step, index) => (
              <div key={step} className="rounded-[24px] border border-white/10 bg-background-subtle/80 p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-500/12 text-sm font-semibold text-brand-300">
                  0{index + 1}
                </div>
                <p className="mt-4 text-base leading-7 text-foreground-muted">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-white/10 bg-background-elevated/70 p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-foreground-soft">Trusted by modern EV journeys</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/10 bg-background-subtle/80 p-4">
                  <p className="text-2xl font-semibold tracking-[-0.02em] text-foreground">{stat.value}</p>
                  <p className="mt-1 text-sm text-foreground-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </Card>
          <Card className="border-white/10 bg-background-elevated/70 p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-foreground-soft">Testimonials</p>
            <p className="mt-4 text-lg leading-8 text-foreground-muted">
              “Voltera makes every charging stop feel like a premium part of the journey. It’s the clarity I wanted, finally.”
            </p>
            <div className="mt-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-500/12 text-sm font-semibold text-brand-300">AL</div>
              <div>
                <p className="font-semibold text-foreground">Alicia L.</p>
                <p className="text-sm text-foreground-soft">Early EV adopter</p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-[32px] border border-white/10 bg-background-elevated/70 p-8 lg:p-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-foreground-soft">FAQ</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-foreground sm:text-4xl">
              Everything you need to know before you go.
            </h2>
          </div>
          <div className="mt-8 space-y-3">
            {faqs.map((faq, index) => (
              <div key={faq.question} className="rounded-2xl border border-white/10 bg-background-subtle/80 p-4">
                <button className="flex w-full items-center justify-between text-left" onClick={() => setActiveFaq(index)}>
                  <span className="font-medium text-foreground">{faq.question}</span>
                  <ChevronRight className={cn('h-4 w-4 transition', activeFaq === index && 'rotate-90')} />
                </button>
                {activeFaq === index ? <p className="mt-3 text-sm leading-7 text-foreground-muted">{faq.answer}</p> : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-background/80">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-foreground-soft sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <p>© 2026 Voltera. Built for the next generation of EV journeys.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="transition hover:text-foreground">Product</a>
            <a href="#" className="transition hover:text-foreground">About</a>
            <a href="#" className="transition hover:text-foreground">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
