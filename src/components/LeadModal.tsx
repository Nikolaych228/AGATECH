import { type FormEvent, useState } from 'react';
import { X } from 'lucide-react';

export type LeadPayload = {
  networks: string[];
  posts: number;
  formats: string[];
  extras: string[];
  estimate: string;
  estimateValue: number;
};

type Props = {
  open: boolean;
  onClose: () => void;
  payload: LeadPayload;
};

export default function LeadModal({ open, onClose, payload }: Props) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [comment, setComment] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');

  if (!open) return null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!phone.trim() && !email.trim()) {
      setError('Укажите телефон или e-mail для связи.');
      return;
    }
    if (!consent) {
      setError('Необходимо согласие на обработку персональных данных.');
      return;
    }
    setStatus('loading');
    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, company, comment, consent, calculator: payload }),
      });
      if (!response.ok) throw new Error('Не удалось отправить заявку.');
      setStatus('success');
    } catch {
      setStatus('error');
      setError('Не удалось отправить заявку. Проверьте соединение и попробуйте ещё раз.');
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="lead-modal" role="dialog" aria-modal="true" aria-labelledby="lead-title">
        <button className="modal-close" type="button" aria-label="Закрыть" onClick={onClose}><X size={20} /></button>
        {status === 'success' ? (
          <div className="modal-success">
            <span className="success-mark">✓</span>
            <h2 id="lead-title">Спасибо!</h2>
            <p>Заявка отправлена. Мы свяжемся с вами и уточним детали расчёта.</p>
            <button className="button button-primary" onClick={onClose}>Закрыть</button>
          </div>
        ) : (
          <>
            <h2 id="lead-title">Получить подробный расчёт</h2>
            <p className="modal-intro">Оставьте контакты — мы уточним задачи и подготовим предложение.</p>
            <div className="modal-summary">
              <span>Ваш набор услуг</span>
              <strong>{payload.estimate}</strong>
              <small>{payload.networks.join(', ') || 'Площадки не выбраны'} · {payload.posts} публикаций / месяц</small>
              <small>Форматы: {payload.formats.join(', ') || 'не выбраны'}</small>
              <small>Дополнительные услуги: {payload.extras.join(', ') || 'не выбраны'}</small>
            </div>
            <form onSubmit={submit}>
              <label>Имя <b>*</b><input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Как к вам обращаться" /></label>
              <div className="form-two-cols">
                <label>Телефон<input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+7 (___) ___-__-__" /></label>
                <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.ru" /></label>
              </div>
              <label>Название компании<input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Необязательно" /></label>
              <label>Комментарий<textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} placeholder="Расскажите о задаче (необязательно)" /></label>
              <label className="consent-row"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> <span>Согласен(на) на обработку персональных данных <b>*</b></span></label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="button button-primary modal-submit" type="submit" disabled={status === 'loading'}>{status === 'loading' ? 'Отправляем…' : 'Отправить заявку'} <span>→</span></button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
