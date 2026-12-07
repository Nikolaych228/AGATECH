import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Atom,
  BarChart3,
  Layers,
  Mail,
  Menu,
  Phone,
  Target,
  Users,
  X,
} from 'lucide-react';
import { FaInstagram, FaVk, FaTelegramPlane, FaYoutube, FaTiktok } from 'react-icons/fa';
import OrbScene from './components/OrbScene';
import Calculator from './components/Calculator';
import NetworkBackground from './components/NetworkBackground';

gsap.registerPlugin(ScrollTrigger);

const serviceCards = [
  {
    number: '01',
    title: 'SMM-стратегия',
    text: 'Аудит, позиционирование, контент-план и KPI.',
    Icon: BarChart3,
  },
  {
    number: '02',
    title: 'Контент-продакшн',
    text: 'Тексты, дизайн, motion и съёмки.',
    Icon: Layers,
  },
  {
    number: '03',
    title: 'Таргетированная реклама',
    text: 'Запуск, тесты, оптимизация и масштабирование.',
    Icon: Target,
  },
  {
    number: '04',
    title: 'Комьюнити-менеджмент',
    text: 'Сообщения, комментарии и работа с аудиторией.',
    Icon: Users,
  },
];

const contentSlides = [
  {
    title: 'Посты и визуалы',
    text: 'Дизайн публикаций, карусели и визуальные серии, которые формируют узнаваемый стиль бренда и удерживают внимание аудитории.',
    image: `${import.meta.env.BASE_URL}assets/content-posts.svg`,
  },
  {
    title: 'Stories и Reels',
    text: 'Сценарии, съёмка и монтаж вертикальных видео и Stories — для регулярного контакта, охватов и вовлечения.',
    image: `${import.meta.env.BASE_URL}assets/content-stories.svg`,
  },
  {
    title: 'Motion и анимация',
    text: 'Анимированная графика, motion-элементы и динамичные обложки, которые выделяют бренд в ленте.',
    image: `${import.meta.env.BASE_URL}assets/content-motion.svg`,
  },
  {
    title: 'Видео и съёмки',
    text: 'Идея, организация съёмки, монтаж и адаптация роликов под площадки — от коротких форматов до имиджевого видео.',
    image: `${import.meta.env.BASE_URL}assets/content-video.svg`,
  },
];

const aiServices = [
  {
    title: 'AI-генерация изображений',
    subtitle: 'AI Content Production ↗',
    description: 'Создаём уникальные визуальные концепции, рекламные изображения и графику, которые передают характер бренда и решают задачи коммуникации.',
    tags: ['Рекламные визуалы', 'Концепт-арт', 'Предметная генерация', 'Имиджевые изображения', 'Визуальные серии', 'Фирменные персонажи'],
    items: [['Разработка визуальной концепции', 'Стилистика, референсы и визуальное направление'], ['Генерация и постобработка', 'Создание, отбор и доведение изображений до финального качества']],
  },
  {
    title: 'AI-анимация',
    subtitle: 'AI Motion Production ↗',
    description: 'Оживляем статичные изображения и создаём динамичные визуальные материалы для digital-коммуникаций.',
    tags: ['Анимация изображений', 'Motion-сцены', 'Анимированные баннеры', 'Короткие ролики', 'Динамичные заставки', 'Визуальные переходы'],
    items: [['Подготовка исходного визуала', 'Анализ материалов и подготовка сцены'], ['Генерация движения', 'Создание анимации, постобработка и финальная сборка']],
  },
  {
    title: 'Визуальные спецэффекты',
    subtitle: 'Visual Effects ↗',
    description: 'Создаём и интегрируем визуальные эффекты, которые усиливают идею, выделяют контент и помогают сформировать узнаваемый образ бренда.',
    tags: ['Генеративные эффекты', 'Замена фона', 'Световые эффекты', 'Композитинг', 'Ретушь', 'Сложные композиции'],
    items: [['Разработка визуального решения', 'Подбор стилистики и создание концепции'], ['Создание и интеграция эффектов', 'Финальная обработка и проверка качества']],
  },
  {
    title: 'AI-видеопродакшн',
    subtitle: 'AI Video Production ↗',
    description: 'Создаём рекламные и имиджевые видеоматериалы с использованием AI-инструментов — от визуальной идеи до финального монтажа.',
    tags: ['Рекламные ролики', 'Продуктовые видео', 'Видео для соцсетей', 'AI-сцены', 'Монтаж', 'Адаптация форматов'],
    items: [['Разработка сценария', 'Сюжет, визуальная идея и раскадровка'], ['Генерация видеосцен', 'Монтаж, адаптация и финализация']],
  },
  {
    title: 'Адаптация контента',
    subtitle: 'Content Adaptation ↗',
    description: 'Адаптируем готовые материалы под разные социальные сети, форматы и задачи, сохраняя единый визуальный стиль бренда.',
    tags: ['Адаптация размеров', 'Вертикальные форматы', 'Серии публикаций', 'Креативные версии', 'Локализация', 'Ресайз и компоновка'],
    items: [['Анализ исходных материалов', 'Проверка форматов и особенностей площадок'], ['Адаптация под площадки', 'Экспорт, проверка и передача готовых материалов']],
  },
];

