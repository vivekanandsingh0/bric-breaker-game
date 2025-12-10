# Audio Assets for Brick Breaker Game

This folder contains the audio files used in the game. Currently, placeholder files are provided.

## Required Audio Files

1. **hit.mp3** - Played when ball hits paddle or wall
2. **brick_break.mp3** - Played when a brick is destroyed
3. **lose.mp3** - Played when player loses a life
4. **bounce.mp3** - General bounce sound effect

## How to Replace Audio Files

1. Find or create short sound effects (recommended < 1 second duration)
2. Convert them to .mp3 format
3. Replace the placeholder files in this folder with your audio files
4. Keep the exact filenames listed above, or update the paths in `script.js`

## Recommended Audio Sources

- **Freesound.org** - Free sound effects library
- **Zapsplat.com** - Free sound effects for games
- **OpenGameArt.org** - Open source game assets
- **Create your own** - Use tools like Audacity or online generators

## Audio Specifications

- **Format:** MP3
- **Duration:** 0.1 - 1.0 seconds
- **Sample Rate:** 44.1 kHz recommended
- **Bit Rate:** 128 kbps or higher
- **Volume:** Normalized to prevent clipping

## Notes

The game will continue to work without audio files. If an audio file is not found, the game will silently continue without playing that sound effect. The audio system includes error handling to prevent crashes from missing files.
