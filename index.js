require("dotenv").config();

const fs = require("fs");
const https = require("https");
const crypto = require("crypto");

// =========================
// CONFIG
// =========================

const TOKEN = process.env.BALE_TOKEN;

if (!TOKEN) {
  throw new Error(
    "BALE_TOKEN not found in .env"
  );
}

const API_BASE =
  `https://tapi.bale.ai/bot${TOKEN}`;

const agent = new https.Agent({
  family: 4
});

// =========================
// LOAD DATABASE
// =========================

const movies = JSON.parse(
  fs.readFileSync("./movies.json", "utf8")
);

const linksDB = JSON.parse(
  fs.readFileSync("./links.json", "utf8")
);

console.log(
  `✅ Movies Loaded: ${movies.length}`
);

console.log(
  `✅ Links Loaded: ${Object.keys(linksDB).length}`
);

// =========================
// AES CONFIG
// =========================

const SECRET_KEY = crypto
  .createHash("sha256")
  .update(process.env.SECRET_KEY)
  .digest();

function decrypt(text) {

  try {

    const [
      ivHex,
      tagHex,
      encryptedHex
    ] = text.split(":");

    const decipher =
      crypto.createDecipheriv(
        "aes-256-gcm",
        SECRET_KEY,
        Buffer.from(ivHex, "hex")
      );

    decipher.setAuthTag(
      Buffer.from(tagHex, "hex")
    );

    let decrypted =
      decipher.update(
        encryptedHex,
        "hex",
        "utf8"
      );

    decrypted +=
      decipher.final("utf8");

    return decrypted;

  } catch {

    return null;

  }

}

// =========================
// UTILITIES
// =========================

function normalize(text = "") {

  return text
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

}

function searchMovies(query) {

  const q = normalize(query);

  return movies.filter(movie => {

    return (
      normalize(movie.title)
        .includes(q)

      ||

      normalize(movie.year)
        .includes(q)

      ||

      normalize(movie.imdb_id)
        .includes(q)
    );

  });

}

function buildMovieCaption(movie) {

  let msg = "";

  msg += `🎬 ${movie.title}`;

  if (movie.year) {
    msg += ` (${movie.year})`;
  }

  msg += `\n`;

  if (movie.imdb_rates) {
    msg += `⭐ IMDb: ${movie.imdb_rates}\n`;
  }

  if (movie.type) {
    msg += `🎞 نوع: ${movie.type}\n`;
  }

  if (movie.imdb_id) {
    msg += `🆔 ${movie.imdb_id}\n`;
  }

  msg += `\n`;
  msg += `کیفیت موردنظر را انتخاب کن 👇`;

  return msg;

}

// =========================
// BUTTONS
// =========================

function buildMovieKeyboard(movie) {

  const keyboard = [];

  const softsub =
    movie.sections?.softsub || [];

  const dubbed =
    movie.sections?.dubbed || [];

  // =====================
  // SOFTSUB
  // =====================

  if (softsub.length > 0) {

    keyboard.push([
      {
        text:
          "🎬 نسخه SoftSub",
        callback_data:
          "ignore"
      }
    ]);

    softsub.forEach(item => {

      keyboard.push([
        {
          text:
            `📥 ${item.quality}`,
          callback_data:
            `dl_${item.ref}`
        }
      ]);

    });

  }

  // =====================
  // DUBBED
  // =====================

  if (dubbed.length > 0) {

    keyboard.push([
      {
        text:
          "🎙 نسخه دوبله",
        callback_data:
          "ignore"
      }
    ]);

    dubbed.forEach(item => {

      keyboard.push([
        {
          text:
            `📥 ${item.quality}`,
          callback_data:
            `dl_${item.ref}`
        }
      ]);

    });

  }

  return {
    inline_keyboard: keyboard
  };

}

// =========================
// BALE API
// =========================

async function api(
  method,
  body = {}
) {

  const response = await fetch(
    `${API_BASE}/${method}`,
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json"
      },

      body: JSON.stringify(body),

      agent
    }
  );

  return response.json();

}

async function sendMessage(
  chatId,
  text,
  reply_markup = null
) {

  if (!text) return;

  return api("sendMessage", {
    chat_id: chatId,
    text,
    reply_markup
  });

}

