import React from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import Header from './components/layout/Header';
import Hero from './components/sections/Hero';
import Story from './components/sections/Story';
import Menu from './components/sections/Menu';
import Visit from './components/sections/Visit';
import Footer from './components/layout/Footer';
import useSiteMotion from './motion/useSiteMotion';

function Site() {
  useSiteMotion();
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Story />
        <Menu />
        <Visit />
      </main>
      <Footer />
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
