import type { Entry } from '@/state';

/** Devise de base de cette vue. Elle ne se convertit pas. */
export const CHF = 'CHF';

export type ChfInput = { spvId: string; name: string; currency: string; local: number };
export type ChfLine = ChfInput & { chf: number | null };

/** EBITDA local (crédits 70 − débits 6), sans aucun taux. */
export function localEbitda(entries: Entry[], period: string, spvId: string, eliminate = true): number {
  const rows = entries.filter((e) => e.period === period && e.spvId === spvId);
  const revenue = rows.filter((e) => e.account === '70' && !(eliminate && e.interco)).reduce((sum, e) => sum + e.credit, 0);
  const charges = rows.filter((e) => e.account.startsWith('6') && !(eliminate && e.interco)).reduce((sum, e) => sum + e.debit, 0);
  return revenue - charges;
}

/**
 * `perChf[devise]` = nombre d’unités locales pour 1 CHF, saisi à la main.
 * Sans taux positif, le montant reste non converti. Aucune valeur de repli.
 */
export function convertToChf(local: number, currency: string, perChf: Readonly<Record<string, number>>): number | null {
  if (currency === CHF) return local;
  const rate = perChf[currency];
  if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) return null;
  return local / rate;
}

export function consolidateChf(entities: ChfInput[], perChf: Readonly<Record<string, number>>): { lines: ChfLine[]; totalChf: number; missing: string[] } {
  const missing = new Set<string>();
  const lines = entities.map((entity) => {
    const chf = convertToChf(entity.local, entity.currency, perChf);
    if (chf == null) missing.add(entity.currency);
    return { ...entity, chf };
  });
  const totalChf = lines.reduce((sum, line) => sum + (line.chf ?? 0), 0);
  return { lines, totalChf, missing: [...missing] };
}

/** Accepte une saisie « 1,08 » ou « 1.08 ». Vide = pas de taux. Invalide = erreur. */
export function parseManualRate(raw: string): { ok: true; value: number | null } | { ok: false } {
  const text = raw.trim().replace(/\s/g, '').replace(',', '.');
  if (!text) return { ok: true, value: null };
  if (!/^\d+(\.\d+)?$/.test(text)) return { ok: false };
  const value = Number(text);
  if (!Number.isFinite(value) || value <= 0) return { ok: false };
  return { ok: true, value };
}
