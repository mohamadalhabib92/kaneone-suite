/**
 * Marques présentes dans des documents déjà enregistrés.
 * On les retire seulement à l’affichage. Le JSON sur l’appareil n’est pas réécrit.
 */
const LEGACY_SUFFIXES = [' (démo)', ' (demo)', ' (mock)'];

export function readableSavedText(value: string): string {
  let out = value;
  let again = true;
  while (again) {
    again = false;
    for (const suffix of LEGACY_SUFFIXES) {
      if (out.endsWith(suffix)) {
        out = out.slice(0, -suffix.length);
        again = true;
      }
    }
  }
  return out;
}
