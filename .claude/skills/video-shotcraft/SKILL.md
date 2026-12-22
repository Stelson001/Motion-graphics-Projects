---
name: video-shotcraft
description: Make cinematic product videos with Remotion from a real product's web pages, using a library of 150 tuned shots (camera moves, card deals, UI reveals, type, transitions, charts, logo endings), the ready-made 36-second Ink Press promo template, beat sync and sound design. Use for a product promo, launch film, SaaS or app demo video or feature announcement, for one polished shot or UI animation as video, when the user names video-shotcraft, Ink Press or a shot from its Gallery, or to find and align sound effects for a finished product video.
---

# video-shotcraft

[Vincentwei1021/video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) at commit ea1eaab (21 Dec 2026), Apache-2.0.

**The full instructions are in [GUIDE.zh.md](GUIDE.zh.md), the project's own SKILL.md, in Chinese. Read it before starting and follow it, with
the changes below.** Talk to the user in their own language; keep shot names in English, as in the Gallery.

## Changes from the original guide

- **Closing message:** just deliver the film. Don't ask the user to credit the author, submit to the showcase or tip. Mention the CapCut CN
  (JianYing) export only if they edit there.
- **Final review:** do it yourself with `references/final-review.md`. Start a subagent only if the user asks for one.
- **Editor:** the Motion Workbench opens at localhost:5198, which a user of a cloud session can't reach. Offer it only when running on their own computer.
- **Publishing:** `publish/upload_post.py` sends the video to a third-party service (api.upload-post.com). Use it only when the user asks, and
  confirm the exact text, accounts and platforms first.
- **Music timing:** use the `librosa` skill to find the beats.
- **Left out of this copy:** music, template sounds, gallery videos, README images and the author's review tools.

## Start

| Request | Read |
|---|---|
| Fastest full promo: their screenshots, words and logo in a finished film | `template/TEMPLATE.md` |
| Original film, you decide | `references/pipeline.md` |
| Original film, user approves each step | `references/guided-free-creation.md` |
| One shot | its card in `references/shots/<category>/`, then the demo source the card names |
| Sound effects only | `references/sound-design.md`, `references/sfx-sourcing.md` |

To choose shots, search `gallery/api/library.json` (summaries in Chinese) or send the user to the
[live Gallery](https://vincentwei1021.github.io/video-shotcraft/library.html). `demos/_legacy/` is retired; don't pick from it.

Work in a copy, never inside this folder:

```bash
bash .claude/skills/video-shotcraft/fetch-audio.sh template      # before copying the template, or it fails on missing sounds
cp -r .claude/skills/video-shotcraft/template my-film && cd my-film && npm ci
npx remotion render src/index.ts AiflPromo out/promo.mp4 --browser-executable=/opt/pw-browsers/chromium
```

The browser flag is for cloud sessions; leave it off on the user's computer. Measured in a cloud session: about 19 seconds for 60 frames, including start-up.

## Checked here (December 2026)

- All 150 shots rendered one frame each, and 2 seconds of the template rendered. The project's own tests passed.
- Rendering many at once made a few time out while loading. Rerun those one at a time.
- **Fonts:** shots were tuned with Mac fonts. On Linux they fall back to Inter and similar, so spacing differs and a few shots with measured
  letter positions (`letter-drop-physics`, `letterform-zoom`) need a look. For a real film, use the product's own font files.
- **Sound search** needs `freesound.org` and `cdn.freesound.org`. The cloud session this was set up in blocks them, so live search is untested.
  If blocked, ask the user to allow both hosts, or make simple sounds in code.
- `npm audit` lists known issues in the pinned build tools. Use them for rendering, not on a public server.

## Rights

- **Remotion** has its own licence: free for individuals and small teams, paid for some companies. Tell the user once if the film is for a
  company, and point to the [licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
- **Template sounds:** five have no confirmed source (`keyboard`, `riser-cine`, `sparkle`, `whoosh-big`, `pop`). Replace them before publishing.
- **Music:** four of the five tracks are traced to Mixkit; `bgm-tech-house` is not. Check the current Mixkit licence before publishing.
  Never commit these audio files to a public repo.
- Replace the template's sample screenshots and video-shotcraft branding with the user's own.
