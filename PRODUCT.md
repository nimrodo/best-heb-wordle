# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary user is one specific player, who plays on her phone as many Puzzles a day as she likes. She has no known accessibility needs.

Other people come second but must be served: recipients of a Sent Puzzle and other visitors need to understand the game without anyone explaining it to them.

## Product Purpose

A Hebrew word-guessing game in the style of Wordle, with no daily limit. It succeeds when she enjoys playing as much as she wants, and when someone arriving from a link can play straight away.

## Positioning

- Unlimited Puzzles: every Solution is used once before any repeats.
- Built around how Hebrew works: Prefix-attached forms are accepted as Guesses but are never Solutions, final letters appear only in the last tile, and uncommon Solutions are marked as Hard words.
- A player can send another player a chosen word as a link.

Terms are defined in [`GLOSSARY.md`](GLOSSARY.md).

## Operating Context

- Played on a phone. The interface is in Hebrew and runs right to left.
- A Puzzle in progress survives a reload.
- When a Puzzle ends, a sheet shows the result and, for some words, a short Meaning.
- Wrong or mislabelled words are reported through a prefilled GitHub issue.

## Capabilities and Constraints

- A static site on GitHub Pages, with no server.
- No accounts and no tracking. Stats and the Streak are kept on the device.
- Word lists are static files built offline by `pipeline/` and committed.
- The code is AGPL-3.0-only.

## Brand Commitments

- The name shown in the game is וורדל.
- The surprise full-screen heart stays.
- The current neon arcade look was not named as a commitment.

## Evidence on Hand

- Real word data: `public/guesses.txt`, `public/solutions.json`, `public/definitions.json`.
- Credits shown in the game: Hspell, OpenSubtitles (CC BY-SA), Hebrew Wiktionary (CC BY-SA 4.0).
- There are no testimonials, usage figures or press. Do not invent any.

## Product Principles

1. Design for her first: a choice that suits her wins over one that suits a general audience.
2. Never require an explanation from a person: a newcomer with a link can understand and play.
3. Play on her terms: no daily limit, account or tracking.
4. Hebrew is the native language of the game, not a translation layer.

## Accessibility & Inclusion

No special needs are known. Keep the current basics: Marks differ by shape as well as colour, reduced motion is respected, and controls have screen-reader names.
