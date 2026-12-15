# Glup and the Munchy Bug

A silent, nine-scene interactive story. The library card is appended below the three grades by `app.js`. Opening a story pauses the existing music and voice; leaving restores the user's existing music preference.

- `munchy-bug.js`: scene titles, narrative, success messages, tasks and items. Each scene has `audioIntro` and `audioSuccess` set to `null`. No story narration or audio playback is implemented yet.
- `art.js`: original, editable SVG placeholder illustrations for Bug, food, egg, cocoon and butterfly. The existing Glup artwork is reused unchanged from `assets/playroom-atlas.png`.
- `player.js`: book rendering, tap interactions, page completion, previous/next navigation, replay and home. Previous pages preserve their completion during the current story; restarting or reopening resets the story.
- `story.css`: library card, book spread, garden illustration and responsive styles.

Food interactions use taps/clicks, not dragging. Each food can only count once. Next is absent until every required interaction on the page is completed. Page 9 reveals replay and home. Buttons support keyboard interaction, have accessible names, and use reduced motion preferences. The future Listen button is hidden and disabled.

To edit the story, change scene content or item lists in `munchy-bug.js`. Artwork can be replaced in `art.js` without changing the interaction buttons. Audio paths are placeholders only; filling them later requires connecting real recordings to a narration control.

Verified locally: all nine scenes, counts 1–5, leaf selection, three stars, butterfly reveal, previous-page progress, replay reset, home navigation, silent story mode, and 390px/320px mobile layout.

## Second book: Glup and the Little Seed

`little-seed.js` contains the nine scene records, future audio placeholders and a small visual adapter. `seed-art.js` contains the seed, pot, growing plant, watering can, rain, colored flowers and garden visitors. `player.js` registers both books and shares progress, next/previous, replay and home logic between them. Library buttons select a book by `data-story`.

Planting supports pointer dragging (mouse or touch) into a forgiving pot target, plus a tap/keyboard alternative. Other seed tasks use taps. A missed drop returns the seed without completing the page. The first book's data and artwork remain unchanged.

Verified: both full nine-page story flows; seed drag into the pot; tap planting at 320px; next-page gates; separate book selection; first story's butterfly ending; no horizontal overflow on mobile. Audio remains unimplemented for both books.

## Read-Along Stories: Glup and the Moonlight Wish

The home library now separates the two interactive books under **Play-Along Stories** from narrated picture books under **Read-Along Stories**. `moonlight.js` defines the nine scenes, non-interactive illustration adapter and a separate read-along controller. Each record has `audioNarration: null`; no synthetic voice or final recording is added. When a recording path is supplied, the narration button can replay it; page changes and exit stop it.

Read-along pages have no task state, targets, counters or completion gates. Next and Back turn pages freely; the ending offers Read Again and Back to Stories. Returning focuses the corresponding library section. `moonlight.css` supplies moonlight, forest, lake, hill, firefly and star movements with a reduced-motion fallback. Glup uses the existing atlas unchanged.

Verified: all nine pages on desktop and at 320px, back, restart, return to the right shelf, disabled narration placeholders, no horizontal overflow, silent story audio, and both existing book entry points plus Munchy Bug's first interaction gate.

The moon in Across the Lake uses Candy - Young and Sweet (ElevenLabs, Eleven v4) in `audio/read aloud moonlight wish/moon5.mp3`.

## Glup and the Sad Cloud

The fourth library card opens a nine-page read-along. `sad-cloud.js` provides the scenes, inline SVG artwork, word timings, character reactions and replay hook. `sad-cloud.css` handles the garden, weather, character motion and reduced-motion layout. The shared reader in `moonlight.js` selects the illustration adapter from the book. Glup uses the same canvas as the home screen and Moonlight Wish.

In `audio/sad-cloud/`, Glup uses ElevenLabs Little Dude II - Cartoon Character (Eleven v4) for sneeze, listen, thirst and dance. The cloud uses Chutki - Cute Kids Cartoon Character (Eleven v4) for hide, shower and splash. The flower uses Lulu Lolipop - High-Pitched and Bubbly (Eleven v4) for drop and bloom. The narrator uses Kokoro (af_heart). Page one includes a sniffle at 1.47 s, then Chutki inhales at 2.35 s and sneezes at 3.09 s. Keep the animation cycle in sad-cloud.css aligned with the 6.54 s recording. Numbered MP3s are narrations, named files are character lines. If replacing them, update `rainTimes` in seconds for each word and `rainSpeech` for Glup's lines (40 ms RMS windows, one hexadecimal digit per window). The background track is `audio/soft-pages-turning.mp3`, attenuated by 21 dB from the supplied original.

## Glup and the Red Balloon

The fifth card is a nine-page read-along. `red-balloon.js` contains the script, word timings, Glup’s lip movement data, the scene renderer and SVG art. `red-balloon.css` animates the trip, landscapes, bus, bird, whale and echo. The shared reader handles narration, one speaking character per page, Repeat, page changes and closing the book. The tether and rider share a moving parent. The rider’s raised hand is the pivot for both.

`audio/red-balloon/` contains the nine numbered narrations and nine character lines generated with ElevenLabs Eleven v4. Alex Wright narrates, Little Dude II voices Glup, Candy voices the balloon, Lulu Lolipop voices the bird and George voices the whale. The mountain greeting has echoes at 720 and 1440 ms. Only the initial call drives Glup’s mouth. If replacing audio, update `flightTimes` and `flightSpeech` as for Sad Cloud. The supplied Glup’s Skyward Drift plays at a gain of −21 dB in `skyward-drift.mp3`.
