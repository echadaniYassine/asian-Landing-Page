import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Hero from './components/hero';
import Header from './components/header';
import About from './components/About';
import Main from './components/main';
import Footer from './components/footer';

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Header />
        <Hero />
        <About />
        <Main />
        <Footer />
      </Router>
    </ThemeProvider>
  );
}

export default App;
