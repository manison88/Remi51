# Remi 51 - Balkan Rummy Card Game

An offline single-player web-based implementation of the classic Balkan Rummy game (Remi 51) built with React and TypeScript.

## 🎮 Play the Game

1. Clone the repository
2. Install dependencies: `npm install`
3. Run the development server: `npm run dev`
4. Open your browser and navigate to `http://localhost:5173`

## 🎯 Game Rules

**Remi 51** is a classic card game where the goal is to form valid melds and be the first to discard all your cards.

### Setup
- Uses 2 standard decks + 4 jokers (108 cards total)
- Player receives 15 cards, AI receives 14 cards
- Player with 15 cards goes first

### Gameplay
1. **Draw Phase**: Draw one card from either the deck or discard pile
2. **Meld Phase** (optional): Create melds or add to existing ones
3. **Discard Phase**: Discard one card to end your turn

### Opening Requirements
- Must have at least **51 points** in valid melds to open
- **Cannot open in the first round**
- Maximum **1 joker per meld** when opening
- After opening, you can add cards to any player's melds

### Valid Melds
- **Sets**: 3 or more cards of the same rank with different suits (e.g., 7♥ 7♦ 7♣)
- **Runs**: 3 or more consecutive cards of the same suit (e.g., 5♠ 6♠ 7♠)
- Jokers can substitute for any card

### Special Rules
- **Joker Burial**: Cannot discard a joker unless it's your last card
- **Win Condition**: Must discard your final card to win (cannot win by adding to melds)
- Jokers can be replaced with the actual card they represent

### Card Values
- Ace: 11 points
- Face cards (J, Q, K): 10 points each
- Number cards: Face value (2-10)

## 🤖 AI Difficulty Levels

- **Easy**: Random decisions with basic strategy
- **Normal**: Evaluates potential melds and makes tactical choices
- **Hard**: Advanced strategy with optimal meld formation and card tracking

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm test` - Run test suite
- `npm run lint` - Lint the codebase

### Tech Stack

- **React 19.2** - UI framework
- **TypeScript 5.9** - Type safety
- **Vite 7.2** - Build tool and dev server
- **Vitest 4.0** - Testing framework
- **CSS3** - Styling

### Project Structure

```
src/
├── ai/              # AI player logic
├── components/      # React components
├── hooks/           # Custom React hooks
├── tests/           # Unit tests
├── types/           # TypeScript type definitions
└── utils/           # Game logic and utilities
    ├── deck.ts           # Card deck management
    ├── gameEngine.ts     # Core game logic
    ├── meldValidator.ts  # Meld validation rules
    └── storage.ts        # localStorage integration
```

## ✅ Features

- ✨ Full Remi 51 rule implementation
- 🎨 Clean, intuitive card-based UI
- 🤖 Three AI difficulty levels
- 💾 Automatic game state persistence
- 🧪 Comprehensive test coverage (28 tests)
- 📱 Responsive design
- ⚡ Fast performance with Vite

## 🧪 Testing

Run the test suite:

```bash
npm test
```

Tests cover:
- Deck creation and shuffling
- Meld validation (sets and runs)
- Game engine mechanics
- Opening requirements
- Win conditions
- Special rules (joker burial, etc.)

## 📝 License

MIT

## 👤 Author

Built by GitHub Copilot for manison88
