# Glup stories

The Stories button and `#stories-title` open two independent shelves. Play-Along occupies the top row and Read-Along the bottom row. Each shelf keeps its position during the visit. Entering a story pauses the home audio. Returning focuses the book that was opened.

Load each new story before `stories/player.js` and add it to `books` in display order. Supply a unique ID, title and a square cover with its title using `shelfCover` (a path relative to `index.html`). Set `format:'read-along'` for narrated stories. Play-Along is the default. The six original covers use the `covers` coordinates in `assets/playroom/stories.png`. Books without cover art fall back to a title.

`playroom.js` draws the cabinet and `playroom.css` sets the number of visible books per row. The library in `player.js` shows three books in landscape and two on portrait phones. The arrows and swipe gestures cycle within each row. Keyboard users can use Left, Right, Home or End on a cover. Test returning to a book after a swipe and after rotating the screen.

## Full-screen story reader

`reader.js` supplies the shared toolbar, live reading panel and page controls. `reader.css` reserves a separate row for the text so it never covers the Play-Along targets. Read-Along also accepts a one-based page number in the address, for example `#story/glup-moonlight-wish/4`. Play-Along advances only after the activity. Press Repeat if the browser blocks audio on a direct visit.

## Animated stages

All books mount a stage for each page. `stage.js` lists the environments in page order. Each square landscape atlas in `assets/stories/lands/` contains two illustrated panoramas. Separate foreground pieces such as `echo-fern.webp` are loaded directly by their scene. A plain name selects the upper half and `/1` selects the lower half. The same landscape can appear in several scenes. Check the framing in `stage.css` on a phone and a wide screen, especially the bus on page 2 of Red Balloon.

`glup-volume.js` draws Glup as a continuous 3D surface. On the forest walk, the firefly page and the hill, Glup swings his arms as he steps. The star floats alongside him as a sibling of `.wish-walk`. Both follow `--walk` and `--climb` on the scene. For adjustments to the pose, check both extremes of a stride and the ends of his antennae. The firefly and the star have their own movement and light.

`cast.js` loads when a story opens. The other characters and objects are meshes with individual joints, eyes and expressions. One WebGL 2 canvas renders them into cells. The player copies each cell into its original HTML control, so touch targets, keyboard navigation and accessible names stay in the player. Keep each new model inside its 2 by 2 cell through the full movement. Keep the vector art for devices without WebGL 2. Characters use a resting pose when reduced motion is on. The Play-Along observer updates the cast after a hatch, a bloom or the arrival of a new friend. Abort the previous page before attaching the next one.

For a replacement dialogue, update the matching entry in `storySpeech`, `rainSpeech`, `flightSpeech` or `speech` in `lost-echo.js`. Each hexadecimal digit is one 40 ms frame of normalized voice level. Follow playback time on the existing audio element, including when the child taps the speaker. Keep story names, MP3 paths and word timings together.

The renderer ships locally in `assets/stories/vendor/three-182.js` with the upstream MIT license. To reproduce it, install `three@0.182.0` and `esbuild@0.25.12` in a scratch directory. Use the following entry as `bundle.js` and copy the resulting module and Three.js license to the vendor directory.

```js
export {Scene, OrthographicCamera, WebGLRenderer, Mesh, SphereGeometry, CylinderGeometry, TubeGeometry, CatmullRomCurve3, Vector3, Group, ExtrudeGeometry, Shape, Color, ShaderMaterial, TorusGeometry} from 'three'
```

```sh
./node_modules/.bin/esbuild bundle.js --bundle --format=esm --minify --legal-comments=inline --supported:template-literal=false --outfile=three-182.js
cp node_modules/three/LICENSE THREE-LICENSE.txt
```

## Play-Along stories

`munchy-bug.js` and `little-seed.js` define nine activities each. Each scene uses its ID for Glup's spoken instruction and `text` for the matching caption. An optional `success` supplies a second audio clip with its caption in `reply`. The `task` selects an action and `items` specifies the objects children can tap inside the illustration.

