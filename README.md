# The bookcase

**A 3D bookcase where the characters live inside the books.**

![A wooden bookcase full of novels on a green flowered wall, under a brass lamp](assets/bookcase.jpg)

This is my design from 2022 for the sculpture I want to build after [Identity](https://github.com/tamzinlent/identity). Take down one of the bright books, open it, and there's a tiny screen set into the pages with the characters getting on with their lives, a bit like a Tamagotchi. This is the 2026 web version.

[Try it](https://tamzincv.com/play/bookcase.html)

## The five that open

*Pride and Prejudice*, *Mrs Dalloway*, *Frankenstein*, *Wuthering Heights* and *Alice in Wonderland*. Each has three buttons, and pressing them changes what happens inside.

## How it works

- `js/bookcase.js` builds the room, the shelves and the books in three.js
- The wood grain, cloth covers and wallpaper are drawn in code instead of loaded as pictures
- Each screen is 128 by 104 pixels in four tones, with its own tiny alphabet

## Run it

There's nothing to build. Clone the repo and serve the folder:

```bash
git clone https://github.com/tamzinlent/bookcase.git
cd bookcase
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Credits

Idea, design and writing by [Tamzin Lent](https://tamzincv.com). 3D by [three.js](https://threejs.org) (MIT licence).
