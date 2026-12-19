import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import Hero from './components/sections/Hero';
import Header from './components/layout/Header';
import About from './components/About';
import Main from './components/main';
import Footer from './components/footer';

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
      <Router>
        <Header />
        <Hero />
        <About />
        <Main />
        <Footer />
      </Router>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
