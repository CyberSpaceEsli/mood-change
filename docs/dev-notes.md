# Mood Change: dev, release and audio notes

Things learned while setting up local builds, TestFlight and the affirmation audio (Nov–Dec 2026). Not derivable from the code.

## App identity
- Expo SDK 58, React Native 0.88, Expo Router (`src/app/`), bundle ID `org.swf.app.rain`, EAS account/owner `1ohr`, App Store Connect app ID `6744898593`.
- GitHub: `CyberSpaceEsli/mood-change`. Earlier SwiftUI versions of the app live in `~/Documents/Code/rain` and `~/Documents/Code/mood`.

## Running locally
- Simulator: `npx expo run:ios` (first run generates the git-ignored `ios/` folder and installs CocoaPods; needs `pod` on the Mac).
- Real iPhone: `npx expo run:ios --device "<device name>" --configuration Release`.
  A **debug** device build fails with *"No script URL provided"* (it needs Metro's address); use **Release**, which embeds the JS bundle.
- After adding a library with native code (e.g. `expo-audio`) the dev build must be rebuilt.
- `expo-audio` needs the `"expo-audio"` entry in the `plugins` list of `app.json` (upstream added it).

## TestFlight release (EAS)
- Command: `npx eas-cli@latest build --platform ios --profile production --auto-submit --non-interactive --no-wait`.
  `eas.json` uses `appVersionSource: remote` + `autoIncrement`, so the build number rises by itself (builds 4, 5, 6 are all version 1.0.1).
- Check progress: `npx eas-cli@latest status` (builds, workflow runs, submissions). The build takes about 7 minutes; the **submission often sits "in queue" for 20–60 minutes and then finishes by itself**. Do not resubmit unless it is still stuck after about an hour (`eas submit --platform ios --id <build id>`).
- After the upload Apple needs about 5–15 minutes to process the build before it shows in TestFlight.
- EAS packs the **working tree** (uncommitted changes included) and ignores git-ignored files. Check `git status` and that every `require()`d asset exists before building: a file deleted locally but still required by code breaks the Metro bundle.
- **Ask before building** about what ships (which audio file, uncommitted changes).

## App Store Connect / TestFlight gotchas
- Internal group **testers** (App Store Connect users) gets a new build automatically; they must **accept the invite** (status "Invited" until they do) and be signed in to TestFlight with the Apple ID the invite was sent to.
- **External testers** (not on the team) show "No Builds Available" until Beta App Review approves the build, and each new build needs a new review. Fill in "What to Test" with real text and the Test Information contact details.
- "Ready to Submit" on a TestFlight build only refers to the external review step; it does not block internal testers.
- The Distribution page has a draft **iOS App Version 1.0.4 "Prepare for Submission"** that cannot be removed or edited from the UI. **Never click "Add for Review" there**: "Automatically release this version" is selected and approval would publish the app.
- Inviting a tester through Users and Access needs an Apple ID that matches the invited email, two-factor authentication, and a browser without tracking-protection issues (a sign-in loop or endless spinner usually means a mismatched Apple ID or a blocked cookie; try a computer or a private window).

## Affirmation audio
- `src/components/LoveAffirmations.tsx` loads `assets/audio/love-affirmations-1.m4a` (voice only, **16.8 s**, `DURATION = 16.8`; keep the constant equal to the file's length).
- The text: "Love does not blame. / Love takes nothing personally. / Love is patient, / and I choose love over ego." The same affirmations also exist in the SwiftUI projects (`rain/rain/RAINView.swift`, `Localizable.xcstrings` has German and Dutch translations).
- Voice: ElevenLabs, model `eleven_v4`, default voice settings, voice ID `N0jieEJqw6VqtLxcLm5e`, 2.5 s of silence between lines. MiniBreak's latest voice "Heather" is `plP9aw1rizYgjFfuvLQ7`. Voice IDs of other candidates tried: `UrHwYe995WqRWGlA4spv`, `EST9Ui6982FZPSi7gCHi`, `Jr0eJTLeBJLy415J4T8R`, Rachel `ROMJ9yK1NAMuu1ggrjDW`. The classic "Rachel" ID `21m00Tcm4TlvDq8ikWAM` now resolves to a different voice.
- ElevenLabs finding (from MiniBreak): `<break>` tags in the text make it ignore the speed setting, so each line is generated separately and the pauses are added as silence.
- Generate a take: `ELEVENLABS_KEY_FILE=<path to key file> VOICE_ID=<id> NAME=<label> python3 scripts/affirmation_tts.py OUT_DIR eleven_v4` (needs ffmpeg; the key file is never committed).
- Mix with music (not used by the app yet): `scripts/mix_affirmation_music.sh VOICE.m4a MUSIC.mp3 OUT.m4a` gives music at 18 % from 0 s, voice from 3.0 s, 1 s of music after the voice, then a 3 s fade-out. `love-affirmations-N0jieE-v4-music.m4a` (22.4 s) was made this way from `celeronbeats-awakening-breath-586197.mp3`. To use it, point the `require` at it and set `DURATION = 22.4`.