const platforms = [
  { name: 'Instagram', Icon: FaInstagram, color: 'instagram' },
  { name: 'ВКонтакте', Icon: FaVk, color: 'vk' },
  { name: 'Telegram', Icon: FaTelegramPlane, color: 'telegram' },
  { name: 'YouTube', Icon: FaYoutube, color: 'youtube' },
  { name: 'TikTok', Icon: FaTiktok, color: 'tiktok' },
];

function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const mobileOpenRef = useRef(mobileOpen);

  useEffect(() => {
    mobileOpenRef.current = mobileOpen;
  }, [mobileOpen]);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      if (mobileOpenRef.current) {
        lastY = currentY;
        return;
      }
      if (currentY < 70 || currentY < lastY - 6) setHidden(false);
      else if (currentY > lastY + 6) setHidden(true);
      lastY = currentY;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className={`site-header ${hidden && !mobileOpen ? 'is-hidden' : ''}`}>
      <div className="header-inner">
        <a href="#top" className="brand-lockup" aria-label="AGATECH — на главную" onClick={closeMenu}>
          <span className="brand-logo"><Atom size={25} strokeWidth={1.6} /><b>AGATECH</b></span>
          <span className="brand-divider" />
          <span className="brand-caption">Создаем и улучшаем<br />цифровые продукты</span>
        </a>
        <nav className={`main-nav ${mobileOpen ? 'is-open' : ''}`} aria-label="Основная навигация">
          <a href="/about" onClick={closeMenu}>О НАС</a>
          <a href="/cases" onClick={closeMenu}>КЕЙСЫ</a>
          <a href="#services" onClick={closeMenu}>УСЛУГИ</a>
          <a href="/blog" onClick={closeMenu}>БЛОГ</a>
          <a href="/contacts" onClick={closeMenu}>КОНТАКТЫ</a>
        </nav>
        <div className="header-actions">
          <a className="header-icon" href="mailto:support@agatech.ru" aria-label="Написать на e-mail"><Mail size={21} fill="currentColor" /></a>
          <a className="header-icon" href="/contacts" aria-label="Позвонить"><Phone size={21} fill="currentColor" /></a>
          <a href="#calculator" className="new-client-link" onClick={closeMenu}>Я НОВЫЙ КЛИЕНТ</a>
        </div>
        <button className="mobile-menu-toggle" type="button" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={mobileOpen}>
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}


function Hero() {
  return (
    <section className="hero-section" id="top">
      <NetworkBackground />

      <div className="hero-copy">
        <h1>
          SMM, который<br />
          работает на <span className="gradient-text">рост</span>
        </h1>

        <p>
          Стратегия, контент и продвижение в соцсетях,
          которые приводят аудиторию, заявки и продажи.
        </p>

        <div className="hero-actions">
          <a href="#calculator" className="button button-primary">
            Обсудить SMM <ArrowRight size={20} />
          </a>
          <a href="#services" className="button button-outline">
            Наши услуги
          </a>
        </div>
      </div>
    </section>
  );
}


