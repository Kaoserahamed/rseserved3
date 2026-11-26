# UI / UX Flow

Original interface for Cinderhold (no CoC assets/branding). Screens, transitions, and interactions.

## Screen graph
```mermaid
graph TD
  Load[Loading] --> Village
  Village -->|Profile btn| Profile
  Village -->|Army btn| Army
  Village -->|Attack btn| AttackSelect
  Village -->|Settings btn| Settings
  AttackSelect -->|Battle!| Battle
  Battle -->|End| Results
  Results -->|Return| Village
  Profile --> Village
  Army --> Village
  Settings --> Village
```

## Screens & contents
- **Loading**: logo, progress; generates/loads save; then Village.
- **Village** (main): canvas isometric-ish field; top HUD (Ember/Ore/Void + capacity, builders, trophies);
  bottom action bar (Army, Attack, Profile, Settings); tap building → info popup (level, upgrade cost,
  timer, store/move). Edit mode toggle for placement.
- **Profile**: keep level, trophies, stats, army overview.
- **Army**: troop cards (cost, housing, count +/-), capacity bar, training queue with timers, "Train".
- **AttackSelect**: opponent carousel (generated villages, **labeled "Simulated Opponent"**), enemy keep
  level, loot available, "Battle".
- **Battle**: full canvas; deploy by tapping edge; HUD destruction% + timer + loot; "End" / auto-end.
- **Results**: Victory/Defeat, stars, destruction%, loot earned, trophies; "Return to Village".
- **Settings**: sound toggle, reset save (confirm), about/credits (original).

## Interaction rules
- Every button has a real handler (no placeholders).
- Placement: ghost preview green/red; tap to place; drag to move; rotate button; store button.
- Dialogs: confirm for destructive (reset), disabled state with reason for locked upgrades.
- Responsive: canvas resizes to container; HUD uses safe padding; works desktop + mobile touch.

## Visual identity (original)
- Theme: **cinder/ash frontier** — warm ember-orange + charcoal + ash-grey palette, glowing accents.
- Style: stylized flat-vector with soft shadows and rim light; chunky readable silhouettes.
- All art generated procedurally (`tools/assets/`), consistent scale + palette.

## Accessibility & input
- Keyboard: Esc closes dialogs; Enter confirms.
- Touch: tap select/place; drag move.
- Edge cases: rapid taps, resize mid-battle, save during battle (blocked), zero-resource actions (disabled).