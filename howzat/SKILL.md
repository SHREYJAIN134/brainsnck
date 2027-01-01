# Howzat Tech daily reel

Make one Hinglish explainer reel (15–22 s) on a **scroll-stopping money or business concept** and post it on
Instagram @howzat.tech and on YouTube Shorts (channel How's That, @HowsThat-c9o; section 8b).
Owner: Shrey Jain. Talk to him in Hinglish (Hindi in Roman script), short and simple.
**Since 2026-12-13 (Shrey):** the niche is money + business only (section 1), and every reel is animated with the
Lemo-Opuscar skill in a **Sketch & Board** style, switching style by content (section 5). The first reel of this
kind (credit card minimum due) is in `films/min-due/` and is the reference for the pipeline, not for the look: its
One-line Drawing style is never used again (Shrey, 2026-12-16).
Reels are short so the free ElevenLabs credits last a reel a day: about 300 credits per reel, 10,000 a month.

## 0. Setup (fresh container)
- `cd howzat/engine && npm i @fontsource/poppins @fontsource/jetbrains-mono`
- `pip install --break-system-packages kokoro-onnx soundfile librosa`
- Kokoro model (reference voice only) into `howzat/engine/models/` (do not commit):
  `https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx` and `voices-v1.0.bin`.
- Chromium + Playwright are pre-installed; ffmpeg is available.
- Lemo-Opuscar (section 5): load the `lemo-opuscar` skill; run its `setup.sh` (library → `~/lemo-opuscar`) and start
  `setup.sh deps` (core tier, a few minutes) in the background right at the start of the run. Fonts a style names come
  from google/fonts pinned in that style's demo `tools/fonts.sh` (the plain github.com/raw URL gives 403 here).

## 1. Topic
First check `log.json`: if it already has an entry for today's India date (Asia/Kolkata), a reel is already up
today, so do nothing else and stop without messaging Shrey. Exception (2026-11-19): if that entry's `note`
says it was the previous day's reel posted after midnight, today still needs its own reel, so carry on.

**Niche: money + business concepts only (Shrey, 2026-12-13; replaces the topic mix of 2026-11-11).** Every reel is
a scroll-stopping concept about money or business, with `"pillar"` either:
- `paisa`: the viewer's own money: credit cards, loans, EMI ("no cost EMI"), UPI, bank charges, fees, tax, insurance,
  savings traps, inflation, scams that take money. Explain how it works and what it costs; never advise what to buy,
  sell or invest in (say "ye financial advice nahi" in the caption).
- `business`: how companies make money and trick, price or grow: pricing psychology (decoy, ₹99, shrinkflation),
  dark patterns, platform fees, business models (how an app or brand earns), deals, auctions, startup economics.
No more railway, cricket, phone or city topics unless the reel's concept itself is money or business (IPL auction
economics: yes; a DRS row: no). Never the same `angle` as yesterday, and alternate `paisa` and `business` when the
scores are close. The "tum vs someone" mini story still works (tum vs bank, tum vs the app, tum vs dost).
Endings (at most 6 words): `paisa` "Paise ke aise raaz... follow karo!", `business` "Business ke aise raaz... follow
karo!". In `topics.json`, topics outside these two pillars are out of the niche: don't score or pick them.