- `play-along.js` stages the scene, renders Glup with `glup-volume.js`, animates each action, and advances automatically. The previous-page button lets children play the preceding activity again. The final page offers Play again. Opening or restarting starts at the first page.
- `play-art.js`, `art.js` and `seed-art.js` contain the garden, flowers, watering can, insect, fruit and visitors. `play-along.css` positions objects relative to the scene and honors reduced motion. The flight paths use measured positions at the current viewport size.
- `play-sound.js` plays one voice at a time, drives the mouth from the audio level, and generates the original melodies and sound effects with Web Audio. Each book starts from the home preferences. The two controls adjust music and voice with effects independently during the current story. The bubble replays Glup's current words. Going home closes the audio context and cancels pending scene work.
- The 32 new Little Dude II recordings are in `audio/play-along/`. Growing Colors uses the four existing Find prompts in `audio/prek_color match/`. Keep the MP3 names, visible words and spoken words together when editing a scene. Reload the versioned assets in `index.html` when publishing changes.

Munchy Bug accepts food taps in any order and queues each bite and count. The last activities give the caterpillar a leaf, wrap it in a cocoon and reveal the butterfly. In Little Seed the child can tap the seed or drag it into the pot. Flowers respond to the requested color. A wrong tap or a short wait highlights the matching flower. The friends greet Glup individually before the final bloom.

### Glup and the Quiet Forest

`quiet-forest.js` defines nine activities and supplies a `playScene` function to the shared player. The shared player handles navigation, speech, the canvas and cleanup. The forest stages its own characters and provides a pose callback for Glup. Each scene's `id` and `success` match the 18 Little Dude II recordings in `audio/quiet-forest/`. The artwork in `forest-art.js` includes the cover, woodland layers, animal joints, drums and lights. Positions are relative to the stage. `quiet-forest.css` adjusts them in portrait and honors reduced motion.

`forest-score.js` uses the shared Web Audio buses. The opening stays quiet until the owl wakes. Each new sound joins the arrangement at 100 bpm. The audio clock also drives Glup's dance. Moving back restores the layers for that page. The drum game demonstrates left, right, left and highlights the next drum without a time limit. During the finale the six animals remain playable until the child restarts or leaves.

`callGain` adjusts individual animal sounds for taps and solos. Their musical responses use half the boost in dB. New calls within 100 ms of another tap share the available volume to keep simultaneous touches below clipping. Check the loudest combined peaks as well as single taps after changing gains.

Test out-of-order taps, quick taps during the drum demonstration, a wrong drum, the splash at each drop's landing, the three groups of lights and solos during the concert. Check that replaying or leaving an activity cancels its timers and audio.

When testing, check quick repeated taps, missed drops, speaker replay, audio toggles, reduced motion, keyboard activation, previous page, restart, and leaving during a sound or animation. Check the mouth, watering can and flower positions in portrait and landscape.

### Glup and the Bubble Dragon

Open the first Play-Along cover or visit `#story/glup-bubble-dragon`. The other three Play-Along stories are reachable with the shelf arrows. The book has a separate square cover in `assets/stories/covers/bubble-dragon.webp`. The first five scenes use the spring valley in the upper half of `assets/stories/lands/bubbles.webp`. The last four use the sunset below it.

`bubble-dragon.js` defines the nine activities and its music. Hatch the egg, tickle the dragon, pop three bubbles, follow the colors, free the butterfly, play three notes, rescue Glup, make the rainbow and join the dance. Only the colors require an order. A missed color cues the right bubble. After the closing exchange, bubbles reappear until the child chooses Play again or Stories.

`dragon-model.js` supplies the egg and the articulated dragon for `cast.js`. The face moves with the head. The dragon reacts to `data-mood` and `data-event`. Both characters dance to the Web Audio clock. The illustration and hit areas in `bubble-dragon.css` switch positions for narrow screens. The egg and dragon also have SVG versions for browsers without WebGL 2.

The 23 local ElevenLabs recordings in `audio/bubble-dragon/` use Little Dude II for Glup (15 files) and Chutki for the dragon (eight with a `d-` prefix, including the hiccup and double sneeze). Keep this prefix when replacing a take. It selects whose mouth follows the voice signal in `play-sound.js`. The melody quiets during speech and leaves room for the child's notes on page 6.

