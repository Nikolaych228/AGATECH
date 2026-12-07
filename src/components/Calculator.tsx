import { useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { FaInstagram, FaVk, FaTelegramPlane, FaYoutube, FaTiktok } from 'react-icons/fa';
import LeadModal from './LeadModal';

const networks = [
  { name: 'Instagram', Icon: FaInstagram, brandClass: 'brand-instagram' },
  { name: 'ВКонтакте', Icon: FaVk, brandClass: 'brand-vk' },
  { name: 'Telegram', Icon: FaTelegramPlane, brandClass: 'brand-telegram' },
  { name: 'YouTube', Icon: FaYoutube, brandClass: 'brand-youtube' },
  { name: 'TikTok', Icon: FaTiktok, brandClass: 'brand-tiktok' },
];
const formats = ['Посты', 'Карусели', 'Stories', 'Reels', 'Видео'];
const extras = ['Стратегия', 'Аналитика', 'Рекламное продвижение', 'AI-анимация'];
const postOptions = [4, 8, 12, 16, 20];
const baseline = { networks: ['Instagram'], posts: 12, formats: ['Посты', 'Карусели', 'Stories'], extras: ['Стратегия'] };

// Editable demonstration tariff coefficients. Replace these values with the approved AGATECH rate card before publication.
const pricing = {
  base: 120_000,
  postStep: 2_500,
  network: { Instagram: 10_000, 'ВКонтакте': 18_000, Telegram: 16_000, YouTube: 22_000, TikTok: 19_000 } as Record<string, number>,
  format: { Посты: 6_000, Карусели: 8_000, Stories: 5_000, Reels: 11_000, Видео: 15_000 } as Record<string, number>,
  extra: { Стратегия: 0, Аналитика: 12_000, 'Рекламное продвижение': 20_000, 'AI-анимация': 16_000 } as Record<string, number>,
  strategyRemoval: -18_000,
  minimum: 45_000,
};

const baselineFormatCost = baseline.formats.reduce((sum, item) => sum + pricing.format[item], 0);
const baselineNetworkCost = pricing.network.Instagram;

function formatPrice(value: number) {
  return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(value);
}

export default function Calculator() {
  const [selectedNetworks, setSelectedNetworks] = useState<string[]>(baseline.networks);
  const [posts, setPosts] = useState(12);
  const [selectedFormats, setSelectedFormats] = useState<string[]>(baseline.formats);
  const [selectedExtras, setSelectedExtras] = useState<string[]>(baseline.extras);
  const [modalOpen, setModalOpen] = useState(false);

  const estimateValue = useMemo(() => {
    const networkCost = selectedNetworks.reduce((sum, name) => sum + (pricing.network[name] ?? 0), 0);
    const formatCost = selectedFormats.reduce((sum, name) => sum + (pricing.format[name] ?? 0), 0);
    const extraCost = selectedExtras.reduce((sum, name) => sum + (pricing.extra[name] ?? 0), 0);
    const strategyAdjustment = selectedExtras.includes('Стратегия') ? 0 : pricing.strategyRemoval;
    const total = pricing.base
      + (posts - baseline.posts) * pricing.postStep
      + (networkCost - baselineNetworkCost)
      + (formatCost - baselineFormatCost)
      + extraCost
      + strategyAdjustment;
    return Math.max(pricing.minimum, Math.round(total / 1_000) * 1_000);
  }, [selectedNetworks, posts, selectedFormats, selectedExtras]);

  const estimate = `от ${formatPrice(estimateValue)} ₽ / месяц`;
  const payload = { networks: selectedNetworks, posts, formats: selectedFormats, extras: selectedExtras, estimate, estimateValue };

  function toggle(value: string, setter: Dispatch<SetStateAction<string[]>>) {
    setter((current) => current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value]);
  }

  return (
    <>
      <section className="calculator-section" id="calculator">
        <div className="calc-orbit calc-orbit-top" aria-hidden="true" />
        <div className="calc-orbit calc-orbit-bottom" aria-hidden="true" />
        <div className="calculator-layout">
          <div className="calculator-copy">
            <h2>Соберите свою<br />систему продвижения</h2>
            <p>Выберите площадки, объём контента и необходимые инструменты. Мы рассчитаем стоимость и состав работ под ваши задачи.</p>
          </div>
          <div className="calculator-card">
            <div className="calc-row calc-networks">
              <h3>Социальные сети</h3>
              <div className="network-options">
                {networks.map(({ name, Icon, brandClass }) => {
                  const selected = selectedNetworks.includes(name);
                  return (
                    <button key={name} type="button" className={`network-option ${selected ? 'selected' : ''}`} onClick={() => toggle(name, setSelectedNetworks)} aria-pressed={selected}>
                      <Icon className={`brand-icon ${brandClass}`} />
                      <span>{name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="calc-row">
              <h3>Количество публикаций<br />в месяц</h3>
              <div className="segmented-options" role="group" aria-label="Количество публикаций в месяц">
                {postOptions.map((value) => <button key={value} type="button" className={posts === value ? 'active' : ''} onClick={() => setPosts(value)} aria-pressed={posts === value}>{value}</button>)}
              </div>
            </div>
            <div className="calc-row">
              <h3>Форматы</h3>
              <div className="choice-options" role="group" aria-label="Форматы контента">
                {formats.map((value) => <button key={value} type="button" className={`choice-chip ${selectedFormats.includes(value) ? 'selected' : ''}`} aria-pressed={selectedFormats.includes(value)} onClick={() => toggle(value, setSelectedFormats)}>{value}</button>)}
              </div>
            </div>
            <div className="calc-row">
              <h3>Дополнительные<br />услуги</h3>
              <div className="choice-options extras-options" role="group" aria-label="Дополнительные услуги">
                {extras.map((value) => <button key={value} type="button" className={`choice-chip ${selectedExtras.includes(value) ? 'selected' : ''}`} aria-pressed={selectedExtras.includes(value)} onClick={() => toggle(value, setSelectedExtras)}>{value}</button>)}
              </div>
            </div>
            <div className="calc-total">
              <div className="estimate-block">
                <span>Ориентировочная стоимость</span>
                <strong key={estimateValue} className="estimate-value" aria-live="polite" aria-atomic="true">{estimate}</strong>
                <small>Предварительная оценка по демонстрационной модели. Итоговую стоимость подтвердит менеджер.</small>
              </div>
              <div className="calc-action">
                <button className="button button-primary" type="button" onClick={() => setModalOpen(true)}>Получить подробный расчёт <span>→</span></button>
                <small>Уточним детали и предложим оптимальный состав работ</small>
              </div>
            </div>
          </div>
        </div>
      </section>
      <LeadModal open={modalOpen} onClose={() => setModalOpen(false)} payload={payload} />
    </>
  );
}
