Prompt start — generate exactly the following project:

Project goal: Create a complete, polished Brick Breaker mini-game using only HTML5, CSS3 and vanilla JavaScript (no frameworks). Produce three files with the exact names index.html, style.css, script.js plus any small asset files (icons/sounds) where necessary. The game must be playable on desktop and mobile (responsive and touch controls). Use an HTML5 <canvas> for the main game area and requestAnimationFrame for the game loop.

File structure (must be documented at top of index.html and in a README comment inside script.js):

/brick-breaker/
├─ index.html
├─ style.css
├─ script.js
├─ assets/
│  ├─ hit.mp3
│  ├─ brick_break.mp3
│  ├─ lose.mp3
│  └─ bounce.mp3


Provide placeholders for each audio asset (small base64 or comment with filename) and include instructions how to replace them.

Core gameplay requirements

Standard Brick Breaker mechanics:

Paddle controlled by Left/Right arrow keys (desktop) and by dragging/touch or on-screen left-right buttons (mobile).

Ball that bounces off walls and paddle, with realistic reflection angle based on hit location.

Multiple rows of bricks with different hit points/colors (e.g., single-hit, two-hit).

Bricks disappear when destroyed and increase player score.

Ball speed slightly increases with time or per level for difficulty progression.

Lives system (e.g., 3 lives). Losing a life resets ball on paddle; losing all -> Game Over.

Levels or waves: after clearing bricks the player advances to the next level with a new brick layout and modest speed increase.

Physics:

Implement simple collision detection (AABB for paddle/brick, circle-rect for ball).

Ball reflection should vary depending on where it hits the paddle: hitting near the edges produces a sharper angle.

Power-ups (at least two types, drop randomly from destroyed bricks):

Expand Paddle (temporary)

Multi-ball or Extra Life or Slow Ball (choose two and implement both)

Power-ups fall down and the paddle must catch to activate.

Scoring and HUD:

Current score, high score (persisted using localStorage), level, and lives displayed outside or inside the canvas.

Show a small animation/flash when scoring or breaking bricks.

UI / UX / Visuals

Clean modern layout: centered game canvas with a header containing the game title and controls.

Use gradients, soft shadows, and rounded corners for UI elements (but no external CSS frameworks).

Provide a Start Screen with:

Game title, short instructions (keys, touch), Start button, sound toggle, difficulty selector (Easy / Normal / Hard).

Provide Pause, Resume, Restart, and Mute controls accessible via keyboard and buttons.

Provide a Game Over screen showing final score, high score, and Play Again button.

Include small polish touches:

Particle or glow effect when bricks break (simple canvas particles).

Subtle screen shake on losing life (short CSS/canvas transform).

Smooth button hover & active states.

Make the canvas scale responsively but maintain aspect ratio; ensure crisp rendering on high-DPI devices using devicePixelRatio.

Sound

Add short sound effects for:

Ball bounce on paddle/wall

Brick break

Power-up collect

Lose life / Game Over

Provide fallback if Audio is not supported; allow user to toggle mute.

Include filenames and short base64 placeholders or instructions to drop audio files into assets/.

Code quality and organization

Use clear, commented, modular code in script.js with functions like init(), startLevel(), update(), draw(), handleInput(), resetBall(), spawnPowerup(), applyPowerup().

Avoid global namespace pollution; use an IIFE or a single Game object to encapsulate state.

Use constants for game tuning (brick rows, ball speed, paddle width, gravity of powerups, etc.) and comment how to tweak them.

Provide explanation comments for collision math and game loop timing.

Keep DOM manipulation minimal—main game drawing happens in canvas.

Accessibility & Controls

Keyboard: Left/Right arrows for paddle, Space to launch ball / toggle pause, P to pause, M to mute.

Mouse: Move paddle by moving mouse horizontally over canvas and click to launch.

Touch: Drag paddle by touch or tap left/right onscreen buttons; tap to launch.

Add visible focus states for interactive buttons and ARIA labels for screen readers on menu buttons.

Testing & Deployment notes

Include small comment at top of index.html with instructions:

How to run (open index.html in a browser).

Known browser compatibility notes.

How to change assets and tweak difficulty.

The project must run offline (no external CDN or network resources).

Deliverables (explicit)

index.html — includes canvas and menus, links style.css and script.js. Contains meta tags for viewport for mobile.

style.css — modern responsive styling and button styles; minimal CSS-reset included.

script.js — complete game logic, well-commented.

assets/ placeholders — names for hit.mp3, brick_break.mp3, lose.mp3, bounce.mp3 (or short base64 placeholders).

A short README comment inside script.js explaining:

How to run locally

How to replace assets

How to tweak constants (ball speed, rows, power-up chance)

Optional: small inline base64 32x32 PNG for paddle/brick if generator can produce; otherwise use canvas-drawn shapes.

Extra credit (nice-to-have if feasible)

Implement a simple level editor UI (drag to remove/add bricks) that exports JSON layout.

Add background parallax layers or animated background.

Add a scoreboard table stored in localStorage with top 5 scores and names (prompt user for name on game over).

Final formatting & explanation

After the code, provide a clear, concise explanation (200–400 words) of how the main files work, how collision detection is implemented, and how to add new levels/power-ups.

Provide a short section of example tunable constants and recommended ranges (e.g., BALL_SPEED = 4 -> 10, PADDLE_WIDTH = 80 -> 160).

End of prompt.