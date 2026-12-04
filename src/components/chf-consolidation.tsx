import React, { useState } from 'react';
import { Banner, Button, Card, Field, Row, T, useToast } from '@/kit/ui';
import { fmtMoney, fmtNumber } from '@/kit/format';
import { COUNTRIES, SPVS } from '@/data/demo';
import { CHF, consolidateChf, localEbitda, parseManualRate } from '@/lib/chf';
import { figuresAreDemo } from '@/config';
import { store } from '@/state';

const LOCAL = [...new Set(COUNTRIES.map((c) => c.currency))].filter((c) => c !== CHF);

function draftFrom(saved: Record<string, number> | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const currency of LOCAL) {
    const rate = saved?.[currency];
    out[currency] = typeof rate === 'number' && Number.isFinite(rate) ? String(rate).replace('.', ',') : '';
  }
  return out;
}

/** Consolidation en CHF. Les taux viennent de la saisie, jamais d’une table embarquée. */
export function ChfConsolidation({ period }: { period: string }) {
  const toast = useToast();
  const s = store.use();
  const sample = figuresAreDemo(s.mode);
  const [drafts, setDrafts] = useState(() => draftFrom(s.fxPerChf));
  const saved = s.fxPerChf ?? {};
  const entities = SPVS.map((spv) => ({
    spvId: spv.id,
    name: spv.name,
    currency: COUNTRIES.find((c) => c.id === spv.countryId)!.currency,
    local: localEbitda(s.entries, period, spv.id),
  }));
  const view = consolidateChf(entities, saved);

  const save = () => {
    const next: Record<string, number> = {};
    const invalid: string[] = [];
    for (const currency of LOCAL) {
      const parsed = parseManualRate(drafts[currency] ?? '');
      if (!parsed.ok) invalid.push(currency);
      else if (parsed.value != null) next[currency] = parsed.value;
    }
    if (invalid.length) {
      toast(`Taux non retenu pour ${invalid.join(', ')}. Entrez un nombre positif, ou laissez vide.`, 'error');
      return;
    }
    store.set((current) => ({ ...current, fxPerChf: next }));
    toast('Taux CHF enregistrés sur cet appareil.', 'success');
  };

  return (
    <>
      <Banner
        kind={sample ? 'demo' : 'info'}
        title={sample ? 'Exemple' : 'Base CHF'}
        text={
          sample
            ? 'Les montants viennent du jeu d’exemple. Le taux, lui, n’est pas fourni : indiquez combien d’unités locales valent 1 CHF. Rien n’est proposé.'
            : 'Indiquez combien d’unités locales valent 1 CHF. Aucun taux n’est proposé.'
        }
      />
      <Card>
        <T style={{ fontWeight: '700' }}>Taux pour 1 CHF</T>
        <T v="small" muted>
          CHF reste la base, au pair. Une case vide laisse la devise non convertie.
        </T>
        {LOCAL.map((currency) => (
          <Field
            key={currency}
            label={`1 CHF en ${currency}`}
            value={drafts[currency] ?? ''}
            onChangeText={(value) => setDrafts((prev) => ({ ...prev, [currency]: value }))}
            keyboardType="decimal-pad"
            placeholder="Aucune saisie"
            hint="Unités locales pour 1 CHF"
          />
        ))}
        <Button title="Enregistrer les taux" icon="save" onPress={save} />
      </Card>
      <Card style={{ gap: 0 }}>
        <T v="h3">Consolidation {period}</T>
        <T v="caption" muted>
          EBITDA local, puis CHF si le taux est enregistré
        </T>
        {view.lines.map((line) => (
          <Row key={line.spvId} style={{ paddingVertical: 8, alignItems: 'flex-start' }}>
            <T v="small" style={{ flex: 1.4, fontWeight: '600' }}>
              {line.name}
            </T>
            <T v="small" tabular style={{ flex: 1, textAlign: 'right' }}>
              {fmtMoney(line.local, line.currency, 0)}
            </T>
            <T v="small" tabular style={{ flex: 1, textAlign: 'right', fontWeight: '700' }} muted={line.chf == null}>
              {line.chf == null ? 'taux manquant' : fmtMoney(line.chf, CHF, 0)}
            </T>
          </Row>
        ))}
        <Row style={{ paddingTop: 8 }}>
          <T style={{ flex: 1, fontWeight: '800' }}>{view.missing.length ? 'Total CHF partiel' : 'Total CHF'}</T>
          <T tabular style={{ fontWeight: '800' }}>
            {fmtNumber(view.totalChf, 0)} CHF
          </T>
        </Row>
        {view.missing.length ? (
          <T v="caption" muted>
            Sans taux : {view.missing.join(', ')}. Ces sociétés ne sont pas dans le total.
          </T>
        ) : (
          <T v="caption" muted>
            Toutes les devises ont un taux enregistré, ou sont déjà en CHF.
          </T>
        )}
      </Card>
    </>
  );
}
