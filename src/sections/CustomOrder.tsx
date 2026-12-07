import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { Button } from '../components/ui/Button';
import { Close } from '../components/ui/Icon';
import { Lines, SectionIndex } from '../components/ui/Typo';
import { brand } from '../config/brand';
import { order } from '../data/content';
import { article, type CategoryId, type Product } from '../data/products';
import { cx } from '../lib/cx';
import s from './CustomOrder.module.css';

const typeByCategory: Record<CategoryId, string> = {
  wallets: 'Кошелёк',
  cardholders: 'Картхолдер',
  belts: 'Ремень',
  bags: 'Сумка',
  covers: 'Обложка',
  accessories: 'Аксессуар',
};

interface FormState {
  type: string;
  color: string;
  material: string;
  personalization: string;
  personalText: string;
  wishes: string;
  name: string;
  method: string;
  contact: string;
  consent: boolean;
}

const initial: FormState = {
  type: '',
  color: '',
  material: '',
  personalization: order.personalization[0],
  personalText: '',
  wishes: '',
  name: '',
  method: order.contactMethods[0],
  contact: '',
  consent: false,
};

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'offline';

const contactHint: Record<string, { label: string; placeholder: string; type: string; auto: string }> = {
  Telegram: { label: 'Ник в Telegram', placeholder: '@username', type: 'text', auto: 'off' },
  Почта: { label: 'Электронная почта', placeholder: 'name@mail.ru', type: 'email', auto: 'email' },
  Телефон: { label: 'Номер телефона', placeholder: '+7 900 000-00-00', type: 'tel', auto: 'tel' },
};

function buildText(f: FormState, ref: Product | null) {
  const lines = [
    `Заявка на индивидуальный заказ — ${brand.name}`,
    ref ? `Изделие из каталога: OBJECT / ${ref.id} — ${ref.name} «${ref.model}» (${article(ref)})` : null,
    `Тип изделия: ${f.type || '—'}`,
    `Цвет: ${f.color || '—'}`,
    `Материал: ${f.material || '—'}`,
    `Персонализация: ${f.personalization}${f.personalText ? ` — «${f.personalText}»` : ''}`,
    f.wishes ? `Пожелания: ${f.wishes}` : null,
    `Имя: ${f.name}`,
    `Связь: ${f.method} — ${f.contact}`,
  ];
  return lines.filter(Boolean).join('\n');
}

