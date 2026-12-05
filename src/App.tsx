import { useCallback, useEffect, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { GearSection } from './components/GearSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PhotoLightbox } from './components/PhotoLightbox';
import { PhotoReel } from './components/PhotoReel';
import { FactsStrip } from './components/FactsStrip';
import { ServicesSection } from './components/ServicesSection';
import { DroneScrollHero } from './components/DroneScrollHero';
import { VideoModal } from './components/VideoModal';
import { WorksSection } from './components/WorksSection';
import { PHOTOS, SHOWREEL, type PhotoItem } from './config/siteData';
import { destroySmoothScroll, initSmoothScroll, lockScroll } from './lib/smoothScroll';

export function App() {
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    photo: PhotoItem;
    collection: PhotoItem[];
  } | null>(null);

  const overlayOpen = Boolean(activeVideoId || lightboxState);

  useEffect(() => {
    initSmoothScroll();
    return () => destroySmoothScroll();
  }, []);

  useEffect(() => {
    lockScroll(overlayOpen);
  }, [overlayOpen]);

  const handleOpenPhoto = useCallback((photo: PhotoItem, collection: PhotoItem[]) => {
    setLightboxState({ photo, collection });
  }, []);

  const handleSelectPhotoInLightbox = (photo: PhotoItem) => {
    setLightboxState((prev) => ({
      photo,
      collection: prev?.collection ?? PHOTOS,
    }));
  };

  return (
    <div className="min-h-screen bg-obsidian text-ink">
      <Navbar />

      <main>
        <HeroSection onOpenVideo={setActiveVideoId} />
        <DroneScrollHero onOpenShowreel={() => setActiveVideoId(SHOWREEL.videoId)} />
        <WorksSection onSelectVideo={setActiveVideoId} />
        <PhotoReel onOpenPhoto={handleOpenPhoto} />
        <ServicesSection />
        <FactsStrip />
        <GearSection />
        <ContactSection />
      </main>

      <Footer />

      <VideoModal
        videoId={activeVideoId}
        onClose={() => setActiveVideoId(null)}
        onSelectVideo={setActiveVideoId}
      />

      <PhotoLightbox
        photo={lightboxState?.photo ?? null}
        collection={lightboxState?.collection ?? PHOTOS}
        onClose={() => setLightboxState(null)}
        onSelectPhoto={handleSelectPhotoInLightbox}
      />
    </div>
  );
}

export default App;
