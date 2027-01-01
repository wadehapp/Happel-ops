# ARTEX Data: Higgsfield Prompting Guide (Standing Rules)

Prepared by Marketing Bot, Dec 28, 2026. Applies to every Higgsfield image generation for ARTEX Data, including prompts written by GPT-6.3 Astra.

## Sources read

1. Official Higgsfield Help Center, "How do I write a good prompt?": https://higgsfield.ai/creator-hub/help-center/getting-started/how-do-i-write-a-good-prompt
2. Higgsfield creator blog (hosted on higgsfield.ai), "What Is Prompting? A Practical Guide to Photorealistic AI Images": https://higgsfield.ai/@almostartist/blogs/what-is-prompting-a-practical-guide-to-photorealistic-ai-images
3. Higgsfield creator blog (hosted on higgsfield.ai), "How to make AI images that look like real photos": https://higgsfield.ai/@trulli/blogs/how-to-make-ai-images-that-look-like-real-photos
4. Official Higgsfield Help Center, Soul model settings (aspect ratios 16:9 etc., quality 1.5k and 2k): https://higgsfield.ai/creator-hub/help-center/ai-models/how-do-i-use-soul-to-generate-images.md

Source 1 is the official help center. Sources 2 and 3 are creator-authored guides published on the official higgsfield.ai domain.

## What the sources say (distilled)

- Be specific. A vague prompt makes the model guess. Build the prompt in layers: subject, details, environment, style (source 1).
- Build every image prompt from six decisions, written as natural language: subject, action, setting, light, framing, material detail (source 2).
- Describe what a camera could observe: an object, a place, a light source, and a moment (source 2).
- Light first: name the source, the direction, and the character (hard or soft). Mixed lights are fine only when their relationship is explained. Check for contact shadows and plausible reflections (source 2).
- Materials: pick a few material cues (brushed metal, translucent glass, smoked glass) and match detail to viewing distance. Realism is the relationship between details, not the number of details (source 2).
- Camera language is visual guidance, not physical optics. Use framing and lens words with a purpose, and choose one clear focus plan (source 2).
- Typing "8K" does not set resolution. Set aspect ratio and quality with the model's actual controls (source 2).
- Say what you want, not what you do not. Positive description works better than long negative lists, but a few key exclusions such as "no readable text" help on detailed shots (source 1).
- Avoid contradictions. Keep the prompt focused and match its complexity to the result (source 1).
- Iterate by changing one decision at a time, then compare (sources 1 and 2).
- Realism recipe: name a real camera and lens, name motivated light with a source you could point to, add fine film grain, and close with a short realism line such as "real photography, not CGI, not 3D render, not illustration, no text" (source 3).
- Darkness hides what would look fake. A subject emerging from shadow is more believable than a fully lit reveal (source 3).
- One focal point. If the image is busy, remove secondary instructions that compete with it (source 2).

## Standing prompt structure for ARTEX Data (in order)

1. Shot type and intent: one sentence stating what the image must communicate (institutional, architectural, quiet confidence).
2. Subject: one clear grounded subject, for example a modern architectural facade, a stone and steel lobby, or a restrained executive workspace detail.
3. Setting: minimal modern architectural interior, dark stone or matte surface, believable scale and weight.
4. Light: one motivated source, its direction, and its softness. Example: "a single soft cool daylight source from the upper right, falling off gradually into shadow."
5. Framing and composition: camera height, angle, and where the subject sits. For hero images, keep the left 45 to 50 percent calm and dark for headline copy, subject weighted right.
6. Materials: brushed steel, matte stone, warm timber, board-formed concrete, honed dark stone. Name grain, joints, contact shadows.
7. Camera: full-frame camera, 35mm to 65mm lens look, moderate depth of field, fine grain.
8. Color: the restrained institutional palette below, stated positively (low saturation, muted, desaturated steel).
9. Aspect ratio: set in the generation controls (16:9 for heroes), not only in text.
10. Short closing constraint line: "Real architectural photography, not CGI, not illustration, no text, no logos."

## Restrained institutional ARTEX Data color rules

- Canvas and shadows: smoked obsidian #0B0D12, with preserved shadow detail. Not navy-blue, not black crush.
- Refraction and edge light: muted steel-sapphire, desaturated, closer to cool steel-slate #8FA8C8 and deep steel #3B5F96 than to any bright blue.
- Materials: real architectural materials, brushed steel, matte stone, warm timber, concrete, honed finishes, natural light falloff.
- Highlights: platinum and cool white specular edges only, small and restrained.
- Saturation: low. The image should read like a private bank or architecture firm's annual report, not a gaming storefront.
- Forbidden: neon, electric cobalt, bright Steam-style blue glow, cyan rim light, purple, rainbow, lens flares, glowing grids, floating UI panels, circuitry, particles.
- Zero text in images: no letters, numbers, logos, watermarks, signage, or screens. All typography is composited in post.
- Zero people, faces, or hands unless a brief explicitly asks for them.

## QA checklist after every generation

- View at full size: one focal point, coherent light direction, believable refraction and contact shadows.
- Check saturation: if any area reads as bright or electric blue, regenerate with stronger desaturation language.
- Check for text, letters, logos, or watermark artifacts.
- Check the copy zone: the left side must stay calm and dark enough for headline contrast.
- Compare against the previous hero side by side before approving.

## Standing rule: grounded, real-world photography (Wade, Dec 28, 2026: "less sci fi glass")

- Use grounded, real-world architectural and executive studio photography only.
- Light: real daylight or soft natural architectural light, with a source you could point to.
- Materials: brushed steel, matte stone, warm timber, concrete, clean modern Dallas or Chicago architectural exteriors, or restrained executive workspace details.
- Palette stays restrained and institutional: deep charcoal and slate tones, with subtle natural cobalt-sky or steel-blue shadow notes only.
- Composition: quiet negative space on the left for crisp typography, subject weighted to the right for hero images.
- ZERO sci-fi glass cubes. ZERO glowing futuristic prisms. ZERO floating glass objects. ZERO neon. ZERO synthetic 3D renders or CGI.
- Zero text, letters, logos, watermarks, or signage in images.
