import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/layout';
import VehicleGarage from '@/features/garage/VehicleGarage';

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <VehicleGarage />
      </ErrorBoundary>
    </QueryClientProvider>
  );
}
