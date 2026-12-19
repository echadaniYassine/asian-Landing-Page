import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import Header from './components/layout/Header';
import Hero from './components/sections/Hero';
import Story from './components/sections/Story';
import Menu from './components/sections/Menu';
import Visit from './components/sections/Visit';
import Footer from './components/layout/Footer';

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Router>
          <Header />
          <main id="main">
            <Hero />
            <Story />
            <Menu />
            <Visit />
          </main>
          <Footer />
        </Router>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
