import * as React from 'react';

const LazyScene3D = React.lazy(() => import('@/components/marketing/background/Scene3D').then((mod) => ({ default: mod.Scene3D })));

type WebGLBackgroundProps = {
  scrollProgress: number;
};

function canRenderWebGL() {
  if (typeof window === 'undefined') return false;
  const canvas = document.createElement('canvas');
  return Boolean(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
}

function useDeviceProfile() {
  const [profile, setProfile] = React.useState({
    ready: false,
    reducedMotion: true,
    supported: false,
    weakDevice: true,
  });

  React.useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reducedMotion = media.matches;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
    const cores = navigator.hardwareConcurrency ?? 4;
    const supported = canRenderWebGL();
    const weakDevice = cores <= 4 || memory <= 4;
    setProfile({
      ready: true,
      reducedMotion,
      supported,
      weakDevice,
    });
  }, []);

  return profile;
}

function StaticFallback() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(33,212,253,0.16),transparent_30%),radial-gradient(circle_at_65%_32%,rgba(245,158,11,0.08),transparent_22%),linear-gradient(180deg,rgba(7,11,18,0.96)_0%,rgba(4,7,12,1)_100%)]" />
  );
}

export function WebGLBackground({ scrollProgress }: WebGLBackgroundProps) {
  const { ready, reducedMotion, supported, weakDevice } = useDeviceProfile();
  const particleCount = weakDevice ? 56 : 160;

  if (!ready || !supported || weakDevice) {
    return <StaticFallback />;
  }

  return (
    <React.Suspense fallback={<StaticFallback />}>
      <LazyScene3D scrollProgress={scrollProgress} reducedMotion={reducedMotion} particleCount={particleCount} />
    </React.Suspense>
  );
}