**Data first, never random (Shrey's rule, 2026-11-07).** Pick the topic from what got the most reach:
1. Refresh the numbers: in Shrey's Chrome open `https://www.instagram.com/howzat.tech/reels/` in a new MCP tab, run
   `[...document.querySelectorAll('a[href*="/reel/"]')].map(a => [a.getAttribute('href'), a.innerText])`
   (the number on each tile = views), close the tab. Update `views` in `insights.json` for every reel (match the
   `/reel/<code>/` with `log.json` permalinks; add new reels with their `angle` and `conflict`), set `checked`.
   No Zapier calls for this: the Zapier connection has no Insights permission, and the task budget is tight.
2. Learn: only compare reels at least 48 h old. A winner has ≥ 3× the median views. If new data changes the
   "What works" list below, update it (short, with numbers).
3. What works (2026-11-08, 9 reels ≥ 48 h old, median 155):
   - Winners, 1,118–1,589 views: Hawk-Eye/DRS (cricket + umpire-vs-machine controversy), Tatkal (everyone's
     pain + a villain: 58% bots), Google Maps (true story: one man fooled Maps with 99 phones). Gym myth-buster
     extra: 685.
   - Losers, 115–155 views (10× less): UPI, CAPTCHA, Shazam, FASTag, squat study. All neutral "X kaise kaam
     karta hai" with no villain and nothing at stake for the viewer.
   - 2026-11-09: Waiting list (trains, tum vs dost story) 2,599 in 10 h = best ever. Digital arrest (scam
     villain + money) only 292 at 46 h, so a villain alone isn't enough: the niche (trains) matters most.
   - 2026-11-10: railway 2/2 since the niche lock and still climbing: Waiting list 3,211 at 41 h, Lower berth
     1,352 at 30 h. Median of the 10 reels ≥ 48 h old is now 227.
   - 2026-11-11: railway 3/3 since the lock: Train priority (delays, tum vs Vande Bharat) 1,536 at 20 h, Lower
     berth 1,368 at 51 h, Waiting list 3,417 at 3 days. Median of the 12 reels ≥ 48 h old is now ~500.
   - 2026-11-15: Current booking (railway, practical tip, no real villain) only 150 at 3.5 days: the first railway
     flop, so trains alone aren't enough either. IPL max-fee (cricket + paisa + villain) 1,353 in ~1 day. Shaadi
     card (safety) 187 at 40 h, like digital arrest (307): scam reels stay low. Median of 14 reels ≥ 48 h ~500.
   - 2026-11-16: IPL max-fee 1,355 at ~3 days (2.7× median, just under winner); cab surge (paisa + true rain
     story + algorithm villain) 1,206 in ~1.5 days. Paisa/cricket with a villain hold up. Median of 16 reels ≥ 48 h ~500.
   - 2026-11-17: cab surge 1,208 at ~3 days (flat after day 2); Waiting list still climbing (3,828). All 17 reels
     ≥ 48 h, median 694, so a winner now needs ~2,100. Nothing new posted 2026-11-16 (publish failed).
   - 2026-11-19: wl-refund (railway money, tum vs railway) 1,445 at ~2 days: railway now 5/6 above 1,300; only
     current booking (no villain) flopped. Flight fare 387 at ~19 h, Dhoni collab 152. Median still ~694.
   - 2026-11-20: fog-pass (railway safety/tech, no villain) only 163 at ~22 h, like current booking (157): both
     railway flops had no villain. Flight fare 497 at ~1.7 days. Median of 18 reels ≥ 48 h ~699.
   - 2026-11-22: snicko-gap (cricket DRS row, fresh news) 1,152 in ~32 h: cricket controversy holds up again.
     fog-pass flat at 164 (railway with no villain flops). Flight fare 497 at ~2 days. Median of main reels ≥ 48 h ~800.
   - 2026-11-23: ola-tip (paisa dark pattern + Rs 10 lakh fine) 1,317 in ~42 h; caller-name (phone, CNAP news, weak
     villain) only 137 at ~26 h, a flop like UPI/Shazam. snicko-gap flat at 1,154. Median of 19 main reels ≥ 48 h ~1,130.
   - 2026-11-24: chain-pull (railway rules + prankster villain + 1 saal jail stakes) 1,571 in ~21 h: railway with a
     villain works again. caller-name flat at 141, ola-tip 1,322. Median of 21 main reels ≥ 48 h 1,128 (winner ≥ ~3,400).
   - 2026-11-25: umpires-call (cricket DRS rule explainer, no fresh villain) only 147 at ~16 h, far behind snicko-gap
     (fresh DRS row, 1,156). chain-pull flat at 1,574 (~38 h). Waiting list 4,102. Median of 22 main reels ~1,140.
   - 2026-11-26: ticket-dalal (railway booking + insider villain + 3 saal jail) 1,487 in ~36 h: railway with a villain
     holds again. umpires-call flat at 148 (~2 days). Waiting list 4,127. Median of 23 main reels ≥ 48 h 1,128.
   - 2026-11-27: fake-discount (paisa + inflated-price villain + sale news) only 159 at ~21 h, early like umpires-call.
     ticket-dalal flat at 1,487, Waiting list 4,132. Median of 24 main reels ≥ 48 h ~1,140.
   - 2026-11-28: drs-review (fresh cricket DRS row, captain vs bowler) 1,327 in ~19 h: cricket with a fresh row works
     again. fake-discount flat at 160 (~40 h), a paisa flop. Median of 24 main reels ≥ 48 h 1,142.
   - 2026-11-29: sim-binding (phone + scammer-abroad villain + new rule) only 201 at ~24 h: phone flops again (caller-name
     141), even with a villain. drs-review flat at 1,335 (~43 h). Median of 25 main reels ≥ 48 h 1,128.
   - 2026-11-30: concussion-sub (fresh cricket news: helmet blows + the 2025 like-for-like row) 1,329 in ~29 h: cricket with
     fresh news holds (drs-review 1,339). sim-binding flat at 201 (~2 days), a phone flop. Median of 27 main reels ≥ 48 h 1,128.
   - 2026-12-01: biscuit-gang (railway safety + drugging-gang villain, March case, no fresh news) only 338 at ~18 h, far behind
     chain-pull (1,571 at 21 h) and ticket-dalal: an old case may be the gap. concussion-sub flat at 1,331 (~2 days). Median of
     28 main reels ≥ 48 h ~1,145.
   - 2026-12-02: wtc-draw (fresh cricket news + WTC % paradox) 1,345 in ~27 h: cricket with fresh news holds again. biscuit-gang
     779 at ~45 h (up from 338, still half of chain-pull/ticket-dalal). Median of 29 main reels ≥ 48 h 1,128.
   - 2026-12-07: rac-fare (railway booking, unfair system + Parliament panel, no human villain) only 528 at ~5 days, about a
     third of the railway villain reels (chain-pull 1,580, ticket-dalal 1,499). biscuit-gang flat at 783, wtc-draw 1,347.
     No reels logged 2026-12-03 to 12-06. Median of 31 main reels ≥ 48 h 1,129.
   - 2026-12-08: wl-coach (railway rules + fine/deboarding stakes, tum vs WL crowd) 1,324 in ~18 h, back with the railway
     villain reels; rac-fare flat at 528. Median of 31 main reels ≥ 48 h 1,129.
   - 2026-12-10: ipl-tax (cricket + paisa, taxman villain, no fresh on-field row) only 146 at ~32 h, a flop like umpires-call
     (148), though ipl-max-fee did 1,362: cricket works with a fresh row, not a money explainer. wl-coach flat at 1,330
     (~2.3 days). Median of 32 main reels ≥ 48 h ~1,146.
   - 2026-12-11: vb-meal (railway money + fresh U-turn news, tum vs railway) 1,212 in ~40 h, level with the railway villain
     reels; ipl-tax flat at 147, wl-coach 1,331. Median of 33 main reels ≥ 48 h 1,129.
   - 2026-12-13 (niche change to money + business): money reels so far: a villain + the viewer's own stakes won
     (ola-tip 1,322, cab surge 1,208, ipl-max-fee 1,362, vb-meal 1,212); a money explainer with no story flopped
     (fake-discount 163, ipl-tax 147, flight fare 497). hidden-fee posted 01:30 IST; min-due (first Lemo-Opuscar
     reel, One-line Drawing) 03:45 IST. Compare the new look against these once they are 48 h old.
   - 2026-12-14: the two 2026-12-13 money reels are low early: hidden-fee 129 (~13 h), min-due 161 (~10.5 h, first
     Lemo-Opuscar look). Too early to judge (< 48 h); shrinkflation (business, Tablet Sketch) posted 14:47 IST.
   - 2026-12-16: shrinkflation (business: everyday pack + company trick + tum vs company, Tablet Sketch) 1,343 in ~46 h, back
     with the villain reels; the two 2026-12-13 paisa reels flopped at 3+ days (min-due 161, hidden-fee 129), so the new look
     is not the problem: a business trick on an everyday buy works, a paisa explainer does not. free-delivery (business,
     Marker on Paper) posted 13:12 IST.
   - 2026-12-17: free-delivery (business: app trick on an everyday buy, tum vs app, Marker on Paper) 1,424 in ~28 h, the
     second business-trick win in a row after shrinkflation (1,344, flat at ~3 days). min-due 161 and hidden-fee 129 stay
     flat: paisa needs a true case or a villain, not an explainer. popcorn (business, Sketchnote, film release day) posted 17:55 IST.
   - 2026-12-19: popcorn (business: theatre trick on an everyday buy, tum vs theatre, Sketchnote) 1,238 at ~42 h: business
     tricks 3/3 now (shrinkflation 1,347, free-delivery 1,425). No reel 2026-12-18 (run fired late). recharge-28 (business:
     28-day 'monthly' plans = 13 recharges, first Chalkboard reel) posted today.
   - 2026-12-21: recharge-28 only 156 at ~38 h, the first business-trick flop: a telecom/phone topic, and phone topics flop even
     as a business trick (caller-name 141, sim-binding 201). popcorn flat at 1,238. fake-timer (business: false urgency on a
     sale app, tum vs app, first Stick-figure reel) posted 02:41 IST.
   - 2026-12-22: fake-timer only 204 at ~40 h, a second business flop in a row after recharge-28 (156). Topic rule changed
     in the scheduled prompt (Shrey, 2026-12-22): every reel is now a Hinglish quantum explainer, one idea per reel. First one:
     tunnelling (ball vs wall hook, phone memory payoff, first Whiteboard reel) posted 19:42 IST; compare at 48 h.
   - 2026-12-31: tunnelling (first quantum reel: ball vs wall hook, phone memory payoff) 610 at ~8 days: 3-4x the flops but
     about half the money-trick winners. No reels 2026-12-23 to 12-30 (Chrome offline on the runs). On Shrey's live request
     ('run 6 times') six quantum reels went up the same day, one style each: superposition (coin), uncertainty (Hawk-Eye),
     photon (red vs blue light), double slit, entanglement (Delhi vs Mumbai), quantum lock (bank encryption). Compare at 48 h.
   - 2027-01-01 (~27 h, early): of the six 2026-12-31 quantum reels, only double-slit took off (1,186: a "kis se niklega?"
     mystery + "naapna hi game badal deta hai" twist); the other five sit at 120–163. Tunnelling 611. Next pick: the
     observer/paradox angle (quantum Zeno, 'nazar' hook; script ready in scripts/2027-01-01_zeno.json, not posted yet).
   - Not the reason: length, posting time, look and voice were the same for all of them.
   - So: mass Indian passion (cricket, trains, paisa, phone/WhatsApp life) + conflict (villain, scam, cheat,
     controversy, unfair system, or a true mini story with a character) + the viewer's own stakes (paise,
     ticket, time, safety).
