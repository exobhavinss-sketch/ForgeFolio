# FolioForge — Brand Colors

| Role | Name | Hex | Usage |
|---|---|---|---|
| Primary | Forge Black | `#090909` | Logo, headings, dark surfaces, primary buttons |
| Primary | Pure White | `#FFFFFF` | Cards, text on dark, light logo |
| Secondary | Slate Grey | `#737373` | Body copy, captions, icons |
| Surface | Paper | `#FAFAFA` | Page background |
| Border | Hairline | `#E5E5E5` | Borders, dividers, grid lines |
| Accent | Electric Blue | `#2563EB` | The logo fold, one highlight per view |

## Rules
- Black and white dominate. Aim for roughly 90% neutral / 10% accent at most.
- Blue is a highlight (a dot, a fold, a link, one key button), never a background fill and never a gradient.
- No rainbow or neon gradients, no additional hues.
- Text contrast: `#090909` on `#FAFAFA` ≈ 19:1; `#737373` on `#FFFFFF` ≈ 4.7:1 (AA for body text); `#FFFFFF` on `#2563EB` ≈ 5.2:1.

## CSS variables
```css
:root {
  --ff-black: #090909;
  --ff-white: #ffffff;
  --ff-grey: #737373;
  --ff-paper: #fafafa;
  --ff-border: #e5e5e5;
  --ff-blue: #2563eb;
}
```
