import { Clock3, Heart, MapPin, Navigation, Share2, Star, BatteryCharging, ShieldCheck, Wifi, Coffee, CarFront, Trees } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const connectors = [
  { type: 'CCS2', power: '250 kW', current: 'DC', availability: '4 available' },
  { type: 'NACS', power: '180 kW', current: 'DC', availability: '2 available' },
  { type: 'Type 2', power: '22 kW', current: 'AC', availability: '3 available' },
];

const amenities = [
  { label: 'Wi‑Fi', icon: Wifi },
  { label: 'Cafe', icon: Coffee },
  { label: 'EV parking', icon: CarFront },
  { label: 'Green space', icon: Trees },
];

const communityReports = [
  { title: 'Fast and reliable', detail: 'Charged from 20% to 80% in 24 minutes.', author: 'Mina K.' },
  { title: 'Clean and safe', detail: 'Excellent lighting and staff support at the kiosk.', author: 'Jordan P.' },
];

const reviews = [
  { name: 'Alicia L.', rating: 5, text: 'The experience feels premium and the location is easy to reach.' },
  { name: 'Daniel R.', rating: 4, text: 'Great pricing and very smooth charging flow.' },
];

const nearbyAttractions = ['Pier 39', 'The Ferry Building', 'Embarcadero Walk'];

export default function StationDetailsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(52,168,140,0.22),_transparent_35%),radial-gradient(circle_at_85%_20%,_rgba(16,133,235,0.16),_transparent_28%)]" />
        <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="overflow-hidden rounded-[32px] border border-white/10 bg-background-elevated/80">
            <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="h-72 bg-[linear-gradient(135deg,rgba(52,168,140,0.25),rgba(16,133,235,0.18)),url('https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80')] bg-cover bg-center" />
              <div className="p-6 sm:p-8 lg:p-10">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>Premium charging hub</Badge>
                  <Badge variant="success">Available now</Badge>
                </div>
                <h1 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                  Harbor Point Charging Hub
                </h1>
                <p className="mt-4 text-base leading-8 text-foreground-muted">
                  A modern fast-charge stop with lounge seating, café service, and reliable DC charging close to the waterfront.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Button size="lg" className="gap-2">
                    <Navigation className="h-4 w-4" />
                    Directions
                  </Button>
                  <Button variant="secondary" size="lg" className="gap-2">
                    <Heart className="h-4 w-4" />
                    Favorite
                  </Button>
                  <Button variant="secondary" size="lg" className="gap-2">
                    <Share2 className="h-4 w-4" />
                    Share
                  </Button>
                </div>

                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
                    <div className="flex items-center gap-2 text-sm text-foreground-muted">
                      <BatteryCharging className="h-4 w-4 text-brand-300" />
                      Charging speed
                    </div>
                    <p className="mt-2 text-lg font-semibold text-foreground">250 kW</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
                    <div className="flex items-center gap-2 text-sm text-foreground-muted">
                      <Clock3 className="h-4 w-4 text-electric-400" />
                      ETA
                    </div>
                    <p className="mt-2 text-lg font-semibold text-foreground">18 min to 80%</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
                    <div className="flex items-center gap-2 text-sm text-foreground-muted">
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      Verified
                    </div>
                    <p className="mt-2 text-lg font-semibold text-foreground">4.8/5 trust score</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Station information</CardTitle>
                <CardDescription>Address, access, and current status.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/6 p-4">
                  <MapPin className="mt-1 h-5 w-5 text-brand-300" />
                  <div>
                    <p className="font-medium text-foreground">210 Harbor Ave, San Francisco, CA</p>
                    <p className="mt-1 text-sm text-foreground-muted">24/7 access • Public station • 1.2 mi from downtown</p>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
                    <p className="text-sm text-foreground-muted">Availability</p>
                    <p className="mt-2 text-lg font-semibold text-foreground">6/8 plugs active</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
                    <p className="text-sm text-foreground-muted">Pricing</p>
                    <p className="mt-2 text-lg font-semibold text-foreground">$0.42/kWh • $0.18/min</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Connector list</CardTitle>
                <CardDescription>Choose the plug that best fits your vehicle.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-3">
                {connectors.map((connector) => (
                  <div key={connector.type} className="rounded-2xl border border-white/10 bg-white/6 p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-foreground">{connector.type}</p>
                      <Badge variant="muted">{connector.current}</Badge>
                    </div>
                    <p className="mt-3 text-sm text-foreground-muted">{connector.power}</p>
                    <p className="mt-1 text-sm text-foreground-muted">{connector.availability}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Photos</CardTitle>
                <CardDescription>Browse the station environment and amenities.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {['https://images.unsplash.com/photo-1550355291-bbee04a92027?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1519643381401-22c77e60520e?auto=format&fit=crop&w=900&q=80'].map((image, index) => (
                  <div key={image} className="overflow-hidden rounded-2xl border border-white/10">
                    <img src={image} alt={`Station view ${index + 1}`} className="h-40 w-full object-cover" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Amenities</CardTitle>
                <CardDescription>Comfort and convenience while you charge.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {amenities.map(({ label, icon: Icon }) => (
                  <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/6 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/12 text-brand-300">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-medium text-foreground">{label}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Community reports</CardTitle>
                <CardDescription>Real-time updates from fellow drivers.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {communityReports.map((report) => (
                  <div key={report.title} className="rounded-2xl border border-white/10 bg-white/6 p-4">
                    <p className="font-semibold text-foreground">{report.title}</p>
                    <p className="mt-2 text-sm text-foreground-muted">{report.detail}</p>
                    <p className="mt-3 text-sm font-medium text-brand-300">{report.author}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Reviews</CardTitle>
                <CardDescription>What drivers are saying.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {reviews.map((review) => (
                  <div key={review.name} className="rounded-2xl border border-white/10 bg-white/6 p-4">
                    <div className="flex items-center gap-2">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="mt-3 text-sm text-foreground-muted">“{review.text}”</p>
                    <p className="mt-3 text-sm font-medium text-foreground">{review.name}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Nearby attractions</CardTitle>
                <CardDescription>Great reasons to stay a little longer.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {nearbyAttractions.map((place) => (
                  <span key={place} className="rounded-full border border-white/10 bg-white/6 px-3 py-2 text-sm text-foreground-muted">
                    {place}
                  </span>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
