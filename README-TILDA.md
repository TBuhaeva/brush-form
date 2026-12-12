# FORM — Material Studio / Beta 03 (GPU 3D materials)
Static app (index.html, style.css, script.js). Host on Vercel/Netlify, embed in Tilda via T123 iframe (see Beta 01 snippet: iframe src = your HTTPS URL, wrapper height 900px).

## What's new vs Beta 01
- Layer model: every stroke / image / eraser mark is an editable object (hide, lock, duplicate, reorder, delete, opacity, blend mode).
- Deterministic seeded rendering: no flicker on undo/redo, strokes re-render identically at any export scale.
- SELECT tool: pick a stroke, change brush, size, texture, relief, light angle, colour, glitter after drawing. Drag to move.
- 16 brushes with separate behaviours (spacing, speed response, post-passes for emboss and pores, path-based wire/thorns/laurel/wood).
- Image layers: move, scale, rotate; non-destructive texture (chrome / glitter / holo / grain) clipped to PNG alpha.
- Non-destructive eraser, Save/Open project (.form.json), PNG export 1x/2x/3x with transparency.
- Shortcuts: B draw, V select, E erase, Ctrl/Cmd+Z undo, Shift+Ctrl/Cmd+Z redo, Delete.

## Glitter Lab (new)
Fine, Chunky, Holographic, Rhinestones, Star Dust, Glitter Gel — all are glitter brushes that leave a trail. Controls: Size, Density, Shine, Color, Hue Shift, Randomness, Sparkle, Rotation. Layers stay editable after drawing.

## Masks & overlays (new)
Tool MASK (M): paint where an image's texture should appear (PAINT + / ERASE −, FULL, NO MASK). The mask is soft, non-destructive, undoable and saved in the project. Overlay mode per image: Auto / Overlay / Multiply / Soft Light / Screen / Replace.

## Symmetry (new)
Right panel > SYMMETRY: Off / Mirror left-right / Mirror top-bottom / Quad / Radial / Kaleidoscope, Segments 2-16. Axes pass through the artboard centre (dashed guides, not exported). Symmetry is stored per stroke, so in SELECT mode you can change or remove it after drawing. Works with the eraser and all 22 brushes.

## Typography (new)
+ ADD TEXT in the left panel. Text layers: multi-line, 4 font stacks, Chrome / Emboss / Flat / Outline styles, size, tracking, line height, alignment, colour, light angle, scale, rotate, opacity, blend. Fully editable after creation, saved in projects. Fonts are system fonts (Impact may fall back on Linux).

## Glass Lab (new)
Clear Glass, Frosted Glass, Liquid Lens. Glass is a refraction shader: it samples everything below the stroke (images, text, other strokes), bends it by a lens height-field, adds chromatic dispersion, frost, rim highlight/shadow and a drop shadow. Settings: Refraction, Dispersion, Frost, Relief (rim thickness), Light Angle, Color tint, Size. Works with symmetry, move, opacity, undo and export (up to 3x; glass is recomputed at export resolution). Note: glass is recomputed per render, so very large strokes at 3x export take a couple of seconds.

## 3D & Lights (new)
LIGHT tool (L): up to 6 point lights, drag them on the artboard. Per light: Intensity, Height, Falloff, Colour; global Ambient. Every stroke has a 3D DEPTH slider: its alpha + texture luminance become a height-field, relit with all lights (diffuse + specular) with per-material gloss (metal/beads/wire/ceramic glossy; sand/stone/clay matte and grainy). Lights are part of undo and saved in projects. Glass has its own shader and is not affected by the lights yet; images and text are not relit yet.

## GPU height-field 3D (new in Beta 03)
Brushes 1-16 are no longer 2D stamps: each paints a HEIGHT MAP (stacked tube/dome profiles = real volume), then a WebGL2 PBR shader computes normals, ambient occlusion and self-shadowing and lights it with the scene point lights + studio environment (GGX, clearcoat, metal, grain, iridescence-free). Files: gl3d.js (engine, must load before script.js) + script.js. If WebGL2 is unavailable the old 2D brushes are used automatically. While drawing, the stroke renders at half resolution for speed and is rebuilt at full quality on release. Strokes are re-rendered when lights move.

## Not yet done
WebGL/Three.js geometry, pressure sensitivity, transform handles, clay deformation of existing pixels.
