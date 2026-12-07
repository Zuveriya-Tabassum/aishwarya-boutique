import { motion } from "framer-motion";
import ScrollProgress from "./components/ScrollProgress";
import Header from "./components/Header";
import Hero from "./components/Hero";
import About from "./components/About";
import Services from "./components/Services";
import Machines from "./components/Machines";
import DesignGallery from "./components/DesignGallery";
import BlousePreviews from "./components/BlousePreviews";
import WhyUs from "./components/WhyUs";
import Process from "./components/Process";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import FloatingWhatsApp from "./components/FloatingWhatsApp";
import { SiteProvider } from "./lib/site";
import LoginModal from "./owner/LoginModal";
import EditBar from "./owner/EditBar";
import Toasts from "./owner/Toasts";

export default function App() {
  return (
    <SiteProvider>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative min-h-screen bg-ivory"
      >
        <ScrollProgress />
        <Header />

        <main>
          <Hero />
          <About />
          <Services />
          <Machines />
          <DesignGallery />
          <BlousePreviews />
          <WhyUs />
          <Process />
          <Contact />
        </main>

        <Footer />
        <FloatingWhatsApp />

        <EditBar />
        <LoginModal />
        <Toasts />
      </motion.div>
    </SiteProvider>
  );
}
