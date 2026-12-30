# Type Master

A simple Monkeytype-inspired typing test built with **HTML**, **CSS**, and **Vanilla JavaScript**.

## Features
- Dynamic random sentences rendered letter-by-letter using `document.createElement`
- Real-time character highlighting (`.correct`, `.incorrect`, and blinking `.current` caret)
- Clean `Backspace`, empty input, and end-of-text handling (no out-of-bounds errors)
- Timer modes: **15s**, **30s**, and **60s** (starts on the first character typed)
- Live and final **WPM**, **Accuracy %**, correct/incorrect character counts
- Personal best WPM per timer mode saved in `localStorage`
- **Reset** button and `Esc` keyboard shortcut to quickly restart
- Focus / blur visual feedback on the typing area

## How to Run
Open `index.html` in any web browser and start typing.
