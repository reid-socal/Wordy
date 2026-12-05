# Wordy

A Wordle-style word guessing game that runs in the browser. Guess the hidden five-letter word in six tries. After each guess, every tile turns green (right letter, right spot), yellow (right letter, wrong spot) or gray (letter not in the word). Each new word comes with a **clue**: its dictionary definition, loaded from an external API.

## Features

- Six attempts to guess a random five-letter word
- Guesses are checked against a list of valid English words
- Dictionary definition shown as a clue for each new word (external API)
- On-screen keyboard that tracks which letters you have used
- Win celebration with confetti, an animated winning row, an image and a song
- Win counter and a New Game button

## Tech Stack

- HTML, CSS and vanilla JavaScript (front end)
- Node.js and Express (a small static file server)
- [Free Dictionary API](https://dictionaryapi.dev/) (external API)

## Setup Instructions

### Requirements

- [Node.js](https://nodejs.org/) (version 16 or newer)
- An internet connection (needed for the dictionary clues)

### Steps

1. Clone or download this repository and open a terminal in the project folder.

   ```bash
   git clone <your-repo-url>
   cd Wordy
   ```

2. Install the Express dependency.

   ```bash
   npm install express
   ```

3. Start the server.

   ```bash
   node server.js
   ```

4. Open your browser and go to **http://localhost:3000**.

### How to Play

1. Read the clue under the board.
2. Type a five-letter word and press **Enter** or click **Guess**.
3. Use the tile colors and the on-screen keyboard to narrow down the word.
4. Win by guessing the word in six tries or fewer. Click **New Game** to play again.

## API Used

**Free Dictionary API** - https://dictionaryapi.dev/

No API key or sign-up is required.

### Endpoint

```
GET https://api.dictionaryapi.dev/api/v2/entries/en/<word>
```

Example: `https://api.dictionaryapi.dev/api/v2/entries/en/crane`

### How it is used

When a new game starts, `loadDefinition(word)` in `app.js` sends a request to the endpoint above with the chosen answer word. From the JSON response, the game reads:

- `meanings[0].partOfSpeech` (for example "noun")
- `meanings[0].definitions[0].definition` (the definition text)

These are shown to the player as a clue, such as `Clue (noun): ...`. If the definition contains the answer word, it is replaced with `_____` so the clue does not give the answer away.

### Error handling

- If the API returns an error (for example 404 for a word with no entry), the game shows "No clue available for this word." and keeps working.
- If the player starts a new game before a response arrives, the old response is ignored so it cannot overwrite the new clue.

## Project Structure

```
Wordy/
├── index.html            # Page layout
├── style.css             # Styling and animations
├── app.js                # Game logic and API call
├── server.js             # Express static file server
├── possible-answers.js   # List of possible answer words
├── words.js              # List of allowed guesses
├── make_words.js         # Script that converts a word list text file to JS
├── song.m4a              # Win song
└── IMG_5185.jpeg         # Win image
```

## Credits

- Word lists based on the original Wordle answer and allowed-guess lists
- Definitions provided by the [Free Dictionary API](https://dictionaryapi.dev/)