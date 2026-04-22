// 🔹 Extract website name from URL
function getWebsiteName(url) {
    try {
        const obj = new URL(url);
        return obj.hostname;
    } catch {
        return "Unknown Website";
    }
}

// 🔹 Main function
async function analyze() {
    const urlInput = document.getElementById("url");
    const loader = document.getElementById("loader");
    const resultDiv = document.getElementById("result");

    const url = urlInput.value.trim();

    // ✅ Validation
    if (!url) {
        resultDiv.innerHTML = "<p>Please enter a valid URL</p>";
        return;
    }

    // Show loader
    loader.classList.remove("hidden");
    resultDiv.innerHTML = "";

    try {
        const res = await fetch("/analyze", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ url })
        });

        const data = await res.json();

        loader.classList.add("hidden");

        // ✅ Get website name
        const siteName = getWebsiteName(url);

        // 🔹 Title Section
        const title = document.createElement("div");
        title.innerHTML = `
            <div style="font-size:13px; opacity:0.6;">Analyzed Website</div>
            <div style="font-size:18px; font-weight:600; margin-bottom:10px;">
                ${siteName}
            </div>
        `;
        resultDiv.appendChild(title);

        // ✅ No repeated words
        if (Object.keys(data).length === 0) {
            const emptyMsg = document.createElement("p");
            emptyMsg.textContent = "No repeated words found.";
            resultDiv.appendChild(emptyMsg);
            return;
        }

        // 🔹 Sort words (highest first)
        const entries = Object.entries(data)
            .sort((a, b) => b[1] - a[1]);

        // 🔹 Show words with animation
        entries.forEach(([word, count], index) => {
            const div = document.createElement("div");
            div.className = "word-item";

            // smooth stagger animation
            div.style.animationDelay = `${index * 0.03}s`;

            div.innerHTML = `
                <span>${word}</span>
                <span>${count}</span>
            `;

            resultDiv.appendChild(div);
        });

    } catch (error) {
        loader.classList.add("hidden");
        resultDiv.innerHTML = "<p>Error fetching website. Try another URL.</p>";
    }
}