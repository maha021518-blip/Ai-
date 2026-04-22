const express = require("express");
const app = express();

app.use(express.json());
app.use(express.static("public"));

// 🔹 Convert HTML to plain text (simple method)
function extractText(html) {
    return html
        .replace(/<script.*?>.*?<\/script>/gi, "")
        .replace(/<style.*?>.*?<\/style>/gi, "")
        .replace(/<[^>]+>/g, " "); // remove tags
}

// 🔹 Preprocess
function preprocess(text) {
    return text
        .toLowerCase()
        .replace(/[^a-z\s]/g, "")
        .split(/\s+/)
        .filter(w => w.length > 0);
}

// 🔹 Depth Limited Search
function dls(words, limit) {
    let count = {};
    for (let i = 0; i < limit; i++) {
        count[words[i]] = (count[words[i]] || 0) + 1;
    }
    return count;
}

// 🔹 IDS
function ids(words) {
    let final = {};

    for (let depth = 1; depth <= words.length; depth++) {
        final = dls(words, depth);
    }

    let repeated = {};
    for (let w in final) {
        if (final[w] > 1) repeated[w] = final[w];
    }

    return repeated;
}

// 🔹 API
app.post("/analyze", async (req, res) => {
    const { url } = req.body;

    try {
        const response = await fetch(url); // native fetch
        const html = await response.text();

        const text = extractText(html);
        const words = preprocess(text);

        const result = ids(words);

        res.json(result);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch website" });
    }
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));