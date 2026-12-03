import { announcementCopy } from '../i18n/announcements';
import { coursesCopy } from '../i18n/courses';
import { homeCopy } from '../i18n/home';
import { serviceCopy } from '../i18n/services';
import { localeBase, useTranslations, type Locale } from '../i18n/ui';

export function libraryNavigation(locale: Locale) {
  const base = localeBase(locale);
  const t = useTranslations(locale);
  const home = homeCopy(locale);
  const service = serviceCopy(locale);
  return {
    home: { label: t('home'), href: base },
    explore: [
      { id: 'catalogue', label: t('catalogue'), href: `${base}catalogue/` },
      { id: 'courses', label: coursesCopy(locale).title, href: `${base}courses/` },
      { id: 'tools', label: home.tools, href: `${base}tools/` },
    ] as const,
    services: [
      { label: service['ask-a-librarian'], href: `${base}ask-a-librarian/` },
      { label: service.feedback, href: `${base}feedback/` },
      { label: t('contactHelp'), href: `${base}policies/#report` },
      { label: announcementCopy(locale).title, href: `${base}announcements/` },
    ],
    about: [
      { label: t('aboutLibrary'), href: `${base}about/` },
      { label: t('policies'), href: `${base}policies/` },
    ],
    staff: [
      { label: locale === 'ar' ? 'تسجيل دخول الموظفين' : 'Staff sign-in', href: `${base}staff/sign-in/` },
      { label: locale === 'ar' ? 'لوحة الموظفين' : 'Staff dashboard', href: `${base}staff/` },
      { label: t('metadataExport'), href: `${base}catalogue/#export-title` },
    ],
  };
}

export const isCurrentPage = (pathname: string, href: string) => pathname.replace(/\/$/, '') === href.replace(/\/$/, '');
