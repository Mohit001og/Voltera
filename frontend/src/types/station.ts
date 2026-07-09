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
}