4. Score every `paisa`/`business` topic in `topics.json` without `"status": "posted"`, plus 2–3 fresh money or
   business ideas from today's news (web search): mass relevance 0–2 (how many viewers live this money moment) +
   conflict/story 0–2 (a villain, a trick, a trap, a true case) + viewer's stakes 0–2 + fresh news angle 0–1, minus
   2 for a neutral "how X works". Write `score` and a one-line `why` on each. Pick the highest score that the niche
   rule above allows. Check `log.json` so no topic repeats.
5. Line 1 of the script is a scene with tension or a character (like the 3 winners), never a bare number or
   an app name.

Research the chosen topic with web search before writing: every fact and number must come from a reliable
source (keep 1–3). If the research finds a better hook than the one in `topics.json`, use it.
In 15–20 s there is room for one idea only: one wow fact, the "kaise" in 2–3 steps, the payoff.
If a company's internals aren't public, say "aam taur pe" instead of claiming exact details. No politics,
religion, medical or financial advice.

## 2. Script
Write `scripts/<YYYY-MM-DD>_<slug>.json` like the reference: `title`, `lines` (6–8 lines, 35–45 spoken words
total; the whole typed text, tags and spaces included, must be at most 270 characters: count it), and `caption`, `hashtags`, `sources`, `cover` (2–3 short title lines, one punchy word for the pill).
- Lines: Hinglish, short, punchy; hook in line 1 (a surprising fact or mini story), 2–3 steps, a quick payoff,
  and a short last line asking people to follow for more (at most 6 words, must contain "follow"): the niche
  ending from section 1. Shrey's rule (2026-11-05): no more "Ye reel dost ko bhejo" endings.