Test a fast sequence of taps, the blue, yellow and pink prompts, Repeat, going back during the hiccup, and switching music and sound independently. Verify that the newly hatched dragon appears with reduced motion, that Glup stays inside the bubble on page 7 and that the rainbow stays behind both characters.

## Read-Along Stories

The four narrated books use the same reader and speech bubbles in `moonlight.js` and `moonlight.css`. Each scene with a character line supplies `who`, `line` and `talkAudio`. The illustration calls `actor(who, classes, art)` to put a replay button on the speaker. `StoryReader.followSpeaker` in `reader.js` measures the dialogue, toolbar and characters when the bubble opens or the viewport changes. Its `characters` table stores each head centre and the outer and inner radii relative to the actor. Add new speakers there and check the replay button and tail with the character in motion. The SVG tail follows the speaker while the paper stays in place unless a face needs the space.

Start plays the first narration. When the current page finishes playing `audioNarration`, the reader shows the text and plays the character recording on the same audio element. The bubble stays visible. Tapping the speaker icon or character replays just that line. Repeat restarts the full page, including its dialogue. With sound off, the bubble is visible and playback requires a tap. Changing pages or leaving stops the current voice. The book music continues between pages and stops when leaving.

`glup-volume.js` renders Glup on a 418 px canvas throughout all 36 pages. It builds a single depth surface for his body, arms, hands and feet, projects the expression onto it, then lights the entire character. The home screen uses its original atlas.

Each hand pose in `glup-acting.js` gives a bend point and a palm position in 3D, followed by wrist angle, finger spread and index extension. `roundedArm` uses the bend point for both controls of a cubic Bézier curve. The arm radius stays between 24 and 27 model units through a turn. To change the reach, move the palm and check the bend halfway through the gesture. For the balloon, adjust the grip in `balloon-flight.js` and check the cord length in `red-balloon.css` together.

`glup-acting.js` controls the action. Each scene ID has a sequence of poses for the narration and, if present, another for the character recording. Each beat specifies seconds, left and right hand positions, gaze, tilt in degrees, facial expression and an optional dip in pixels. The second sequence follows the recording's `currentTime` on both autoplay and replay. When another character speaks, Glup reacts with his eyes, face and hands. Only his own recordings drive his mouth. Reduced motion holds a single pose. With sound off, scene movement follows elapsed time and the speaker still replays the dialogue on demand.

When changing a recording, check the corresponding poses against the words. For a new scene, use a unique scene ID across the four books. Add its beats to `scenes` or supply `scene.poses(beat)` for book-specific gestures. Use `scene.move` for movement that needs the narrator and speaker clocks. A scene without beats uses a neutral listening pose.

## Glup and the Moonlight Wish

`moonlight.js` defines nine narrated scenes. Pages 1–8 have lines for Glup, the little star and the moon. Page 9 ends with narration alone. `voiceFile` is the existing MP3 stem in `audio/read aloud moonlight wish/`, including `gluo6` on page 6. The mouth timings for all three characters are in `storySpeech` in `moonlight.js`.

The moon in Across the Lake uses Candy - Young and Sweet (ElevenLabs, Eleven v4) in `audio/read aloud moonlight wish/moon5.mp3`.

## Glup and the Sad Cloud

This is a nine-page read-along. `sad-cloud.js` provides the scenes, inline SVG artwork, word timings, character reactions and replay hook. `sad-cloud.css` handles the garden, weather, character motion and reduced-motion layout. The shared reader in `moonlight.js` selects the illustration adapter from the book.

**A Little Sneeze** has a dedicated performance in `glup-acting.js` that combines a flinch, jump, landing and reply. The cloud sneezes once per narration. Repeat resets the CSS animation together with the audio. The speaker only replays Glup’s line.

In `audio/sad-cloud/`, Glup uses ElevenLabs Little Dude II - Cartoon Character (Eleven v4) for sneeze, listen, thirst and dance. The cloud uses Chutki - Cute Kids Cartoon Character (Eleven v4) for hide, shower and splash. The flower uses Lulu Lolipop - High-Pitched and Bubbly (Eleven v4) for drop and bloom. The narrator uses Kokoro (af_heart). Page one includes a sniffle at 1.47 s, then Chutki inhales at 2.35 s and sneezes at 3.09 s. Keep the animation cycle in sad-cloud.css aligned with the 6.54 s recording. Numbered MP3s are narrations, named files are character lines. If replacing them, update `rainTimes` in seconds for each word and `rainSpeech` for Glup's lines (40 ms RMS windows, one hexadecimal digit per window). The background track is `audio/soft-pages-turning.mp3`, attenuated by 21 dB from the supplied original.

