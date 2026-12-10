/**
 * One earned photo per cat species (v1.1), always the sit pose.
 *
 * Every species in data/species.js ships exactly one independently produced
 * portrait, `{id}-0.webp` with its `{id}-0-thumb.webp` thumbnail, attached to
 * the pose-0 stage of that species (the `-big` master board is pose 1).  Other
 * poses carry no photo, so portraitFor() returns null for them and the UI
 * shows the vector board art instead.
 */
import { SPECIES } from './species.js';

const entry = (species) => Object.freeze({
  species,
  pose: 0,
  image: `${species}-0.webp`,
  thumb: `${species}-0-thumb.webp`,
  source: 'AI-generated',
});

export const PORTRAITS = Object.freeze(Object.fromEntries(
  SPECIES.map((sp) => [`${sp.id}-0`, entry(sp.id)]),
));

export function portraitFor(stage) {
  if (!stage || stage.challenge || stage.catBoard) return null;
  const p = Object.hasOwn(PORTRAITS, stage.id) ? PORTRAITS[stage.id] : null;
  return p && p.species === stage.species && p.pose === stage.pose ? p : null;
}

export function earnedPortraits(stages, save) {
  return stages.filter(s => Boolean(save.clears?.[s.id]) && portraitFor(s));
}
