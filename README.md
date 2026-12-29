# Sound Rocket

A free reading, math and geography game for Pre-K to 5th grade. Play it at https://rgupta42-del.github.io/Sound-rocket/ on a phone, tablet or computer. No accounts and no ads; progress stays on the device. On an iPhone or iPad, Share → Add to Home Screen opens it like an app.

## How it plays
- **The map.** Each grade is a planet (Pre-K is the Moon, 5th grade is Pluto). A planet has two to four short **missions**, and each mission is one to four games. The child's pilot stands on the best game to play next; any other stop on an open planet can be played too.
- **Rounds.** A round is 6 to 8 questions (fewer for the longer games). Finishing always earns a star; careful playing earns up to three. A missed question comes back at the end of the round, and getting it then counts.
- **Space friends.** Each mission ends in a challenge that mixes its games together, with a few questions from earlier missions. Two stars there brings a friend home. When every friend on a planet is home, the next planet opens.
- **Three rounds a day** launches the rocket, and the game says it's a good place to stop.
- **Stories.** 38 books, at least four per grade. Pre-K books read themselves aloud; older children read and tap any word they need. After a book: two questions (one to find, one to think about), putting the events back in order, and something to talk about with a grown-up.
- **When a child is stuck.** A wrong tap says what it was and brings up a picture that helps (ten frames, bars, an array). After two misses the answer lights up and the child taps it. Two hard questions in a row and the next one has fewer choices.

**Grown-ups** (👪 on the map): the week at a glance, what needs work, grades, opening one game or everything, backup, and tips.

## What the design is based on
| In the game | Why |
|---|---|
| Letter names and sounds taught together, then used at once | Teaching both together helped preschoolers learn letter sounds ([Piasta, Purpura & Wagner 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC2885812)) |
| Sound Boxes: tap each sound, then spell it with letters | In a [2024 meta-analysis](https://www.edweek.org/teaching-learning/how-much-time-should-teachers-spend-on-a-foundational-reading-skill-research-offers-clues/2024/02) of phonemic awareness teaching, the benefit peaked at about 10 hours of practice overall, but kept growing longer when letters were included |
| Word Ladder: change one sound at a time | Word Building (Beck), tested with struggling readers by [McCandliss and colleagues 2003](https://sites.pitt.edu/~perfetti/PDF/Focusing%20attention%20decoding%20children%20with%20poor%20reading-%20MCandlis%20et%20al..pdf) |
| Writing letters stroke by stroke | Writing with a pencil beat typing for learning letters in a [kindergarten study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6987467), so paper practice is still worth doing |
| Number Race on a straight, numbered path | Linear number board games improved preschoolers' number knowledge; circular ones didn't ([Siegler & Ramani](https://www.cmu.edu/dietrich/psychology/cs/research-teaching/docs/SieglerBoardGamesCDPerp2009.pdf)) |
| Number lines, bar pictures, word problems in every grade from K | Three of the recommendations in the [What Works Clearinghouse elementary math guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/26) |
| Mixed challenges, and items that come back on later days | Mixing problem types raised test scores from 38% to 61% in a [7th-grade trial](https://ies.ed.gov/use-work/awards/efficacy-study-interleaved-mathematics-practice); evidence for younger children is thinner |
| Praise for what the child did, never "smart" | Children praised for being clever chose easier work afterwards ([Mueller & Dweck](https://parentingscience.com/praise-and-intelligence/)) |
| Big targets; tapping instead of drag-and-drop | Small targets confuse young children, and drag-and-drop is hard for them ([NN/g](https://www.nngroup.com/articles/children-ux-physical-development/)) |

Most of these studies tested teaching by people, not apps. The game itself hasn't been tested in a study.

## Files
No build step: open `index.html` through any web server.
- `js/data.js`, `stories.js`, `strokes.js`: words, vocabulary, books, how letters are written
- `js/reading.js`, `math.js`, `geo.js` (maps in `geo-maps.js`): what each game asks, and each planet's missions (`UNITS`)
- `js/modes.js`: the 14 ways to play a question (pop, sort, pairs, build in order, write, race…)
- `js/app.js`: the map, rounds, stories, players and grown-ups pages
- `js/store.js`: saved progress and spaced repetition; `js/audio.js`: sound; `sw.js`: offline play
- `tools/`: `node tools/export_list.js` lists every recording the game can ask for, then `python3 tools/build_audio.py <kokoro folder>` records what's missing (Kokoro TTS, voice "af_heart") and deletes what's unused. `build_geo.js` makes the maps.

To add a game: write a skill in the subject's file that returns a question for one of the modes, and add its id to a mission in `UNITS`.

## Tests
- `node tests/questions.js --clips`: about 35,000 questions; every answer is there, is the only right one, and has its recordings
- `node tests/play.js [subject] [grade]`: a robot plays every game in a real browser, getting some wrong on purpose
- `node tests/app.js`: old saves, double taps, unlocking, backup, stories, planets opening

When releasing, raise `?v=` in `index.html` and `VERSION` in `sw.js`.
