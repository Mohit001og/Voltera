export interface Station {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  latitude: number;
  longitude: number;
  status: string;
  is_public: boolean;
  access_hours: string | null;
  distance_meters: number | null;
  
  // Custom Indian Network extensions
  network?: string;
  rating?: number;
  charging_speed_kw?: number;
  price_per_kwh?: number;
  amenities?: string[];
  reliability_score?: number;
  plug_count?: number;
  reviews_count?: number;
  connector_types?: string[];
}

export const getNetworkMetadata = (networkName: string) => {
  const name = networkName.toLowerCase();
  if (name.includes('tata power')) {
    return { shortName: 'Tata Power', color: 'text-brand-300 border-brand-500/30 bg-brand-500/10', dotColor: 'bg-brand-400' };
  } else if (name.includes('chargezone')) {
    return { shortName: 'ChargeZone', color: 'text-blue-300 border-blue-500/30 bg-blue-500/10', dotColor: 'bg-blue-400' };
  } else if (name.includes('statiq')) {
    return { shortName: 'Statiq', color: 'text-amber-300 border-amber-500/30 bg-amber-500/10', dotColor: 'bg-amber-400' };
  } else if (name.includes('zeon')) {
    return { shortName: 'Zeon', color: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10', dotColor: 'bg-emerald-400' };
  } else if (name.includes('bolt.earth')) {
    return { shortName: 'Bolt.Earth', color: 'text-teal-300 border-teal-500/30 bg-teal-500/10', dotColor: 'bg-teal-400' };
  } else if (name.includes('kazam')) {
    return { shortName: 'Kazam', color: 'text-orange-300 border-orange-500/30 bg-orange-500/10', dotColor: 'bg-orange-400' };
  } else if (name.includes('jio-bp')) {
    return { shortName: 'Jio-bp Pulse', color: 'text-sky-300 border-sky-500/30 bg-sky-500/10', dotColor: 'bg-sky-400' };
  } else if (name.includes('glida')) {
    return { shortName: 'GLIDA', color: 'text-indigo-300 border-indigo-500/30 bg-indigo-500/10', dotColor: 'bg-indigo-400' };
  } else if (name.includes('pulse energy')) {
    return { shortName: 'Pulse Energy', color: 'text-violet-300 border-violet-500/30 bg-violet-500/10', dotColor: 'bg-violet-400' };
  } else if (name.includes('servotech')) {
    return { shortName: 'Servotech', color: 'text-red-300 border-red-500/30 bg-red-500/10', dotColor: 'bg-red-400' };
  } else if (name.includes('shell')) {
    return { shortName: 'Shell Recharge', color: 'text-yellow-300 border-yellow-500/30 bg-yellow-500/10', dotColor: 'bg-yellow-400' };
  } else if (name.includes('fortum')) {
    return { shortName: 'Fortum India', color: 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10', dotColor: 'bg-cyan-400' };
  }
  return { shortName: networkName, color: 'text-white border-white/10 bg-white/5', dotColor: 'bg-white' };
};
