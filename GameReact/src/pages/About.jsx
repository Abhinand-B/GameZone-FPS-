import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import AboutSection from '../components/AboutSection';
import '../App.css';
import '../Home.css';

function About() {
  const { user } = useAuth();
  const savedHref = user ? '/buildpc?tab=saved' : '/login';

  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="gz-app">
      <SiteHeader />
      <main>
        <AboutSection savedHref={savedHref} />
      </main>
      <SiteFooter />
    </div>
  );
}

export default About;