## Glup and the Red Balloon

This is a nine-page read-along. `red-balloon.js` contains the script, word timings, the characters’ lip movement data, the scene renderer and SVG art. `red-balloon.css` animates the flight, spray and echo. In the ocean scene, `whale` in `cast.js` keeps both pupils centred on the face through blinks while the flipper, tail and mouth move independently.

`balloon-flight.js` supplies `art.flight` to the shared pose renderer. The renderer inverts the pose transform so the closed left hand stays on the cord. The tether endpoint and the rider pivot share `--grip-x` and `--grip-y`. The right hand follows the dialogue. The launch and landing use the narration clock reset on Start and Repeat. Check the grip, leg motion and bubble placement on portrait and landscape screens after changing the pose.

`audio/red-balloon/` contains the nine numbered narrations and nine character lines generated with ElevenLabs Eleven v4. Alex Wright narrates, Little Dude II voices Glup, Candy voices the balloon, Lulu Lolipop voices the bird and George voices the whale. The mountain greeting has echoes at 720 and 1440 ms. Only the initial call drives Glup’s mouth. If replacing audio, update `flightTimes` and `flightSpeech` as for Sad Cloud. The supplied Glup’s Skyward Drift plays at a gain of −21 dB in `skyward-drift.mp3`.

## Glup and the Lost Echo

Visit `#story/glup-lost-echo` or tap the first cover on the Read-Along shelf. The fourth title is available with the shelf arrows. The nine pages in `lost-echo.js` have separate narration and dialogue poses. Keep the two clocks aligned with the question from behind the fern on page 2, the wagging tail on page 3, the reveal and falling leaf on page 4, the call and response on pages 6 and 7, the run and tail hug on page 8 and the three greetings on page 9. The movements in `lost-echo.css` follow the stage dimensions and the reduced motion preference.

`stage.js` selects the top half of `assets/stories/lands/echo.webp` for the trail and the bottom half for the lake. The foreground `echo-fern.webp` parts as Pip emerges. The cover is `assets/stories/covers/lost-echo.webp`. In `fox-model.js` the `fox` and `mama` models have their own joint and face animation. The `wag` model uses Pip’s tail and hides her body until page 4. It has its own SVG fallback. The `wrap` model draws Mama's tail in front of them on page 8. Check `#story/glup-lost-echo/8` with WebGL 2, with the SVG fallback and with reduced motion.

In `audio/lost-echo/`, the numbered clips use local Kokoro narration (af_heart). Glup uses existing Little Dude II recordings from Red Balloon (peaks) and Sad Cloud (listen). ElevenLabs Eleven v4 supplies both foxes. Pip uses Lulu Lolipop (High-Pitched and Bubbly) on pages 2, 3, 4, 6 and 8. Mama answers on page 7 with Candy (Young and Sweet), played at 94.8% speed for a lower, warmer tone. The final call combines Glup, Pip’s giggle and greeting, Mama’s reply and a quiet echo of Glup. The original instrumental loop is `valley-waltz.mp3`. All audio is pre-rendered. No speech service is needed during playback.

If a clip changes, update `times` in seconds for the highlighted words and `speech` in 40 ms amplitude samples for the speaker. Stop the mouth track before any echoes. Pip explains her secret song, then sings at 1.96 seconds on page 6. The quieter repeat begins at 4.32 seconds. Keep the notes in `lost-echo.css` and the breathing, paws and mouth in `fox-model.js` aligned with that call. For the finale, `greetings` in `fox-model.js` holds the 40 ms mouth samples for each fox, starting at frames 18 and 62. Glup’s initial greeting uses `speech.finale` and the last echo has no lip movement. Recheck the laugh, timing of the notes and reply offsets if the mix changes. Test Start, automatic dialogue, the speaker, Repeat, sound, navigation, restart and returning to the correct book.
