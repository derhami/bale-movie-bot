require("dotenv").config();

const fs = require("fs");
const crypto = require("crypto");
const cheerio = require("cheerio");

// ======================================
// CONFIG
// ======================================

if (!process.env.SECRET_KEY) {
  throw new Error("SECRET_KEY missing in .env");
}

const SECRET_KEY = crypto
  .createHash("sha256")
  .update(process.env.SECRET_KEY)
  .digest();

// ======================================
// ENCRYPTION
// ======================================

function encrypt(text) {

  const iv = crypto.randomBytes(16);

  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    SECRET_KEY,
    iv
  );

  let encrypted = cipher.update(
    text,
    "utf8",
    "hex"
  );

  encrypted += cipher.final("hex");

  const tag = cipher.getAuthTag();

  return [
    iv.toString("hex"),
    tag.toString("hex"),
    encrypted
  ].join(":");

}

// ======================================
// LOAD HTML
// ======================================

console.log("📥 Reading archive.html ...");

const html = fs.readFileSync(
  "./archive.html",
  "utf8"
);

const $ = cheerio.load(html);

// ======================================
// DATABASES
// ======================================

const movies = [];
const linksDB = {};

// ======================================
// FIND MOVIES
// ======================================

const headers = $("h3");

console.log(
  `🎬 Found h3 count: ${headers.length}`
);

// ======================================
// PARSE MOVIES
// ======================================

headers.each((i, el) => {

  try {

    const rawTitle =
      $(el).text().trim();

    if (!rawTitle) return;

    console.log(
      `\n━━━━━━━━━━━━━━━━━━━━`
    );

    console.log(
      `🎞 Raw Title: ${rawTitle}`
    );

    // ==============================
    // CLEAN TITLE
    // ==============================

    let title = rawTitle;
    let year = "";

    const yearMatch =
      rawTitle.match(
        /(.+?)\s(19\d{2}|20\d{2})$/
      );

    if (yearMatch) {

      title =
        yearMatch[1]
          .replace(/^\d+\.\s*/, "")
          .trim();

      year = yearMatch[2];

    } else {

      title =
        rawTitle
          .replace(/^\d+\.\s*/, "")
          .trim();

    }

    // ==============================
    // FIND MOVIE BLOCK
    // ==============================

    let block = $(el);

    // همه المان‌ها تا h3 بعدی
    const content = [];

    let next = block.next();

    while (
      next.length &&
      next[0].tagName !== "h3"
    ) {

      content.push(next);

      next = next.next();

    }

    // ==============================
    // METADATA
    // ==============================

    let imdb_id = "";
    let imdb_rates = "";
    let type = "movie";

    let currentSection = null;

    const sections = {
      softsub: [],
      dubbed: []
    };

    content.forEach(node => {

      // --------------------------
      // PARAGRAPHS
      // --------------------------

      if (node[0].tagName === "p") {

        const text =
          node.text().trim();

        // IMDb Code
        if (
          text.includes("IMDb Code:")
        ) {

          imdb_id =
            text
              .replace(
                "IMDb Code:",
                ""
              )
              .trim();

        }

        // IMDb Rates
        if (
          text.includes("IMDb Rates:")
        ) {

          imdb_rates =
            text
              .replace(
                "IMDb Rates:",
                ""
              )
              .trim();

        }

        // Type
        if (
          text.includes("Title Type")
        ) {

          type =
            text
              .replace(
                "Title Type",
                ""
              )
              .replace(":", "")
              .trim()
            || "movie";

        }

        // Sections
        if (
          text.includes("SoftSub")
        ) {

          currentSection =
            "softsub";

        }

        if (
          text.includes("Dubbed")
        ) {

          currentSection =
            "dubbed";

        }

      }

      // --------------------------
      // LINKS
      // --------------------------

      node.find("a").each((_, a) => {

        const href =
          $(a).attr("href");

        const quality =
          $(a).text().trim();

        if (!href) return;
        if (!quality) return;
        if (!currentSection) return;

        const ref =
          crypto.randomUUID();

        linksDB[ref] =
          encrypt(href);

        sections[currentSection].push({
          quality,
          ref
        });

      });

    });

    // ==============================
    // MOVIE OBJECT
    // ==============================

    const movie = {
      title,
      year,
      imdb_id,
      imdb_rates,
      type,
      sections
    };

    movies.push(movie);

    // ==============================
    // DEBUG
    // ==============================

    if (i < 3) {

      console.log("✅ Parsed:");

      console.log({
        title,
        year,
        imdb_id,
        imdb_rates,
        type,

        softsub:
          sections.softsub.length,

        dubbed:
          sections.dubbed.length
      });

    }

  } catch (err) {

    console.log(
      "❌ Parse Error:",
      err.message
    );

  }

});

// ======================================
// SAVE JSON
// ======================================

fs.writeFileSync(
  "./movies.json",
  JSON.stringify(movies, null, 2)
);

fs.writeFileSync(
  "./links.json",
  JSON.stringify(linksDB, null, 2)
);

// ======================================
// FINAL LOGS
// ======================================

console.log("\n");
console.log("================================");
console.log(
  `✅ Movies Saved: ${movies.length}`
);

console.log(
  `✅ Links Saved: ${Object.keys(linksDB).length}`
);

console.log(
  "✅ movies.json generated"
);

console.log(
  "✅ links.json generated"
);
console.log("================================");