async function answerCallback(
  callbackId,
  text = ""
) {

  return api(
    "answerCallbackQuery",
    {
      callback_query_id:
        callbackId,
      text
    }
  );

}

// =========================
// HANDLE MESSAGE
// =========================

async function handleMessage(
  message
) {

  try {

    const chatId =
      message.chat.id;

    const text =
      (message.text || "").trim();

    if (!text) return;

    console.log(
      `📩 ${text}`
    );

    // =====================
    // START
    // =====================

    if (
      text === "/start"
      ||
      text === "شروع"
    ) {

      return sendMessage(

        chatId,

`🎬 سلام، خوش اومدی

اینجا میتونی فیلم و سریال موردنظرت رو خیلی سریع پیدا کنی ✨

🔎 جستجو بر اساس:
• اسم فیلم
• سال انتشار
• IMDb ID

📌 مثال:
Interstellar
2014
tt0816692`

      );

    }

    // =====================
    // HELP
    // =====================

    if (
      text === "/help"
    ) {

      return sendMessage(

        chatId,

`📚 راهنمای استفاده

1️⃣ اسم فیلم یا سریال را ارسال کن

2️⃣ کیفیت موردنظر را انتخاب کن

3️⃣ لینک دانلود مستقیم دریافت کن

✅ پشتیبانی از:
• SoftSub
• Dubbed
• جستجوی IMDb ID`

      );

    }

    // =====================
    // SEARCH
    // =====================

    const results =
      searchMovies(text)
      .slice(0, 5);

    if (results.length === 0) {

      return sendMessage(

        chatId,

`❌ نتیجه‌ای پیدا نشد

🔎 عبارت دیگری امتحان کن.`

      );

    }

    // =====================
    // SEND RESULTS
    // =====================

    await sendMessage(

      chatId,

      `🎯 ${results.length} نتیجه پیدا شد`

    );

    for (
      const movie
      of results
    ) {

      await sendMessage(

        chatId,

        buildMovieCaption(movie),

        buildMovieKeyboard(movie)

      );

    }

  } catch (err) {

    console.error(
      "MESSAGE ERROR:",
      err
    );

  }

}

// =========================
// HANDLE CALLBACK
// =========================

async function handleCallback(
  query
) {

  try {

    const data =
      query.data;

    const chatId =
      query.message.chat.id;

    // =====================
    // IGNORE
    // =====================

    if (data === "ignore") {

      return answerCallback(
        query.id
      );

    }

    // =====================
    // DOWNLOAD
    // =====================

    if (
      data.startsWith("dl_")
    ) {

      const ref =
        data.replace(
          "dl_",
          ""
        );

      const encrypted =
        linksDB[ref];

      if (!encrypted) {

        return answerCallback(
          query.id,
          "❌ لینک پیدا نشد"
        );

      }

      const link =
        decrypt(encrypted);

      if (!link) {

        return answerCallback(
          query.id,
          "❌ خطا در بازیابی لینک"
        );

      }

      await answerCallback(
        query.id,
        "✅ لینک آماده شد"
      );

      return sendMessage(

        chatId,

        `✅ لینک دانلود آماده است

        برای شروع دانلود روی دکمه زیر بزن 👇`,

        {
            inline_keyboard: [
            [
                {
                text: "⬇ دانلود فایل",
                url: link
                }
            ]
            ]
        }

        );

    }

  } catch (err) {

    console.error(
      "CALLBACK ERROR:",
      err
    );

  }

}

// =========================
// HANDLE UPDATE
// =========================

async function handleUpdate(
  update
) {

  if (update.message) {

    await handleMessage(
      update.message
    );

  }

  if (update.callback_query) {

    await handleCallback(
      update.callback_query
    );

  }

}

// =========================
// LONG POLLING
// =========================

let offset = 0;

async function poll() {

  try {

    const data =
      await api(
        "getUpdates",
        {
          offset,
          timeout: 30
        }
      );

    if (
      data.ok &&
      data.result.length > 0
    ) {

      for (
        const update
        of data.result
      ) {

        offset =
          update.update_id + 1;

        await handleUpdate(
          update
        );

      }

    }

  } catch (err) {

    console.error(
      "POLL ERROR:",
      err.message
    );

  }

  setTimeout(
    poll,
    1000
  );

}

// =========================
// START BOT
// =========================

console.log(
  "🚀 Bale Movie Bot Started"
);

poll();
