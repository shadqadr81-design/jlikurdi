import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'ku' | 'ar';

export const LANGS: { code: Lang; label: string; short: string }[] = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ku', label: 'کوردی', short: 'کوردی' },
  { code: 'ar', label: 'العربية', short: 'عربي' },
];

const dict = {
  'nav.reklams': { en: 'Reklams', ku: 'ڕیکلامەکان', ar: 'الإعلانات' },
  'nav.websites': { en: 'Websites', ku: 'ماڵپەڕەکان', ar: 'المواقع' },
  'nav.contact': { en: 'Contact', ku: 'پەیوەندی', ar: 'تواصل' },
  'nav.admin': { en: 'Admin', ku: 'بەڕێوەبەر', ar: 'المشرف' },
  'nav.dashboard': { en: 'Dashboard', ku: 'داشبۆرد', ar: 'لوحة التحكم' },
  'nav.letsTalk': { en: "Let's talk", ku: 'با قسە بکەین', ar: 'لنتحدث' },
  'hero.eyebrow': { en: 'Web Design & Reklam Studio', ku: 'ستۆدیۆی دیزاینی ماڵپەڕ و ڕیکلام', ar: 'استوديو تصميم المواقع والإعلانات' },
  'hero.title': { en: 'Our Projects', ku: 'پڕۆژەکانمان', ar: 'مشاريعنا' },
  'hero.sub': {
    en: 'Cinematic commercials and handcrafted websites — built with the instinct of a tiger and the precision of a craftsman.',
    ku: 'ڕیکلامی سینەمایی و ماڵپەڕی دەستکرد — بە غەریزەی پڵنگ و وردبینی وەستایەک دروستکراون.',
    ar: 'إعلانات سينمائية ومواقع مصممة بإتقان — بغريزة النمر ودقة الحرفي.',
  },
  'hero.ctaReklams': { en: 'Watch reklams', ku: 'سەیری ڕیکلامەکان بکە', ar: 'شاهد الإعلانات' },
  'hero.ctaWebsites': { en: 'Explore websites', ku: 'ماڵپەڕەکان ببینە', ar: 'استكشف المواقع' },
  'hero.scroll': { en: 'Scroll', ku: 'خوارەوە', ar: 'مرّر' },
  'stats.reklams': { en: 'Reklams produced', ku: 'ڕیکلامی بەرهەمهاتوو', ar: 'إعلان منتَج' },
  'stats.websites': { en: 'Websites launched', ku: 'ماڵپەڕی بڵاوکراوە', ar: 'موقع تم إطلاقه' },
  'stats.clients': { en: 'Brands served', ku: 'براندی خزمەتکراو', ar: 'علامة تجارية خدمناها' },
  'stats.languages': { en: 'Languages we speak', ku: 'زمان کە قسەی پێدەکەین', ar: 'لغات نتحدثها' },
  'reklams.eyebrow': { en: 'Chapter 01 — Reklam', ku: 'بەشی ٠١ — ڕیکلام', ar: 'الفصل ٠١ — الإعلانات' },
  'reklams.title': { en: 'Commercials that roar', ku: 'ڕیکلامێک کە دەنەڕێنێت', ar: 'إعلانات تزأر' },
  'reklams.desc': {
    en: "A selection of advertising films we've directed, shot and edited for our clients.",
    ku: 'کۆمەڵێک لەو فیلمە ڕیکلامییانەی کە بۆ کڕیارەکانمان دەرهێنان و وێنەگرتن و مۆنتاژمان کردووە.',
    ar: 'مجموعة مختارة من الأفلام الإعلانية التي أخرجناها وصوّرناها وأنتجناها لعملائنا.',
  },
  'websites.eyebrow': { en: 'Chapter 02 — Web', ku: 'بەشی ٠٢ — ماڵپەڕ', ar: 'الفصل ٠٢ — المواقع' },
  'websites.title': { en: 'Websites with presence', ku: 'ماڵپەڕی خاوەن کەسایەتی', ar: 'مواقع ذات حضور' },
  'websites.desc': {
    en: 'Fast, elegant, multilingual websites designed to turn visitors into clients.',
    ku: 'ماڵپەڕی خێرا، شکۆدار و فرەزمان کە سەردانکەران دەکاتە کڕیار.',
    ar: 'مواقع سريعة وأنيقة ومتعددة اللغات مصممة لتحويل الزوار إلى عملاء.',
  },
  all: { en: 'All', ku: 'هەموو', ar: 'الكل' },
  visit: { en: 'Visit website', ku: 'سەردانی ماڵپەڕ', ar: 'زيارة الموقع' },
  play: { en: 'Play', ku: 'لێدان', ar: 'تشغيل' },
  client: { en: 'Client', ku: 'کڕیار', ar: 'العميل' },
  private: { en: 'Private', ku: 'تایبەت', ar: 'خاص' },
  featured: { en: 'Featured', ku: 'هەڵبژێردراو', ar: 'مميز' },
  'empty.reklams': { en: 'No reklams to show yet.', ku: 'هێشتا هیچ ڕیکلامێک نییە.', ar: 'لا توجد إعلانات بعد.' },
  'empty.websites': { en: 'No websites to show yet.', ku: 'هێشتا هیچ ماڵپەڕێک نییە.', ar: 'لا توجد مواقع بعد.' },
  'contact.eyebrow': { en: 'Chapter 03 — Contact', ku: 'بەشی ٠٣ — پەیوەندی', ar: 'الفصل ٠٣ — تواصل' },
  'contact.title': { en: 'Contact Us', ku: 'پەیوەندیمان پێوە بکە', ar: 'تواصل معنا' },
  'contact.desc': {
    en: 'Have a product to launch or a brand to elevate? Tell us about it — we reply within 24 hours.',
    ku: 'بەرهەمێکت هەیە بۆ ناساندن یان براندێک بۆ بەرزکردنەوە؟ پێمان بڵێ — لە ماوەی ٢٤ کاتژمێردا وەڵام دەدەینەوە.',
    ar: 'هل لديك منتج لإطلاقه أو علامة تجارية للارتقاء بها؟ أخبرنا — نرد خلال ٢٤ ساعة.',
  },
  'contact.phone': { en: 'Phone', ku: 'تەلەفۆن', ar: 'الهاتف' },
  'contact.email': { en: 'Email', ku: 'ئیمەیڵ', ar: 'البريد الإلكتروني' },
  'contact.whatsapp': { en: 'WhatsApp', ku: 'واتسئاپ', ar: 'واتساب' },
  'contact.address': { en: 'Studio', ku: 'ستۆدیۆ', ar: 'الاستوديو' },
  'contact.hours': { en: 'Hours', ku: 'کاتی کار', ar: 'ساعات العمل' },
  'contact.follow': { en: 'Follow us', ku: 'بەدوامان بکەوە', ar: 'تابعنا' },
  'contact.map': { en: 'Open in maps', ku: 'لە نەخشە بیکەرەوە', ar: 'افتح في الخريطة' },
  'form.title': { en: 'Start a project', ku: 'پڕۆژەیەک دەست پێبکە', ar: 'ابدأ مشروعاً' },
  'form.name': { en: 'Your name', ku: 'ناوت', ar: 'اسمك' },
  'form.email': { en: 'Email address', ku: 'ئیمەیڵەکەت', ar: 'البريد الإلكتروني' },
  'form.phone': { en: 'Phone (optional)', ku: 'تەلەفۆن (ئارەزوومەندانە)', ar: 'الهاتف (اختياري)' },
  'form.service': { en: "I'm interested in", ku: 'حەزم لە', ar: 'أنا مهتم بـ' },
  'form.svcReklam': { en: 'Reklam', ku: 'ڕیکلام', ar: 'إعلان' },
  'form.svcWebsite': { en: 'Website', ku: 'ماڵپەڕ', ar: 'موقع إلكتروني' },
  'form.svcBoth': { en: 'Both', ku: 'هەردووکیان', ar: 'كلاهما' },
  'form.message': { en: 'Tell us about your project', ku: 'دەربارەی پڕۆژەکەت پێمان بڵێ', ar: 'أخبرنا عن مشروعك' },
  'form.send': { en: 'Send message', ku: 'ناردنی نامە', ar: 'إرسال الرسالة' },
  'form.sending': { en: 'Sending…', ku: 'دەنێردرێت…', ar: 'جارٍ الإرسال…' },
  'form.success': { en: 'Thank you! Your message has been received.', ku: 'سوپاس! نامەکەت گەیشت.', ar: 'شكراً لك! تم استلام رسالتك.' },
  'form.another': { en: 'Send another', ku: 'نامەیەکی تر بنێرە', ar: 'أرسل رسالة أخرى' },
  'form.error': { en: 'Something went wrong. Please try again.', ku: 'هەڵەیەک ڕوویدا. تکایە دووبارە هەوڵ بدەرەوە.', ar: 'حدث خطأ ما. يرجى المحاولة مرة أخرى.' },
  'form.required': { en: 'This field is required', ku: 'ئەم خانەیە پێویستە', ar: 'هذا الحقل مطلوب' },
  'form.invalidEmail': { en: 'Please enter a valid email', ku: 'تکایە ئیمەیڵێکی دروست بنووسە', ar: 'يرجى إدخال بريد إلكتروني صحيح' },
  'form.tooShort': { en: 'Please write a little more', ku: 'تکایە کەمێک زیاتر بنووسە', ar: 'يرجى كتابة المزيد قليلاً' },
  'footer.rights': { en: 'All rights reserved.', ku: 'هەموو مافەکان پارێزراون.', ar: 'جميع الحقوق محفوظة.' },
  'footer.tagline': { en: 'Web Design & Reklam', ku: 'دیزاینی ماڵپەڕ و ڕیکلام', ar: 'تصميم المواقع والإعلانات' },
  'footer.line': {
    en: 'Crafted with instinct. Delivered with precision.',
    ku: 'بە غەریزە دروستکراوە. بە وردی گەیەنراوە.',
    ar: 'صُنع بالغريزة. وسُلّم بدقة.',
  },
  loading: { en: 'Loading…', ku: 'چاوەڕێ بکە…', ar: 'جارٍ التحميل…' },
  loadError: { en: "Couldn't load projects.", ku: 'نەتوانرا پڕۆژەکان باربکرێن.', ar: 'تعذر تحميل المشاريع.' },
  retry: { en: 'Retry', ku: 'دووبارە', ar: 'إعادة المحاولة' },
  close: { en: 'Close', ku: 'داخستن', ar: 'إغلاق' },
  adminView: {
    en: 'Admin view — private projects are visible to you only',
    ku: 'بینینی بەڕێوەبەر — پڕۆژە تایبەتەکان تەنها بۆ تۆ دیارن',
    ar: 'عرض المشرف — المشاريع الخاصة مرئية لك فقط',
  },
  'marquee.1': { en: 'Reklam', ku: 'ڕیکلام', ar: 'إعلانات' },
  'marquee.2': { en: 'Web Design', ku: 'دیزاینی ماڵپەڕ', ar: 'تصميم المواقع' },
  'marquee.3': { en: 'Branding', ku: 'براندینگ', ar: 'الهوية البصرية' },
  'marquee.4': { en: 'Motion', ku: 'مۆشن', ar: 'الموشن' },
  'marquee.5': { en: 'Social Media', ku: 'سۆشیاڵ میدیا', ar: 'وسائل التواصل' },
  'marquee.6': { en: 'E‑commerce', ku: 'بازرگانی ئەلیکترۆنی', ar: 'التجارة الإلكترونية' },
} as const;

export type TKey = keyof typeof dict;

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: TKey) => string;
  pick: (obj: object, field: string) => string;
  dir: 'ltr' | 'rtl';
};

const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('shad-lang') : null;
    return saved === 'ku' || saved === 'ar' || saved === 'en' ? saved : 'en';
  });
  const dir = lang === 'en' ? 'ltr' : 'rtl';

  useEffect(() => {
    document.documentElement.lang = lang === 'ku' ? 'ckb' : lang;
    document.documentElement.dir = dir;
    localStorage.setItem('shad-lang', lang);
  }, [lang, dir]);

  const t = useCallback((k: TKey) => dict[k]?.[lang] ?? String(k), [lang]);
  const pick = useCallback(
    (obj: object, field: string) => {
      const o = obj as Record<string, unknown>;
      return ((o[`${field}_${lang}`] as string) || (o[`${field}_en`] as string) || '') as string;
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang: setLangState, t, pick, dir: dir as 'ltr' | 'rtl' }), [lang, t, pick, dir]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const c = useContext(I18nContext);
  if (!c) throw new Error('useI18n outside provider');
  return c;
}
