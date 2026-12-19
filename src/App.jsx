import React from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import Header from './components/layout/Header';
import Hero from './components/sections/Hero';
import Story from './components/sections/Story';
import Craft from './components/sections/Craft';
import Menu from './components/sections/Menu';
import Closing from './components/sections/Closing';
import Visit from './components/sections/Visit';
import Footer from './components/layout/Footer';
import SceneBackground from './components/layout/SceneBackground';
import useSiteMotion from './motion/useSiteMotion';

function Site() {
  useSiteMotion();
  return (
    <>
      <SceneBackground />
      <Header />
      <main id="main" className="relative z-10">
        <Hero />
        <Story />
        <Craft />
        <Menu />
        <Closing />
        <Visit />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Site />
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
