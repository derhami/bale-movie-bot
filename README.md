# 🎬 Bale Movie Download Bot

A professional **movie download bot for Bale Messenger** built with **Node.js**.

This bot allows users to search for movies and receive download links via **inline keyboard buttons**.  
Movie data is extracted from an HTML archive and stored locally for **fast search and secure access**.

---

# 🚀 Features

- 🔎 Movie search by name
- 🎬 IMDb info extraction
- ⬇️ Download buttons with inline keyboard
- 🌐 SoftSub and Dubbed download sections
- 🔐 AES‑256‑GCM encrypted download links
- ⚡ Fast local search using JSON database
- 🤖 Long Polling connection to Bale API
- 🧠 Lightweight architecture (no heavy frameworks)
- 🕷 HTML crawler for automatic movie extraction

---

# 🧱 Project Structure

```

bale-movie-bot
│
├── crawler.js # Extract movies from archive.html
├── index.js # Main bot logic
│
├── movies.json # Generated movie database
├── links.json # Encrypted download links
│
├── archive.html # Source HTML page
│
├── package.json
├── .env
├── .gitignore
└── README.md

```

---

# 📋 Requirements

Make sure the following tools are installed:

- **Node.js v18+**
- **npm**
- A **Bale Bot Token**
- `archive.html` file containing movie data

Check Node version:

```

node -v

```

---

# 📦 Installation

Clone the repository:

```

git clone https://github.com/YOUR\_USERNAME/bale-movie-bot.git

```

Enter project directory:

```

cd bale-movie-bot

```

Install dependencies:

```

npm install

```

---

# ⚙️ Environment Variables

Create a `.env` file in the project root.

Example:

```

BALE_TOKEN=your_bale_bot_token
SECRET_KEY=your_secret_encryption_key

```

### BALE_TOKEN

Token received from **Bale BotFather**

### SECRET_KEY

Used to encrypt and decrypt download links.

Generate a strong key:

```

node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

```

---

# 🕷 Preparing Movie Database

Before running the bot, generate the movie database.

Ensure this file exists:

```

archive.html

```

Run the crawler:

```

npm run crawl

```

This will generate:

```

movies.json
links.json

```

These files contain the processed movie data.

---

# ▶️ Running the Bot

Start the bot:

```

npm start

```

If everything works correctly you should see something like:

```

Bot started...
Polling updates...

```

---

# 🤖 Bot Usage

### Start the bot

```

/start

```

### Get help

```

/help

```

### Search for a movie

Simply send a movie name:

```

Interstellar

```

The bot will:

1. Search inside `movies.json`
2. Return matching movies
3. Show download qualities as buttons
4. Send download link when user clicks a button

---

# 🔐 Security

Download links are encrypted using:

```

AES‑256‑GCM

```

The bot stores only **encrypted references** inside `links.json`.

Real download links are decrypted only when the user presses a download button.

This prevents exposing raw links in the bot source code.

---

# 🧪 Development

Rebuild movie database after updating `archive.html`:

```

npm run crawl

```

Push updates to GitHub:

```

git add .
git commit -m "update"
git push

```

---

# 🗺 Roadmap

Future improvements planned:

- 🎞 Movie poster support
- 📊 IMDb rating display
- ⚡ Faster search engine
- 🗂 Pagination for large results
- 🌍 Multi-language support
- 🧠 Better crawler intelligence
- ☁️ Deployment guide (VPS / Docker)

---

# 🤝 Contributing

Contributions are welcome.

Steps:

```

1. Fork the repository
2. Create a new branch
3. Make your changes
4. Submit a Pull Request

```

---

# 📄 License

MIT License

---

# 👨‍💻 Author

Hamidreza
UI/UX Designer • Web Developer • SEO Specialist
