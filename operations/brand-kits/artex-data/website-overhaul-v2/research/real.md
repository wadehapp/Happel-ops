Page image: https://static.higgsfield.ai/og/v4/blog/trulli/how-to-make-ai-images-that-look-like-real-photos-1sgcplk.jpg

How to make AI images that look like real photos

# How to make AI images that look like real photos

AI images look fake for a reason you can fix: the model fills every gap you leave with its own glossy, airbrushed default. Tell it exactly what a real photographer would have used, on a real face, under real light, and most of that plastic look disappears.

This post is the recipe I use for Higgsfield contest entries, plus the mistakes that taught me each part of it: a dragon that refused to hide in a mountain, a 45-second rocket launch that fell apart, and a logo that only worked once I deleted almost everything. Every lesson comes with a prompt you can copy.

## The realism recipe: five ingredients and a set of negatives

A realistic prompt answers the questions a photo editor would ask: who is this, what was it shot on, what does the skin look like, where is the light coming from, and what is it not. Skip one and the model fills it in with CGI.

1. A real person, not a character. Describe someone who could stand in front of a camera: age, build, hair, scars, clothes. For fantasy, write "a real actor in prosthetic makeup" instead of "an elf" or "an orc". The model then renders silicone, glue lines and real eyes instead of a game asset.
2. A real camera and lens. Name the kit: ARRI Alexa for film stills, Canon EOS R5 with a 100mm macro for close detail, Hasselblad for portraits and products, 35mm film for grain and warmth. The camera name pulls in a whole look: depth of field, colour science, lens character.
3. Real skin. Ask for visible pores, small flaws, freckles, fine hair, uneven tone. Perfect skin is the single biggest giveaway.
4. Natural or motivated light. Every light needs a source you could point to: a window, a torch, a streetlamp, overcast sky. "Dramatic lighting" with no source gives you the orange-and-teal AI glow.
5. Film grain. A little grain breaks up the too-clean digital surface and hides small artifacts.

Then close with the negatives:

- `real photography, not CGI, not 3D render, not illustration, no text`
- `not resembling any real person` for any character, so you get an original face and stay within contest rules
- `no retouching, no skin smoothing` if faces still come out waxy

Here is the full recipe in one prompt:

```
Close-up portrait of an original fictional woman in her late 30s, weathered fisherwoman from the north coast, wind-burned cheeks, visible pores, freckles across the nose, a small scar on the chin, loose strands of salt-stiff hair, wearing a worn yellow oilskin jacket. Overcast daylight from a harbour on the left, soft and grey. Shot on Hasselblad, 80mm lens, shallow depth of field, fine film grain. Real photography, not CGI, not 3D render, not illustration, no text. No retouching, no skin smoothing. Not resembling any real person.
```

And the fantasy version, where the trick is the prosthetic:

```
Film still of a real actor in full prosthetic makeup as a battle-scarred orc warlord, silicone appliances with visible edges blending into real skin at the eyes and lips, sweat and grime, real yellowed teeth, black fur mantle over rusted armour. Lit only by a torch on the right, cold blue moonlight behind. Shot on ARRI Alexa, 35mm lens, 35mm film grain. Real photography, not CGI, not 3D render, not illustration, no text. Not resembling any real person.
```

## Lesson one: don't say "dragon"

I wanted an ancient dragon sleeping inside a mountain, so big you'd mistake it for the ridge. Every prompt with the word "dragon" in it gave me the same thing: a mountain, with a separate dragon pasted on top. The word pulls in the model's idea of a dragon as a whole creature, and that idea wins over the landscape.

The fix was to stop describing a creature and start describing a mountain, the way a landscape photographer or a geologist would. Talk about ridges, scree, basalt columns, ice, overhangs. Then let the creature live in the hints: a rock formation that reads as a brow, scale-like plates of fractured stone, a cave that is just a little too round.

Two more things made it work:

- Darkness hides what would look fake. A fully lit creature has to be perfect everywhere. In deep shadow, the eye fills in the rest, and your imagination does a better job than the model.
- An eye emerging from shadow beats a bright reveal. One huge amber eye, half open in the dark, is scarier and far more believable than a whole dragon in daylight.

```
Landscape photograph of a vast dark mountain ridge at blue hour, fractured basalt plates overlapping like enormous scales, a long jagged ridge line, frost in the cracks, scree slopes and low mist in the valley. Deep in a shadowed overhang near the summit, a single huge amber eye with a vertical slit pupil is half open, catching the last cold light. Everything else stays in deep shadow. Shot on Hasselblad, 50mm, long exposure, fine grain. Real photography, not CGI, not 3D render, not illustration, no text.
```

The word "eye" is the only creature word in there, and it stays small.

## Lesson two: a still is a promise the video has to keep

Most of my realistic stills end up as start frames for Kling. That's where two expensive mistakes happened.