- Also add `"style"` (the Lemo-Opuscar style used, section 5) to the script JSON.
- ElevenLabs tags in English brackets (they cost credits too), at most 2 in the whole script: [curious], [excited], [whispers], [mischievously],
  [laughs], [sarcastic]. "..." for pauses, CAPS for one stressed word.
- Also write `engine/script_<slug>.py` with `LINES` in the format of `engine/script_maps.py`: per line
  `(speed, pause, [(caption_roman, tts_devanagari, keyword, colour)])`. Captions are the spoken words without tags,
  2–4 words per chunk; the Devanagari text is only for the Kokoro reference voice (same words, Devanagari script).

## 3. Voice (ElevenLabs, voice "Bunty – Punchy, Crisp and Reel King", model Eleven v4)
Shrey is on the ElevenLabs **free plan**: Bunty works on the website only, not through the API. So:
1. Claude in Chrome (Shrey's real Chrome; load the chrome-browser skill first): open
   `https://elevenlabs.io/app/speech-synthesis/text-to-speech` in a new tab in the MCP tab group.
   **Account (Shrey, 2026-11-27): always the ElevenLabs account `shreystudyonly@gmail.com` ("Study only Shrey",
   avatar S; 10,000 free credits a month; Bunty added to My voices on 2026-11-27).** Before generating, open
   `https://elevenlabs.io/app/settings` and read the email. If another account is signed in, sign it out yourself
   (avatar → Sign out) without asking, then sign in to `shreystudyonly@gmail.com`; if ElevenLabs is logged out,
   sign in the same way. Sign in only with **Sign in with Google** → choose `shreystudyonly@gmail.com` (it is a
   Google account signed in to Shrey's Chrome). Never type a password or an OTP: if Google or ElevenLabs asks for
   one, or that account is not in the Google chooser, post nothing and tell Shrey that sign-in to
   shreystudyonly@gmail.com needs him once. Check the settings email again after signing in.
   (2026-11-28: "Sign in with Google" opens Google in a popup window outside the MCP tab group, where the tools can't
   reach it. On the sign-in page first run `const o = window.open.bind(window); window.open = (u, n) => o(u, n);`
   with javascript_tool, then click the button with a real click (a JS click is blocked as a popup): Google opens as
   a tab in the group a few seconds later; pick "Study only Shrey" there. Don't reload the ElevenLabs tab meanwhile.)
2. Voice: if it doesn't already show Bunty, open the voice picker → **My voices** → hover Bunty → **Use**.
   (If Bunty isn't in My voices, find "Bunty – Punchy, Crisp and Reel King" in the Voice Library and add it
   first; if it isn't there, fail.)
   Model must be **Eleven v4**.
   Credits: read the account's remaining credits on the site. Credits ≈ 1.17 × characters (reel 1: an
   818-character script used 952), so a 270-character script costs about 320. If remaining < 1.2 × the script's characters,
   don't generate: post nothing, tell Shrey "ElevenLabs credits khatam (<remaining> bache) — dusre account se
   login karo", and stop.
3. Click the text box, select all and delete any old text, type the full script (all lines joined with spaces,
   tags included). Click **Generate speech** once. No retakes, ever.
   Note the remaining credits after generating; they go in the final message (section 9).
4. When it finishes, pause playback, click the download icon in the bottom player (Generation 1).
   (2026-12-16: the site now makes two versions per generation, "Version 1" and "Version 2", and charges once; take
   Version 1, which the bottom player shows, and never generate again.)
   (2026-12-21: the player's download button stayed disabled ("Loading..." on both versions) and the History tab's
   download icon did nothing. Fix without a new generation: reload the page, open History, press Play on the item whose
   length matches Version 1 (the player's `audio.duration`), then in javascript_tool fetch the player's `audio.src`
   (a data: URL) into a blob and click a temporary `<a download="ElevenLabs_<date>_Bunty_<slug>.mp3">` for it.)
5. `device_list_dir` on `C:\Users\SHREY JAIN\Downloads`, take the newest `ElevenLabs_*Bunty*.mp3` (modified in the
   last few minutes), and `device_stage_files` it into the container. Close your Chrome tab.
If ElevenLabs is out of credits, or the sign-in to `shreystudyonly@gmail.com` above fails: post nothing, tell Shrey in
one short message what failed, and stop.
If Chrome/the computer can't be reached (Shrey's rule, 2026-11-13): post nothing and don't wait for Shrey: schedule
a one-time retry 30 minutes later exactly as step 5 of the scheduled-task prompt says, every 30 minutes until the
reel runs (section 1 stops a run once today's India date is in `log.json`), and give up only after 23:30 IST. (If Shrey ever says he upgraded to a paid plan, the API route through
Zapier ElevenLabs `text_to_speech` with voice_id `FZkK3TvQ0pjyDmT8fzIW`, model `eleven_v4`, works instead; its
`audio_url` is copied into the repo with the Zapier GitHub `create_file` action, content = that URL.)

## 4. Captions in sync
1. Reference voice: `python3 gen_voice.py hm_omega <work>/ref script_<slug> models` (from `engine/`).
2. `python3 align.py <work>/ref/voice.wav <work>/ref/timings.js <bunty.mp3> <work>/timings.js`
   It maps chunk times onto Bunty with DTW and snaps them to his pauses. Check the printout: line starts should
   sit on the pauses; fix any obviously wrong boundary by hand (nearest pause).
3. `ffmpeg -i <bunty.mp3> -ac 1 -ar 44100 -af loudnorm=I=-16:TP=-1.5:LRA=11 <work>/voice.wav`

## 5. Animation: Lemo-Opuscar, Sketch & Board (Shrey, 2026-12-13)
Every reel is made with the **lemo-opuscar** skill (load it with the Skill tool; it fetches the library to
`~/lemo-opuscar`, `LIB=` in its output) in one of these 6 **Sketch & Board** styles:
Whiteboard Explainer (`whiteboard`), Chalkboard (`chalkboard`), Sketchnote (`sketchnote`), Stick-figure Explainer
(`stick-explainer`), Tablet Sketch Explainer (`ipad-sketch`), Marker on Paper (`marker-paper`).
- **Never use One-line Drawing (`one-line`), the style of the first reel `films/min-due/` (Shrey, 2026-12-16: "don't
  use the single line drawing ever").** `films/min-due/` stays only as a pipeline example, not as a look.
- **Switch styles by content; never stick to one** (Shrey: "keep switching according to the content"). Pick the style
  whose native moves fit the concept (a number worked out → Marker on Paper or Chalkboard; a "tum vs company" story →
  Stick-figure; a process or business model → Whiteboard or Sketchnote; a single trap or a graph → Chalkboard or
  Whiteboard; a product or object → Tablet Sketch). Never the same style as the previous reel (`style` in `log.json`); prefer
  one not used in the last 3 reels. If two fit equally, pick at random.
- Follow the library: `AGENTS.md` (Workflow), the style's `STYLE.md` (fixed), `DIRECTOR.md`, `TECHNIQUE.md`. Skip the
  brief questions (the brief is this file): language Hinglish, voice = the Bunty mp3 (no TTS), no storyboard.
  Write `TREATMENT.md` first, only then read the style's `DEMO.md`/demo code (`setup.sh demo <slug>`) for techniques.
  Never copy the demo's story or shots.
- Project folder: `films/<slug>/` in this repo (commit the source, `TREATMENT.md`, `CREDITS`, `build.sh`; never `out/`
  or `bunty*.wav`). `films/min-due/` shows the whole pipeline: an engine adapted from the style demo, `story.js` with
  the voice lines and chunk times, `drawing.js`, `shots.js`, `subs.js`, `mix.py`, a `?cover=1` mode for the cover.
- Format: 1080×1920, 30 fps (`--size 1080x1920 --fps 30` on every render tool), length = voice + ~1.4 s.
  Keep important things between y 300 and y 1420; Hinglish captions in the style's own type at y ~1500–1600,
  written on chunk by chunk from the section 4 timings, one spoken line at a time (old line gone before the next).
- Numbers on screen as the style writes them (labels on the drawing); one accent colour where the style allows.
- Ending: the follow call in the style's own grammar: `@howzat.tech` written on and a follow box/button that gets
  ticked or tapped on the caption chunk containing "follow". No `theme.js` profile card any more.
- Look check before rendering: render the whole picture and a contact sheet of key moments with `still.mjs`, fix
  framing, overlaps and caption clashes, then render once with `video.mjs`. Original drawings only: no brand logos,
  no real people.
- 2 CPUs here: a 22 s reel renders in about 1.5 min with `--workers 2`.

The old soft-flat canvas engine (`engine/theme.js`, `<slug>.js` scene files) is no longer used for new reels;
`engine/gen_voice.py` and `engine/align.py` are still used for the caption timings (section 4).

### Old engine (before 2026-12-13, kept for reference)
Work in a copy of `engine/` (`<work>/`, link `node_modules`, put `timings.js` and `voice.wav` there).
- `theme.js` is the look, "soft flat": one plain, soft background colour, soft flat accents (`C.yel`, `C.pink`,
  `C.cyan`, `C.grn`, `C.org`, `C.red`), dark navy cards (`C.box`), ink outlines (`INK`) and hard offset shadows
  (`hardShadow()`), keyword pills, sparkle bursts, flat colour-band wipes, the "follow for more" ending
  `sceneFollow`, end card with the logo and "Follow @howzat.tech". Don't change it. Shrey wants plain colours that are easy on the eyes: **no glow, no
  neon, no gradients, no blur, no harsh saturated colours** in scene code (use the `C` palette; theme.js already
  ignores `shadowBlur`). Start `<slug>.js` with `window.BG = '<colour>';` and choose the colour by the script's
  vibe (Shrey leaves it to you), e.g. `#33407a` soft navy (internet, security, "andar ka raaz"), `#5a4e8c` dusty
  purple (apps, fun, mystery), `#2f6b70` soft teal (money, travel, India systems, everyday life). Other colours
  are fine if they stay soft and muted, mid-dark enough for white captions, and not red or pink (red alerts
  vanish on them). Try not to repeat the last `bg` in `log.json`.
- Make `<slug>.js` from `maps.js`: keep everything up to and including `phoneBody()` (helpers, background,
  chips, map, phone, eye), replace the Maps scenes with this topic's scenes, and define
  `window.TOPIC` (header word, e.g. 'UPI'), `function sceneList()` returning `[[start, end, fn], ...]`
  (use `LS(i)`/`LE(i)` line times and `CK('chunk text')` chunk times; last scene ends at `END + 0.4`),
  `function STEPS()` (2–3 short step labels with their start times), and `function reelBursts(t)` (sparkle
  bursts on the 2–3 key reveals). Keep `captions`/`draw` from `theme.js`.
  The last line always uses `sceneFollow` from `theme.js`: end `sceneList()` with
  `[LS(N) - 0.4, END + 0.4, sceneFollow]` (N = last line). It shows the @howzat.tech profile card, taps the
  Follow button on the caption chunk that contains "follow" and pops a FOLLOW FOR MORE pill. No "send to a
  friend" chat scene any more. Point `index.html` at `<slug>.js`
  instead of `maps.js`.
- Every line gets a visual that moves with it: phones, maps, servers, cards, counters, arrows, packets. Original
  drawings only: no brand logos, no real people, no copied footage. Keep important things between y 300 and
  y 1420 (captions sit at y ~1505; Instagram covers the bottom).
- Look at full-size preview frames of the 4–5 busiest moments (`python3 render.py preview t1,t2,...`), fix
  overlaps, then render once: duration = `TL.dur + 0.9 + 1.6` → `python3 render.py render <dur>`.

## 6. Sound
**Since 2026-12-13:** score and foley follow the chosen style's sound palette (`STYLE.md` §7, DIRECTOR.md §6): the
style's own instrument(s), action sounds from the page's `window.EV` (`events.mjs`), real silences on stops; music
ducks ~5 dB under Bunty. Voice must sit about 14 dB above the bed (print it, as `films/min-due/mix.py` does).
Master to −14 LUFS with a two-pass ffmpeg `loudnorm` (`core/render/mux.sh` wants ffmpeg 7; this container has 6), and
add `-shortest` when muxing. Example: `films/min-due/mix.py` (pen-on-paper from pen speed, Karplus-Strong plucks
on the drawing's corners, no library downloads needed).

Old engine (before 2026-12-13): copy `mix_maps.py`, replace its `ev` list with this reel's events (whoosh on scene changes, pop on chips, ding on a
correct/tick moment, alert + thud on a big reveal, msg sounds in chat scenes), keep the beat and ducking.
`python3 mix_<slug>.py <dur>`, then
`ffmpeg -i out/video.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart out/final.mp4`.
Follow ending (t0 = last line start − 0.4; tap = start of the last line's chunk containing "follow" + 0.2, at
least t0 + 0.95): whoosh at t0 − 0.25, pop at t0 + 0.1 and t0 + 0.45, click + ding at tap, pop at tap + 0.25.
Check: the voice must be clearly louder than the background (about 14 dB, as in reel 1).

## 7. Cover
1080×1920 JPEG drawn by the film's own page (a `?cover=1` mode) in the reel's Sketch & Board style: the key picture
of the reel and the `cover` title in the style's type (2 short hook lines + one accent word, e.g. "TRAP!"). Keep the
title between y 600 and y 1300. (Before 2026-12-13: soft flat style with white outlined lines and a yellow pill.)
Then put the cover on the very first frame of the video (Instagram uses frame 0 as the cover when no
`cover_url` is sent, which is the case with the one-call publish in section 8):
`ffmpeg -i out/final.mp4 -i <cover>.jpg -filter_complex "[0:v][1:v]overlay=enable='eq(n,0)'[v]" -map "[v]" -map 0:a -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 -c:a copy -movflags +faststart out/post.mp4`
and host/post `out/post.mp4`.

## 8. Host and publish
1. Host on the `media` branch exactly as `skills/brainsnck-reel/SKILL.md` section 6 describes, file names
   `videos/<YYYY-MM-DD>_<HHMM>_howzat-<slug>.mp4` and `.jpg`. Confirm both raw URLs give HTTP 200.
2. Publish with Zapier Instagram for Business raw requests (`selected_api` InstagramBusinessCLIAPI,
   `connection_id` `02430411-5018-80e8-bb13-f7b4036307c6`, IG account id `17841461730434810` = howzat.tech;
   never post to BrainSnck's id). The BrainSnck task uses the same Zapier connection. Zapier charges
   **2 tasks per MCP tool call**. Zapier budget (Shrey's rule, set 2026-11-01):
   - **Before 2026-11-13 (India date): Pro trial** (1,000 tasks, trial ends 2026-11-13, no payment method saved,
     so nothing is charged). Use as many Zapier calls as the reel needs: the one call below, and the full
     fallback if it errors.
   - **From 2026-11-13: free plan, 2 tasks per reel = ONE execute call normally.** No
     `inspect_zapier_actions` (the schema is written below), no GETs.
   - **If the publish fails, never ask Shrey: do what it takes to post (Shrey's rule, 2026-11-19; replaces
     "post nothing and stop"). Keep trying until the reel is published (Shrey, 2026-11-22: "jab bhi aisa ho,
     try again, keep trying until the reel is published"; on 2026-11-22 a retry was blocked once and the reel
     only went up after he said this).** Wait 3 minutes and open `https://www.instagram.com/howzat.tech/reels/` in
     Chrome; if the new reel is there, use it. Otherwise call `publish_video` once more with the same params
     (on 2026-11-18 and 2026-11-19 the second call worked after "Video is still processing"). If that fails
     too, check Chrome again and then use the raw-request fallback below (container, `sleep 240`, publish).
     If that fails too, wait 5 minutes, check Chrome, and go round again (`publish_video`, then the fallback)
     until it is up. Before every retry make sure the reel is not already up, so it never posts twice. Stop and
     tell Shrey only if Zapier is out of tasks or Instagram gives a hard error (not "still processing" or "not
     ready") that a retry can't fix.
   No status-check GET and no permalink GET on any day:
   - **One call:** `execute_zapier_write_action` with `selected_api` InstagramBusinessCLIAPI, action
     `publish_video`, params `video` = the hosted `.mp4` raw URL (the `out/post.mp4` file), `caption`, `instagramPageId`
     `17841461730434810` (label Howzat.Tech). It returns the media `id`. Retry only as the rule above says.
   - **Fallback (any day, after a second `publish_video` also failed)** (it can give up with
     "Video is still processing", as on 2026-11-01): wait 3 minutes, open `https://www.instagram.com/howzat.tech/reels/` in Chrome; if a new
     reel is already there, it posted, use it. Otherwise use the raw requests (`connection_id`
     `02430411-5018-80e8-bb13-f7b4036307c6`): POST `https://graph.facebook.com/v21.0/17841461730434810/media`
     with JSON `{"media_type": "REELS", "share_to_feed": true, "video_url": ..., "cover_url": ..., "caption": ...}`,
     wait 4 minutes (`sleep 240`), then POST `https://graph.facebook.com/v21.0/17841461730434810/media_publish`
     with `{"creation_id": "<id>"}`. If the publish error only says the media isn't ready yet, wait 2 more
     minutes and retry it (at most 2 retries); any other error: report and stop.
   - Permalink without Zapier: in Shrey's Chrome open `https://www.instagram.com/howzat.tech/reels/` in a new MCP
     tab, take the newest `/reel/<code>/` link (it must not already be in `log.json`), close the tab. If that
     doesn't work, use `https://www.instagram.com/howzat.tech/` as the permalink.
   Caption = `caption` + blank line + "Voice: elevenlabs.io" + blank line + hashtags (always include
   #howzattech). The "Voice: elevenlabs.io" credit is required on the ElevenLabs free plan.
   If Zapier is out of tasks, or Instagram still refuses after all the retries above, report it word for word and stop.

## 8b. YouTube Shorts (Shrey, 2026-11-22: post every reel on Instagram AND YouTube, every day)
Channel: **How's That**, handle `@HowsThat-c9o` (channel id `UCctOMn-0aIlVwGRuuav5jug`), logged in in Shrey's
Chrome. Upload the same `out/post.mp4` right after the Instagram post, through YouTube Studio in Chrome (no Zapier
tasks):
1. Copy `out/post.mp4` to `/mnt/user-data/outputs/<YYYY-MM-DD>_howzat-<slug>.mp4` (the Chrome upload only takes
   files there and under 10 MB; if bigger, re-encode with a higher `-crf`).
2. Right channel first (Shrey, 2026-11-22: "login na ho toh khud login karke upload karo, phir wapas usi account
   pe le aao"). In a new MCP tab open `https://www.youtube.com/`, click the avatar (top right) and note which
   channel is active. How's That belongs to the Google account "Wasp"; Shrey's Chrome has several Google
   accounts signed in (also "The all rounders", "Study only Shrey", "ClipNest Studio", ...). If the active
   channel is not How's That: avatar → **Switch account** → **How's That (@HowsThat-c9o)** under Wasp. Then open
   `https://www.youtube.com/upload` and upload (steps 3–5). When the Short is published, switch back the same
   way to the channel that was active before, so Shrey finds YouTube as he left it.
   Never type a password: if How's That is not in the Switch account list or Google asks for a password
   (the Wasp account got signed out of Chrome), skip YouTube and tell Shrey in the final message to sign in
   to Wasp in Chrome once; Instagram still counts.
3. Don't click "Select files" (native picker): `find` the hidden file-input and use `file_upload` with the path.
4. Title: `<title> #Shorts` (max 100 chars). Description: the caption + blank line + "Aise aur raaz roz: channel
   subscribe karo 🔔" + blank line + "Voice: elevenlabs.io" + blank line + hashtags + " #shorts". Audience:
   "No, it's not Made for Kids". **Show more**: Tags = "howzat tech, ye kaise hota hai, hinglish, tech in hindi,
   hindi explainer, facts in hindi, shorts" + the reel's hashtag words (comma after each, under 500 chars);
   Altered or synthetic content = **Yes** (the narration is a realistic AI voice; YouTube asks for this).
   Next, Next, Next, Visibility **Public**, **Publish**. Take the `https://youtube.com/shorts/<id>` link from
   the "Video published" dialog, close the tab. (JS that works in Studio: title `#title-textarea #textbox`,
   description `#description-textarea #textbox` (focus, then type), `#toggle-button`, tags
   `#tags-container input#text-input`, radios `tp-yt-paper-radio-button[name=VIDEO_MADE_FOR_KIDS_NOT_MFK |
   VIDEO_HAS_ALTERED_CONTENT_YES | PUBLIC]`, `#next-button`, `#done-button`.)
   Daily upload limit: about 10 uploads per rolling 24 h, even after Shrey phone-verified the channel on
   2026-11-22 (hit again on 2026-11-23 after 10 back-catalogue uploads). If Studio shows "Daily upload limit
   reached", the Short is not uploaded (no draft is kept): close the dialog, leave `youtube_url` empty with a
   note, tell Shrey, and upload it on the next run before that day's own reel: at the start of 8b, upload
   every `log.json` reel without a `youtube_url` (oldest first; the video is in the `media` branch history,
   `git show <commit>:videos/<file>.mp4`), then today's, ~5 min apart, checking Studio's Shorts list first so
   nothing goes up twice.
5. If the upload or publish fails, check Studio's Content list first (so it never uploads twice), then try again
   until it is up, like Instagram.

## 9. Log and report
Mark the topic `"status": "posted"` in `topics.json`, append to `log.json` (`date`, `slug`, `title`, `pillar`,
`angle`, `style` (the Lemo-Opuscar style slug), `sources`, `video_url`, `cover_url`, `permalink`, `youtube_url`),
commit the script, the `films/<slug>/` source and logs, push to `main`. The BrainSnck task pushes to the same repo, so if a push
is rejected, `git fetch` + `git rebase` and push again (never `--force`).
Send Shrey one short Hinglish message: the reel title, the Instagram link, the YouTube Shorts link and the
ElevenLabs credits left. If
fewer than ~400 credits are left, add that the next reel won't fit and he should log in with another account.
