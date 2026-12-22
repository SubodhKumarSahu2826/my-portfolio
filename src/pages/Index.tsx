import ParticleBackground from '@/components/ParticleBackground';
import FloatingTechElements from '@/components/FloatingTechElements';
import Navigation from '@/components/Navigation';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Skills from '@/components/Skills';
import Projects from '@/components/Projects';
import Experience from '@/components/Experience';
import Achievements from '@/components/Achievements';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import PortfolioChatbot from '@/components/PortfolioChatbot';
import { AvatarChatProvider } from '@/context/AvatarChatContext';

const Index = () => {
  return (
    <AvatarChatProvider>
      <div className="relative min-h-screen">
        <ParticleBackground />
        <FloatingTechElements />
        <Navigation />
        
        <main className="relative z-10">
          <Hero />
          <About />
          <Skills />
          <Projects />
          <Experience />
          <Achievements />
          <Contact />
          <Footer />
        </main>

        <PortfolioChatbot />
      </div>
    </AvatarChatProvider>
  );
};

export default Index;