A weak end frame drags the whole clip toward it. Kling morphs from the start frame to the end frame. If the end frame is slightly off (a face that drifted, a creature with the wrong proportions), the video spends its last seconds bending everything toward that mistake. If you can't get the end frame right, leave it out and let the prompt carry the ending.

One generation, one place, one camera move. My 45-second rocket film tried to go from a crowd at a fence, to the launch, to space, to the empty cabin inside, all in one generation. It fell apart: faces melted between scenes and the transitions turned to mush. What works is one location and one continuous camera move, like a slow arc around two characters in a snowy camp. If the story needs four places, make four clips and cut them together.

Rules of thumb that came out of it:

- Put the faces that matter in the start frame, and keep the camera on them.
- Let big new things (a creature, a crowd) appear slowly through mist, snow or smoke, so they sharpen into shape instead of being invented mid-shot.
- Give scale as numbers and comparisons: "a rocket over 120 m tall, seen through a 400mm lens from a fence 3 km away" beats "a huge rocket".
- Describe physics as something you can see. "Crosses the frame in under a second" works; "very fast" doesn't.

## Pick the right model and the right frame

The same prompt looks different in different models, so match the model to the job.

| Job | Model | Aspect ratio |
| --- | --- | --- |
| Portraits, headshots, a recurring Soul ID character | Soul 2.0 | 4:5 or 9:16 |
| Film stills, cinematic scenes, Kling start frames | Soul Cinema | 16:9, or 9:16 for vertical video |
| Anything people will watch on a phone | Either | 9:16 or 4:5, never 21:9 |

Wide 21:9 looks great on a monitor and tiny on a phone, where most contest voters will see it. Unless the brief asks for cinemascope, frame for the phone.

## Ads and recurring characters

Products: keep them unbranded. For ad-style shots, describe the product by shape, material and colour, and add `no logos, no labels, no text`. Models invent garbled brand marks that ruin a clean shot, and real brands are a rights problem anyway.

```
Studio product photo of an unbranded matte black ceramic coffee cup on wet slate, steam rising, a single soft window light from the left, water droplets on the stone, shallow depth of field. Shot on Hasselblad, 100mm macro, fine grain. Real photography, not CGI, not 3D render. No logos, no labels, no text.
```

Characters: change the scene, not the face. My recurring character Freja is a Soul ID. The moment I describe her face in a prompt, the description fights the ID and she drifts. So her face never goes in the text. I only change the scene, the makeup and the expression. If the expression comes out weak, I move it to the very start of the prompt, where it gets the most weight.

```
Furious, jaw clenched, eyes narrowed. Freja standing in a rain-soaked alley at night, smudged black eyeliner, wet hair stuck to her cheek, neon reflections in the puddles behind her. Shot on ARRI Alexa, 50mm, film grain. Real photography, not CGI, no text.
```

## Lesson three: a logo is one shape

For the Highsfield logo I started with whole scenes: a mountain, a dragon, a lens, an eye. At full size they looked great. At 32 pixels, as an avatar or a tab icon, they turned into a smudge. At small sizes only one bold shape survives.

So I cut everything except the strongest shape: a full-frame, hyper-detailed macro of a single dragon eye. It reads as an eye at any size, and the realism recipe still applies (macro lens, real texture, motivated light).

```
Extreme macro photograph of a single reptilian dragon eye filling the entire frame, amber iris with fine radial fibres and gold flecks, a vertical slit pupil, tiny overlapping scales around the eyelid with moisture on them, a sharp catchlight from one small light source. Shot on Canon EOS R5, 100mm macro, razor-thin depth of field, fine grain. Real photography, not CGI, not 3D render, not illustration, no text.
```

For angry variants, don't write "angry". Change the anatomy: a narrowed eye, a furrowed brow ridge of heavy scales pressing down over it, and a needle-thin pupil. Those three edits read as rage even at icon size.

## The cheat sheet

One template to copy, then fill in the brackets:

```
[Expression first, if it matters]. [Shot type] of [a real person / a real actor in prosthetic makeup as ...], [age, build, hair, one or two flaws], visible pores, freckles, [clothes]. [Place, as a photographer would describe it]. [Light source you could point to]. Shot on [ARRI Alexa / Hasselblad / Canon EOS R5 100mm macro / 35mm film], [lens], film grain. Real photography, not CGI, not 3D render, not illustration, no text. Not resembling any real person. [No retouching, no skin smoothing.] [No logos.]
```

And the short version of every lesson:

- Describe a real person, name a real camera, ask for real skin and a real light source.
- Say what it is not: not CGI, not 3D, not illustration, no text.
- Don't name the monster. Describe the place, and let one detail in the shadow do the work.
- Skip a Kling end frame you can't get right. One location, one camera move per generation.
- Soul 2.0 for portraits and Soul ID, Soul Cinema for film stills and start frames. Frame for the phone.
- Unbranded products, no logos. Keep a Soul ID character's face out of the prompt.
- A logo has to survive at 32 pixels: one bold shape.

RT

Robert Trulli Updated Dec 23, 2026 · 10 minutes