import {useState, type FormEvent} from 'react';
import {book, brand, packages, shootTypes} from '../content';
import {useReveals} from '../hooks/useReveals';

type Status = 'idle' | 'invalid' | 'whatsapp';

/** The drop-down arrow drawn over a select, which hides its own. */
function Arrow() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-gold" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/**
 * Booking. What happens after an enquiry, beside the enquiry form. The button
 * opens WhatsApp with the enquiry typed out, ready for the visitor to send.
 */
export function Booking() {
  const ref = useReveals<HTMLElement>();
  const [status, setStatus] = useState<Status>('idle');
  const [chatUrl, setChatUrl] = useState('');

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      setStatus('invalid');
      form.reportValidity();
      return;
    }
    const data = new FormData(form);
    const get = (k: string) => String(data.get(k) ?? '');

    // A filled spam trap means a bot.
    if (get('_honey')) return;
    const lines = [
      ['Name', get('name')],
      ['Email', get('email')],
      ['Company', get('company')],
      ['Phone', get('phone')],
      ['Shoot type', get('shootType')],
      ['Preferred date', get('date').split('-').reverse().join('-')],
      ['Package', get('package')],
      ['Details', get('brief')],
    ]
      .filter(([, value]) => value.trim())
      .map(([label, value]) => `*${label}:* ${value.trim()}`);
    const url = `https://wa.me/${brand.whatsapp}?text=${encodeURIComponent(['*Shoot enquiry*', ...lines].join('\n'))}`;
    // Opened directly from the click, so pop-up blockers allow it.
    window.open(url, '_blank', 'noopener,noreferrer');
    setChatUrl(url);
    setStatus('whatsapp');
  };

  const field =
    'w-full [color-scheme:dark] rounded-[6px] bg-white/[0.04] px-4 py-3.5 text-body text-white ring-1 ring-white/15 outline-none placeholder:text-bone/40 focus:ring-rec user-invalid:ring-red-400/70';
  return (
    <section ref={ref} id="book" aria-labelledby="book-title" className="relative overflow-hidden px-4 pb-28 sm:px-6 md:px-[6vw] md:pb-40">
      <div className="relative grid gap-12 border-t border-white/10 pt-20 md:grid-cols-2 md:gap-16 md:pt-28">
        <div data-reveal>
          <p className="font-mono text-label text-rec uppercase">{book.eyebrow}</p>
          <h2 id="book-title" className="mt-4 font-display text-display font-bold text-white">
            {book.heading}
          </h2>
          <p className="mt-5 max-w-[28rem] text-body text-bone/70">{book.body}</p>

          <div className="mt-10 max-w-[28rem]">
            <p className="font-mono text-label text-bone/50 uppercase">{book.nextLabel}</p>
            <ol className="mt-4">
              {book.next.map((step, i) => (
                <li key={step.title} className="flex gap-5 border-t border-white/10 py-4">
                  <span className="font-mono text-label text-rec">0{i + 1}</span>
                  <span>
                    <span className="block font-display text-[1.0625rem] font-semibold text-white">{step.title}</span>
                    <span className="mt-1 block text-[0.875rem] leading-relaxed text-bone/70">{step.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <form noValidate onSubmit={onSubmit} aria-describedby="book-status" className="grid content-start gap-4 rounded-[18px] bg-gradient-to-b from-white/[0.06] to-white/[0.015] p-5 shadow-[0_40px_120px_-50px_rgb(240_180_41/0.35)] ring-1 ring-gold/20 sm:grid-cols-2 sm:p-8" data-reveal>
          {/* Spam trap: people never see this field, so anything in it comes from a bot. */}
          <input type="text" name="_honey" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <label className="block">
            <span className="mb-1.5 block font-mono text-label text-bone/60 uppercase">Name</span>
            <input name="name" required autoComplete="name" placeholder="Your name" className={field} onInput={() => setStatus('idle')} />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-mono text-label text-bone/60 uppercase">Email</span>
            <input name="email" type="email" required autoComplete="email" placeholder="you@brand.com" className={field} onInput={() => setStatus('idle')} />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-mono text-label text-bone/60 uppercase">Company</span>
            <input name="company" required autoComplete="organization" placeholder="Brand or agency" className={field} onInput={() => setStatus('idle')} />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-mono text-label text-bone/60 uppercase">Phone (optional)</span>
            <input name="phone" type="tel" autoComplete="tel" placeholder="Your number" className={field} />
          </label>
          <label className="block">
            <span className="mb-1.5 block font-mono text-label text-bone/60 uppercase">Shoot type</span>
            <span className="relative block">
              <select name="shootType" defaultValue={shootTypes[0]} className={`${field} cursor-pointer appearance-none pr-11`}>
                {shootTypes.map((s) => (
                  <option key={s} value={s} className="bg-ink">
                    {s}
                  </option>
                ))}
              </select>
              <Arrow />
            </span>
          </label>
          <label className="block">
            <span className="mb-1.5 block font-mono text-label text-bone/60 uppercase">Preferred date (optional)</span>
            <input name="date" type="date" min={new Date().toLocaleDateString('en-CA')} className={field} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block font-mono text-label text-bone/60 uppercase">Package</span>
            <span className="relative block">
              <select name="package" defaultValue="Premium" className={`${field} cursor-pointer appearance-none pr-11`}>
                {packages.items.map((m) => (
                  <option key={m.name} value={m.name} className="bg-ink">
                    {m.name} — {m.reels} reels
                  </option>
                ))}
              </select>
              <Arrow />
            </span>
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1.5 block font-mono text-label text-bone/60 uppercase">What are you launching?</span>
            <textarea name="brief" rows={3} placeholder="Product, timeline, where the film will run" className={field} />
          </label>
          <button type="submit" className="shine cursor-pointer mt-1 w-full rounded-[6px] bg-gradient-to-r from-[#ffd98a] via-gold to-rec px-5 py-4.5 font-mono text-label font-bold text-ink uppercase transition-[filter,transform] hover:-translate-y-0.5 hover:brightness-110 sm:col-span-2">
            Send on WhatsApp
          </button>
          <p id="book-status" role="status" className="min-h-[1.25rem] text-[0.8125rem] text-bone/70 sm:col-span-2">
            {status === 'invalid' && 'Please add your name, a valid email and your company.'}
            {status === 'whatsapp' && (
              <>
                Press Send in WhatsApp to finish. Didn’t open?{' '}
                <a href={chatUrl} target="_blank" rel="noopener noreferrer" className="text-gold underline underline-offset-4">
                  Open WhatsApp
                </a>
              </>
            )}
          </p>
        </form>
      </div>
    </section>
  );
}
