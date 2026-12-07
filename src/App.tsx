import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { products, type Product } from './data/products';
import { useReveal } from './hooks/useReveal';
import { scrollToId } from './lib/cx';
import { About } from './sections/About';
import { Catalog } from './sections/Catalog';
import { CustomOrder } from './sections/CustomOrder';
import { Hero } from './sections/Hero';
import { Materials } from './sections/Materials';
import { Plate } from './sections/Plate';
import { ProductModal } from './sections/ProductModal';

const hashProduct = () => {
  const m = window.location.hash.match(/^#object-(\d{3})$/);
  return m ? (products.find((p) => p.id === m[1]) ?? null) : null;
};

export function App() {
  useReveal();
  const [selected, setSelected] = useState<Product | null>(hashProduct);
  const [prefill, setPrefill] = useState<Product | null>(null);

  // Ссылка на изделие: #object-001
  const open = useCallback((p: Product) => {
    setSelected(p);
    history.replaceState(null, '', `#object-${p.id}`);
  }, []);

  const close = useCallback(() => {
    setSelected(null);
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }, []);

  const orderProduct = useCallback((p: Product) => {
    setPrefill(p);
    setSelected(null);
    history.replaceState(null, '', '#order');
    setTimeout(() => scrollToId('order'), 380);
  }, []);

  const clearPrefill = useCallback(() => setPrefill(null), []);

  useEffect(() => {
    const onHash = () => {
      const p = hashProduct();
      if (p) setSelected(p);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#catalog">
        Перейти к каталогу
      </a>
      <Header />
      <main>
        <Hero />
        <Catalog onOpen={open} />
        <About />
        <Materials />
        <CustomOrder prefill={prefill} onClearPrefill={clearPrefill} />
        <Plate />
      </main>
      <Footer />
      <ProductModal product={selected} onClose={close} onNavigate={open} onOrder={orderProduct} />
    </MotionConfig>
  );
}