export function CustomOrder({ prefill, onClearPrefill }: { prefill: Product | null; onClearPrefill: () => void }) {
  const [f, setF] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [copied, setCopied] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  // Подстановка изделия из карточки каталога
  useEffect(() => {
    if (!prefill) return;
    setF((prev) => ({
      ...prev,
      type: typeByCategory[prefill.category],
      color: order.colors.find((c) => c.label === prefill.color)?.label ?? prev.color,
    }));
  }, [prefill]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setF((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
    if (status !== 'idle' && status !== 'sending') setStatus('idle');
  };

  const validate = () => {
    const e: typeof errors = {};
    if (!f.type) e.type = 'Выберите тип изделия';
    if (!f.name.trim()) e.name = 'Укажите, как к вам обращаться';
    const c = f.contact.trim();
    if (!c) e.contact = 'Укажите контакт для связи';
    else if (f.method === 'Почта' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) e.contact = 'Проверьте адрес почты';
    else if (f.method === 'Телефон' && c.replace(/\D/g, '').length < 10) e.contact = 'Проверьте номер телефона';
    if (f.personalization !== order.personalization[0] && !f.personalText.trim()) e.personalText = 'Укажите текст персонализации';
    if (!f.consent) e.consent = 'Нужно согласие на обработку данных';
    setErrors(e);
    return e;
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    const firstKey = Object.keys(e)[0];
    if (firstKey) {
      document.getElementById(`${uid}-${firstKey}`)?.focus();
      return;
    }

    if (!brand.order.endpoint) {
      // Серверной части нет — не имитируем успешную отправку
      setStatus('offline');
      requestAnimationFrame(() => statusRef.current?.focus());
      return;
    }

    setStatus('sending');
    try {
      const res = await fetch(brand.order.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...f, product: prefill ? article(prefill) : null, text: buildText(f, prefill) }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('sent');
      setF(initial);
      onClearPrefill();
    } catch {
      setStatus('error');
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  };

  const text = buildText(f, prefill);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };
  const mailto = `mailto:${brand.contacts.email}?subject=${encodeURIComponent(`Индивидуальный заказ — ${brand.name}`)}&body=${encodeURIComponent(text)}`;
  const hint = contactHint[f.method];
  const id = (k: keyof FormState) => `${uid}-${k}`;

  return (
    <section id="order" className={cx(s.section, 'theme-brown')} data-theme="dark" aria-labelledby="order-title">
      <div className="container">
        <SectionIndex num="05" label="Индивидуальный заказ" aside="Custom / On request" />

        <div className={cx('grid', s.layout)}>
          <div className={s.left}>
            <Lines as="h2" id="order-title" className={s.title} lines={['Изделие', 'под вашу', 'задачу']} />
            <p className={s.lead} data-reveal="">
              {order.lead}
            </p>
            <ol className={s.steps}>
              {order.steps.map((st, i) => (
                <li key={st.num} data-reveal="" style={{ '--reveal-delay': `${i * 0.06}s` } as CSSProperties}>
                  <span className="mono">{st.num}</span>
                  <div>
                    <h3>{st.title}</h3>
                    <p>{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <form className={cx(s.form, 'theme-light')} onSubmit={onSubmit} noValidate data-reveal="" aria-describedby={`${uid}-req`}>
            <div className={cx('mono-s', s.formHead)}>
              <span>Бланк заказа</span>
              <span className="muted">
                {brand.articlePrefix}—CUSTOM / {brand.collection.year}
              </span>
            </div>

            {prefill && (
              <div className={s.prefill}>
                <span className="mono-s muted">Изделие из каталога</span>
                <span className={s.prefillName}>
                  OBJECT / {prefill.id} — {prefill.name} «{prefill.model}»
                </span>
                <button type="button" className={s.prefillClear} onClick={onClearPrefill} aria-label="Убрать изделие из заявки">
                  <Close size={11} />
                </button>
              </div>
            )}

            {/* 01 Тип */}
            <fieldset className={s.field} aria-invalid={!!errors.type} aria-describedby={errors.type ? `${id('type')}-err` : undefined}>
              <legend className={s.legend}>
                <span className="mono-s">01</span> Тип изделия <span className={s.req}>*</span>
              </legend>
              <div className={s.chips}>
                {order.types.map((t, i) => (
                  <label key={t} className={s.chip}>
                    <input
                      type="radio"
                      name="type"
                      value={t}
                      checked={f.type === t}
                      onChange={() => set('type', t)}
                      id={i === 0 ? id('type') : undefined}
                    />
                    <span>{t}</span>
                  </label>
                ))}
              </div>
              {errors.type && (
                <p className={s.error} id={`${id('type')}-err`}>
                  {errors.type}
                </p>
              )}
            </fieldset>

            {/* 02 Цвет */}
            <fieldset className={s.field}>
              <legend className={s.legend}>
                <span className="mono-s">02</span> Цвет
              </legend>
              <div className={s.chips}>
                {order.colors.map((c) => (
                  <label key={c.label} className={cx(s.chip, s.swatchChip)}>
                    <input type="radio" name="color" value={c.label} checked={f.color === c.label} onChange={() => set('color', c.label)} />
                    <span>
                      <i className={s.swatch} style={c.hex ? { background: c.hex } : undefined} data-empty={!c.hex || undefined} aria-hidden="true" />
                      {c.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* 03 Материал */}
            <fieldset className={s.field}>
              <legend className={s.legend}>
                <span className="mono-s">03</span> Материал
              </legend>
              <div className={s.chips}>
                {order.materials.map((m) => (
                  <label key={m} className={s.chip}>
                    <input type="radio" name="material" value={m} checked={f.material === m} onChange={() => set('material', m)} />
                    <span>{m}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* 04 Персонализация */}
            <fieldset className={s.field}>
              <legend className={s.legend}>
                <span className="mono-s">04</span> Персонализация
              </legend>
              <div className={s.chips}>
                {order.personalization.map((m) => (
                  <label key={m} className={s.chip}>
                    <input type="radio" name="personalization" value={m} checked={f.personalization === m} onChange={() => set('personalization', m)} />
                    <span>{m}</span>
                  </label>
                ))}
              </div>
              {f.personalization !== order.personalization[0] && (
                <div className={s.sub}>
                  <label htmlFor={id('personalText')} className="visually-hidden">
                    Текст персонализации
                  </label>
                  <input
                    id={id('personalText')}
                    className={s.input}
                    maxLength={24}
                    placeholder={f.personalization === 'Инициалы' ? 'Например: А. К.' : 'До 24 символов'}
                    value={f.personalText}
                    onChange={(e) => set('personalText', e.target.value)}
                    aria-invalid={!!errors.personalText}
                    aria-describedby={errors.personalText ? `${id('personalText')}-err` : undefined}
                  />
                  <span className={cx('mono-s muted', s.counter)}>{f.personalText.length} / 24</span>
                  {errors.personalText && (
                    <p className={s.error} id={`${id('personalText')}-err`}>
                      {errors.personalText}
                    </p>
                  )}
                </div>
              )}
            </fieldset>

            {/* 05 Пожелания */}
            <div className={s.field}>
              <label htmlFor={id('wishes')} className={s.legend}>
                <span className="mono-s">05</span> Дополнительные пожелания
              </label>
              <textarea
                id={id('wishes')}
                className={cx(s.input, s.textarea)}
                rows={3}
                maxLength={1200}
                placeholder="Размеры, количество отделений, сроки, повод — всё, что важно"
                value={f.wishes}
                onChange={(e) => set('wishes', e.target.value)}
              />
            </div>

            {/* 06–07 Контакты */}
            <div className={cx(s.field, s.pair)}>
              <div>
                <label htmlFor={id('name')} className={s.legend}>
                  <span className="mono-s">06</span> Имя <span className={s.req}>*</span>
                </label>
                <input
                  id={id('name')}
                  className={s.input}
                  autoComplete="name"
                  value={f.name}
                  onChange={(e) => set('name', e.target.value)}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? `${id('name')}-err` : undefined}
                />
                {errors.name && (
                  <p className={s.error} id={`${id('name')}-err`}>
                    {errors.name}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor={id('contact')} className={s.legend}>
                  <span className="mono-s">07</span> {hint.label} <span className={s.req}>*</span>
                </label>
                <div className={s.contactRow}>
                  <select className={cx(s.input, s.select)} value={f.method} onChange={(e) => set('method', e.target.value)} aria-label="Способ связи">
                    {order.contactMethods.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                  <input
                    id={id('contact')}
                    className={s.input}
                    type={hint.type}
                    autoComplete={hint.auto}
                    placeholder={hint.placeholder}
                    value={f.contact}
                    onChange={(e) => set('contact', e.target.value)}
                    aria-invalid={!!errors.contact}
                    aria-describedby={errors.contact ? `${id('contact')}-err` : undefined}
                  />
                </div>
                {errors.contact && (
                  <p className={s.error} id={`${id('contact')}-err`}>
                    {errors.contact}
                  </p>
                )}
              </div>
            </div>

            <div className={s.footer}>
              <label className={s.consent}>
                <input
                  id={id('consent')}
                  type="checkbox"
                  checked={f.consent}
                  onChange={(e) => set('consent', e.target.checked)}
                  aria-invalid={!!errors.consent}
                  aria-describedby={errors.consent ? `${id('consent')}-err` : undefined}
                />
                <span className={s.box} aria-hidden="true" />
                <span>
                  Согласен(на) на обработку персональных данных в соответствии с{' '}
                  <a href={brand.legal.privacyUrl} className="u-link u-link--static" target="_blank" rel="noopener">
                    политикой конфиденциальности
                  </a>
                </span>
              </label>
              {errors.consent && (
                <p className={s.error} id={`${id('consent')}-err`}>
                  {errors.consent}
                </p>
              )}
              <div className={s.submitRow}>
                <p className="mono-s muted" id={`${uid}-req`}>
                  * — обязательные поля
                </p>
                <Button type="submit" disabled={status === 'sending'} className={s.submit}>
                  {status === 'sending' ? 'Отправка…' : 'Обсудить заказ'}
                </Button>
              </div>
            </div>

            <div ref={statusRef} tabIndex={-1} className={s.status} aria-live="polite">
              {status === 'offline' && (
                <div className={s.notice}>
                  <p className={cx('mono-s', s.noticeHead)}>Заявка не отправлена</p>
                  <p>
                    Приём заявок с сайта ещё не подключён. Чтобы мы получили ваш запрос, отправьте его удобным способом —
                    текст заявки уже собран.
                  </p>
                  <div className={s.noticeActions}>
                    <Button onClick={copy} variant="solid" arrow="none">
                      {copied ? 'Текст скопирован' : 'Скопировать заявку'}
                    </Button>
                    <Button href={brand.contacts.telegram.url} variant="outline" arrow="up-right">
                      Telegram
                    </Button>
                    <Button href={mailto} variant="outline" arrow="up-right">
                      Почта
                    </Button>
                  </div>
                </div>
              )}
              {status === 'sent' && (
                <div className={s.notice}>
                  <p className={cx('mono-s', s.noticeHead)}>Заявка отправлена</p>
                  <p>Мы получили запрос и свяжемся с вами выбранным способом.</p>
                </div>
              )}
              {status === 'error' && (
                <div className={s.notice} data-error="">
                  <p className={cx('mono-s', s.noticeHead)}>Не удалось отправить</p>
                  <p>
                    Проверьте соединение и попробуйте ещё раз или напишите нам напрямую:{' '}
                    <a className="u-link u-link--static" href={mailto}>
                      {brand.contacts.email}
                    </a>
                  </p>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
