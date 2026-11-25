import { useState } from 'react';
import { HeroStage } from './components/HeroStage';
import { AboutSection } from './components/AboutSection';
import { FollowSection } from './components/FollowSection';
import { ListenModal } from './components/ListenModal';

export default function App() {
  const [listenModalOpen, setListenModalOpen] = useState(false);

  return (
    <main className="min-h-screen bg-black text-white selection:bg-[#DEC1FC] selection:text-[#1a0b1f]">
      <HeroStage onOpenListen={() => setListenModalOpen(true)} />
      <AboutSection />
      <FollowSection onOpenListenModal={() => setListenModalOpen(true)} />
      <ListenModal
        isOpen={listenModalOpen}
        onClose={() => setListenModalOpen(false)}
      />
    </main>
  );
}
