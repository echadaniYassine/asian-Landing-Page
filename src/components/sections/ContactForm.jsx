import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { site } from '../../data/site';
import Button from '../ui/Button';

const empty = { name: '', email: '', message: '' };

export default function ContactForm() {
  const { t } = useLanguage();
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState('idle'); // idle | sending | success | error

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch(site.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(`Form error ${res.status}`);
      setForm(empty);
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  const field =
    'w-full rounded-2xl border border-line bg-bg px-[18px] py-4 text-[15px] text-ink placeholder:text-muted transition-colors focus:border-accent-2 focus:outline-none dark:bg-bg/60';

  return (
    <form id="contact" onSubmit={onSubmit} className="flex scroll-mt-28 flex-col gap-[18px] rounded-[28px] border border-line bg-surface p-6 md:p-9" data-reveal>
      <h3 className="font-display text-3xl font-bold">{t.contact.title}</h3>
      <label className="flex flex-col gap-2 text-sm font-medium">
        {t.contact.name}
        <input name="name" required autoComplete="name" value={form.name} onChange={onChange} placeholder={t.contact.namePh} className={field} />
      </label>
      <label className="flex flex-col gap-2 text-sm font-medium">
        {t.contact.email}
        <input name="email" type="email" required autoComplete="email" value={form.email} onChange={onChange} placeholder={t.contact.emailPh} className={field} />
      </label>
      <label className="flex flex-col gap-2 text-sm font-medium">
        {t.contact.message}
        <textarea name="message" required rows={4} value={form.message} onChange={onChange} placeholder={t.contact.messagePh} className={`${field} resize-y`} />
      </label>
      <Button as="button" type="submit" disabled={status === 'sending'} className="w-full disabled:opacity-60">
        {status === 'sending' ? t.contact.sending : t.contact.send}
      </Button>
      <p role="status" className={`text-sm ${status === 'error' ? 'text-accent' : 'text-accent-2'}`}>
        {status === 'success' && t.contact.success}
        {status === 'error' && t.contact.error}
      </p>
    </form>
  );
}
