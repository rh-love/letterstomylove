// csvImporter.js
export async function importCSV(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch CSV: ${response.status}`);
  }

  const text = await response.text();
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        cell += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        cell += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        row.push(cell.trim());
        cell = "";
      } else if (char === "\r" && nextChar === "\n") {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = "";
        i++;
      } else if (char === "\n" || char === "\r") {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = "";
      } else {
        cell += char;
      }
    }
  }

  // Push the final cell/row if the file doesn't end with a newline
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    rows.push(row);
  }

  const headers = rows[0];
  return rows
    .slice(1)
    .filter((r) => r.some((val) => val !== "")) // Skip completely blank lines
    .map((r) =>
      headers.reduce((obj, header, index) => {
        obj[header] = r[index] ?? "";
        return obj;
      }, {}),
    );
}

export async function renderQuotes(csvPath, highlightLove = false) {
  const csvInfo = await importCSV(csvPath);

  const contentBox = document.getElementById("contentBoxDiv");
  const navBar = document.getElementById("navbar");

  navBar.insertAdjacentHTML(
    "beforeend",
    `<ul class="nav-links"><a id="fontButton">Change Font</a></ul>`,
  );

  let html = "";
  for (let i = 0; i < csvInfo.length; i++) {
    const active = csvInfo[i];
    const author = active.author;
    const date = active.date;

    // Only apply the "love" span replacement if highlightLove is true
    const quote = highlightLove
      ? active.quote.replaceAll(
          /\b(love)\b/gi,
          `<span class="love beau">$1</span>`,
        )
      : active.quote;

    const dateText = date === "" ? "" : `, ${date}`;

    html += `<div>
      <span class="content">${quote}</span>
      <span class="author">–${author}<span class="italic">${dateText}</span></span>
    </div>`;
  }

  contentBox.innerHTML = html;

  let status = 1;
  const content = document.querySelectorAll(".content");
  const loveSpan = document.querySelectorAll(".content .love");
  const fontButton = document.querySelector("#fontButton");

  fontButton.addEventListener("click", function () {
    if (status === 1) {
      status = 2;
      fontButton.classList.add("coralLink");
      content.forEach((el) => el.classList.add("font2"));
      loveSpan.forEach((el) => el.classList.remove("beau"));
    } else if (status === 2) {
      status = 3;
      fontButton.classList.remove("coralLink");
      fontButton.classList.add("lGreenLink");
      content.forEach((el) => {
        el.classList.remove("font2");
        el.classList.add("font3");
      });
      loveSpan.forEach((el) => el.classList.add("font3"));
    } else {
      status = 1;
      fontButton.classList.remove("lGreenLink");
      content.forEach((el) => el.classList.remove("font3"));
      loveSpan.forEach((el) => {
        el.classList.remove("font3");
        el.classList.add("beau");
      });
    }
  });
}
