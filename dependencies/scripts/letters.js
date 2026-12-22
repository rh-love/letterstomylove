const initialVh = window.innerHeight * 0.01;
document.documentElement.style.setProperty("--initial-vh", `${initialVh}px`);

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export async function loadMonthLetters({
  folderPath,
  monthNum,
  year,
  startDay = 1,
  endDay = null,
}) {
  const navLinksContainer = document.querySelector(".nav-links");
  const mainContainer = document.querySelector("main");
  const standardFoot = document.querySelector(".standardFoot");

  // Automatically calculate days in the month if endDay isn't provided
  const maxDays =
    endDay || new Date(Number(year), Number(monthNum), 0).getDate();
  const formattedMonth = String(monthNum).padStart(2, "0");

  const fetchPromises = [];
  for (let day = startDay; day <= maxDays; day++) {
    fetchPromises.push(
      fetch(`${folderPath}/${day}.txt`)
        .then(async (res) => {
          if (!res.ok) return null;
          return { day, text: await res.text() };
        })
        .catch(() => null),
    );
  }

  const results = await Promise.all(fetchPromises);
  const existingLetters = results.filter((item) => item !== null);

  const startDate = new Date(2026, 10, 18);
  const msDay = 1000 * 60 * 60 * 24;

  let nextYear = year;
  let lastYear = year;
  const monthIndex = monthNum - 1;
  let nextMonthIndex = monthIndex + 1;
  let lastMonthIndex = monthIndex - 1;

  if (monthNum >= 12) {
    nextYear++;
    nextMonthIndex = 0;
  } else if (monthNum <= 1) {
    lastYear--;
    lastMonthIndex = 11;
  }

  const nextMonth = months[nextMonthIndex];
  const lastMonth = months[lastMonthIndex];

  let mod10T = false;

  existingLetters.forEach(({ day, text }) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = `#${day}`;
    a.textContent = day;
    li.appendChild(a);
    navLinksContainer.appendChild(li);

    const formattedDay = String(day).padStart(2, "0");

    const section = document.createElement("section");
    section.id = `${day}`;

    const h3 = document.createElement("h3");
    h3.className = "dateClass";
    h3.textContent = `${formattedMonth}-${formattedDay}-${year}`;

    const currentLetterDate = new Date(
      Number(year),
      Number(monthNum) - 1,
      Number(day),
    );
    const daysElapsed = Math.round((currentLetterDate - startDate) / msDay);

    let h4;
    if (daysElapsed > 0 && daysElapsed % 10 === 0) {
      mod10T = true;
      h4 = document.createElement("h4");
      h4.className = "daysSince";
      h4.textContent = `${daysElapsed} days since Us`;
      section.appendChild(h4);
    } else {
      mod10T = false;
    }

    const contentDiv = document.createElement("div");
    contentDiv.className = "contentdiv";

    const p = document.createElement("p");
    p.id = `c-${day}`;
    p.className = "content";

    const safeText = text
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

    p.innerHTML = safeText.replaceAll(
      /\b(love)\b/gi,
      `<span class="love beau">$1</span>`,
    );

    contentDiv.appendChild(p);
    section.appendChild(h3);
    if (mod10T) {
      section.appendChild(h4);
    }
    section.appendChild(contentDiv);
    mainContainer.appendChild(section);
  });

  const nextMonthLower = nextMonth.toLowerCase();
  const lastMonthLower = lastMonth.toLowerCase();
  async function pageExists(url) {
    try {
      const response = await fetch(url, { method: "HEAD" });
      return response.ok; // Returns true if status is 200-299, false if 404
    } catch (error) {
      return false;
    }
  }

  async function renderFooter() {
    const prevUrl = `../${lastMonth}/${lastMonthLower}.html`;
    const nextUrl = `../${nextMonth}/${nextMonthLower}.html`;

    // Check both URLs at the same time for faster loading
    const [hasPrev, hasNext] = await Promise.all([
      pageExists(prevUrl),
      pageExists(nextUrl),
    ]);

    // Only generate the link HTML if the page actually exists
    const prevLink = hasPrev
      ? `<span><a id="footNavBtn" class="" href="${prevUrl}">To ${lastMonth} ${lastYear}</a></span>`
      : "";

    const nextLink = hasNext
      ? `<span><a id="footNavBtn" class="" href="${nextUrl}">To ${nextMonth} ${nextYear}</a></span>`
      : "";

    // Only wrap in a <div> if at least one link exists
    const navDiv =
      prevLink || nextLink
        ? `<div class="footNavDiv" id="footNavDiv">${prevLink}${nextLink}</div>`
        : "";

    standardFoot.insertAdjacentHTML(
      "beforeend",
      `<span><a id="copyR">&copy 2026 </a><a id="cName">Raymond Herrera</a></span>
      ${navDiv}
    <span>Dedicated to the<a class="love">love</a>of my life.</span>`,
    );
  }

  renderFooter();

  // 3. Activate scrollspy observer
  setupScrollObserver();
}

function setupScrollObserver() {
  const sections = document.querySelectorAll("main section");
  const navLinks = document.querySelectorAll(".nav-links a");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const currentId = entry.target.getAttribute("id");

          navLinks.forEach((link) => {
            link.classList.remove("active");
            if (link.getAttribute("href") === `#${currentId}`) {
              link.classList.add("active");
            }
          });
        }
      });
    },
    {
      rootMargin: "-20% 0px -65% 0px",
    },
  );

  sections.forEach((section) => observer.observe(section));
}
