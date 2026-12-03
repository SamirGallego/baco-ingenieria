import React from 'react';
import { ThemeProvider } from 'styled-components';
import GlobalStyles from './styles/GlobalStyles';
import Header from './components/Header';
import Hero from './components/Hero';
import Pillars from './components/Pillars';
import About from './components/About';
import Services from './components/Services';
import Gallery from './components/Gallery';
import Process from './components/Process';
import Team from './components/Team';
import CallToAction from './components/CallToAction';
import Faq from './components/Faq';
import Contact from './components/Contact';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import company from './data/company';

const theme = {
  colors: {
    primary: 'var(--color-primary)',
    secondary: 'var(--color-secondary)',
    accent: 'var(--color-accent)',
    light: 'var(--color-light)',
    dark: 'var(--color-dark)'
  }
};

function App() {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <div className="app">
        <Header />
        <main>
          <Hero />
          <Pillars />
          <About />
          <Services />
          <Gallery />
          <Process />
          <Team />
          <CallToAction />
          <Faq />
          <Contact />
        </main>
        <Footer />
        <WhatsAppButton phoneNumber={company.whatsapp} />
      </div>
    </ThemeProvider>
  );
}

export default App;