function Services() {
  return (
    <section className="services-section" id="services" aria-labelledby="services-title">
      <NetworkBackground />
      <div className="services-layout">
        <div className="services-copy">
          <h2 id="services-title">SMM-услуги под задачи <span className="gradient-text">бизнеса</span></h2>
          <p>Комплексное продвижение в социальных сетях для роста узнаваемости, вовлечённости и продаж.</p>
        </div>
        <div className="services-visual-space" aria-hidden="true" />
        <div className="service-cards">
          {serviceCards.map(({ number, title, text, Icon }) => (
            <article className="service-card" key={number}>
              <div className="service-card-icon-wrap"><Icon className="service-card-icon" size={26} strokeWidth={2.2} /></div>
              <div className="service-card-copy">
                <span className="service-card-number">{number}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContentDirections() {
  const [active, setActive] = useState(0);
  const [cardVisible, setCardVisible] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const pointerStart = useRef<{ pointerId: number; x: number } | null>(null);
  const transitionTimer = useRef<number | null>(null);
  const slide = contentSlides[active];

  useEffect(() => () => {
    if (transitionTimer.current !== null) window.clearTimeout(transitionTimer.current);
  }, []);

  function changeSlide(index: number) {
    const nextIndex = Math.max(0, Math.min(contentSlides.length - 1, index));
    if (nextIndex === active || transitionTimer.current !== null) return;

    // Сначала растворяем только карточку. Её геометрия и положение не меняются.
    setCardVisible(false);
    transitionTimer.current = window.setTimeout(() => {
      setActive(nextIndex);
      setDragOffset(0);
      setCardVisible(true);
      transitionTimer.current = null;
    }, 220);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest('a, button')) return;
    if (transitionTimer.current !== null) return;

    pointerStart.current = { pointerId: event.pointerId, x: event.clientX };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const start = pointerStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    setDragOffset(event.clientX - start.x);
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const start = pointerStart.current;
    if (!start || start.pointerId !== event.pointerId) return;

    const delta = event.clientX - start.x;
    pointerStart.current = null;
    setDragging(false);

    if (Math.abs(delta) > 48) {
      const nextIndex = Math.max(0, Math.min(contentSlides.length - 1, active + (delta < 0 ? 1 : -1)));
      if (nextIndex === active) {
        setDragOffset(0);
        return;
      }
      setCardVisible(false);
      // Телефонный слайд уже следует за курсором. После смены индекса он мягко
      // доводится до новой позиции, а карточка появляется на прежнем месте.
      transitionTimer.current = window.setTimeout(() => {
        setActive(nextIndex);
        setDragOffset(0);
        setCardVisible(true);
        transitionTimer.current = null;
      }, 220);
    } else {
      setDragOffset(0);
    }
  }

  function handlePointerCancel() {
    pointerStart.current = null;
    setDragging(false);
    setDragOffset(0);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      changeSlide(active + 1);
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      changeSlide(active - 1);
    }
  }

  return (
    <section className="content-directions" id="content-directions" aria-labelledby="content-direction-heading">
      <div className="content-direction-title" id="content-direction-heading">Контент-направления</div>
      <div
        className={`phone-stage ${dragging ? 'is-dragging' : ''}`}
        role="region"
        aria-label="Карусель контент-направлений. Зажмите и перетаскивайте влево или вправо."
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        <div
          className="phone-track"
          style={{ transform: `translate3d(calc(-${active * 25}% + ${dragOffset}px), 0, 0)` }}
          aria-hidden="true"
        >
          {contentSlides.map((item) => (
            <div className="phone-slide" key={item.title}>
              <img
                className="phone-product-image"
                src={item.image}
                alt=""
                draggable={false}
              />
            </div>
          ))}
        </div>

        {/* Карточка находится вне движущейся ленты: её координаты всегда фиксированы. */}
        <article className={`content-info-card ${cardVisible ? 'is-visible' : 'is-hidden'}`} aria-live="polite" aria-atomic="true">
          <span className="content-card-number">{String(active + 1).padStart(2, '0')}</span>
          <h3>{slide.title}</h3>
          <p>{slide.text}</p>
          <a href="#calculator">Подробнее <ArrowRight size={21} /></a>
        </article>
      </div>
      <div className="content-indicators" role="group" aria-label="Выбрать контент-направление">
        {contentSlides.map((item, index) => (
          <button
            key={item.title}
            type="button"
            className={active === index ? 'active' : ''}
            aria-label={`Слайд ${index + 1}: ${item.title}`}
            aria-pressed={active === index}
            onClick={() => changeSlide(index)}
          />
        ))}
      </div>
    </section>
  );
}

function AIProduction() {
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const activeRef = useRef(active);

  useEffect(() => { activeRef.current = active; }, [active]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const media = gsap.matchMedia();
    media.add('(min-width: 901px)', () => {
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const next = Math.min(aiServices.length - 1, Math.floor(self.progress * aiServices.length));
          if (next !== activeRef.current) {
            activeRef.current = next;
            setActive(next);
          }
        },
      });
      return () => trigger.kill();
    });
    return () => media.revert();
  }, []);

  const current = aiServices[active];

  const goToService = (index: number) => {
    setActive(index);
    activeRef.current = index;
    const section = sectionRef.current;
    if (!section || window.matchMedia('(max-width: 900px)').matches) return;
    const sectionTop = window.scrollY + section.getBoundingClientRect().top;
    const scrollDistance = section.offsetHeight - window.innerHeight;
    const progress = (index + 0.5) / aiServices.length;
    window.scrollTo({ top: sectionTop + scrollDistance * progress, behavior: 'smooth' });
  };

  return (
    <section className="ai-section" id="ai-production" ref={sectionRef}>
      <div className="ai-inner">
        <NetworkBackground />
        <h2 className="ai-main-title">AI-продакшн</h2>
        <div className="ai-layout">
          <div className="ai-menu" role="tablist" aria-label="Направления AI-продакшна">
            {aiServices.map((service, index) => (
              <button key={service.title} type="button" role="tab" aria-selected={active === index} className={active === index ? 'active' : ''} onClick={() => goToService(index)}>
                <span>{service.title}</span>
              </button>
            ))}
          </div>
          <div className="ai-content" key={current.title} role="tabpanel">
            <h3>{current.title}</h3>
            <a className="ai-subtitle" href="#calculator">{current.subtitle}</a>
            <p className="ai-description">{current.description}</p>
            <div className="ai-tags">{current.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            <h4>Что входит</h4>
            <div className="ai-items">
              {current.items.map(([title, description]) => (
                <div className="ai-item" key={title}><strong>{title}</strong><span>{description}</span></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SocialPlatforms() {
  return (
    <section className="platforms-section" id="platforms">
      <NetworkBackground />
      <div className="platforms-inner">
        <h2>С какими соцсетями работаем</h2>
        <p>Создаём контент, продвигаем и запускаем рекламные кампании на ключевых площадках</p>
        <div className="platform-cards">
          {platforms.map(({ name, Icon, color }) => (
            <a className="platform-card" href="#calculator" key={name}><Icon className={`platform-logo ${color}`} /><strong>{name}</strong></a>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer" id="footer">
      <NetworkBackground />
      <div className="footer-inner">
        <div className="footer-contact">
          <h2>НАПИСАТЬ НАМ<br /><a href="mailto:support@agatech.ru">SUPPORT@AGATECH.RU</a></h2>
          <div className="footer-socials">
            <a href="#" aria-label="ВКонтакте"><FaVk /></a>
            <a href="#" aria-label="Telegram"><FaTelegramPlane /></a>
            <a href="#" aria-label="MAX" className="max-social-mark">M</a>
          </div>
          <a href="#" className="organization-button">КАРТОЧКА ОРГАНИЗАЦИИ</a>
        </div>
        <div className="footer-columns">
          <nav className="footer-column" aria-label="О компании">
            <a href="/about">О нас</a><a href="/cases">Кейсы</a><a href="#services">Услуги</a><a href="/blog">Блог</a><a href="/contacts">Контакты</a>
          </nav>
          <nav className="footer-column" aria-label="Другие проекты">
            <a href="#">Наш промо сайт</a><a href="#">Мы в Сахалине</a><a href="#">Комплексные решения</a><a href="#">Старая версия сайта</a>
          </nav>
          <div className="footer-column footer-addresses">
            <p><strong>Ульяновск</strong><span>ул. Ленина, д. 89, 4 этаж<br />432017</span></p>
            <p><strong>Москва</strong><span>Москва-сити, башня Москва, оф. 413<br />123317</span></p>
            <p><strong>Южно-Сахалинск</strong><span>ул. Милицейская, 11-а 6,<br />930207</span></p>
          </div>
        </div>
        <div className="footer-bottom"><span>© AGATECH 2009 - 2026</span><a href="#">Политика обработки персональных данных</a><span>Все права защищены. 2026 г</span></div>
      </div>
    </footer>
  );
}

export default function App() {
  const orbitalRef = useRef<HTMLDivElement>(null);
  const orbitProgressRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set('.hero-copy > *, .hero-metric, .service-card, .platform-card', { clearProps: 'all' });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.from('.hero-copy > *', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        delay: 0.15,
      });
      gsap.from('.hero-metric', {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.11,
        ease: 'power3.out',
        delay: 0.3,
      });

      gsap.fromTo('.service-card',
        { y: 34, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.72,
          stagger: 0.13,
          ease: 'power3.out',
          scrollTrigger: { trigger: '#services', start: 'top 72%', toggleActions: 'play none none reverse' },
        },
      );
      gsap.to('.service-card', {
        y: -16,
        autoAlpha: 0,
        stagger: 0.04,
        ease: 'none',
        scrollTrigger: { trigger: '#services', start: 'bottom 30%', end: 'bottom top', scrub: 0.7 },
      });

     
gsap.fromTo(
  '.ai-main-title, .ai-menu, .ai-content',
  {
    autoAlpha: 0,
    clipPath: 'inset(100% 0% 0% 0%)',
  },
  {
    autoAlpha: 1,
    clipPath: 'inset(0% 0% 0% 0%)',
    duration: 0.85,
    stagger: 0.12,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: '#ai-production',
      start: 'top 76%',
      once: true,
    },
  }
);



if (orbitalRef.current) {
  const orbitTimeline = gsap.timeline({
    scrollTrigger: {
      trigger: '#top',
      start: 'top top',
      endTrigger: '#content-directions',
      end: 'top top',
      scrub: 1.5,
      invalidateOnRefresh: true,
    },
  });

  orbitTimeline
    .to(orbitProgressRef, {
      current: 1,
      duration: 0.72,
      ease: 'none',
    }, 0)

    .to(orbitalRef.current, {
      x: () =>
        window.innerWidth <= 900
          ? 0
          : -Math.min(400, window.innerWidth * 0.22),

      y: () =>
        window.innerWidth <= 900 ? 0 : -30,

      scale: () =>
        window.innerWidth <= 900 ? 0.78 : 0.80,

      duration: 0.72,
      ease: 'none',
    }, 0)

    .to(orbitalRef.current, {
      autoAlpha: 0,
      scale: 0.74,
      duration: 0.14,
      ease: 'none',
    }, 0.86);



      }

      gsap.from('.platform-card', {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.platforms-section', start: 'top 72%' },
      });
    });

    return () => ctx.revert();
  }, []);


  return (
    <div className="page-shell">
      <div className="orbital-fixed" ref={orbitalRef} aria-hidden="true"><OrbScene scrollProgressRef={orbitProgressRef} /></div>
      <Header />
      <main>
        <Hero />
        <Services />
        <ContentDirections />
        <AIProduction />
        <SocialPlatforms />
        <Calculator />
      </main>
      <Footer />
    </div>
  );
}
