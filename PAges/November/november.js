// november.js
const FOLDER_PATH = "../../Text/Letters/November";
const MONTH_NUM = "11";
const YEAR = "2026";
const MAX_DAYS = 30;

async function initNovemberLetters() {
  const navLinksContainer = document.querySelector(".nav-links");
  const mainContainer = document.querySelector("main");

  // 1. Check all possible days (1 to 30) in parallel
  const fetchPromises = [];
  for (let day = 1; day <= MAX_DAYS; day++) {
    fetchPromises.push(
      fetch(`${FOLDER_PATH}/${day}.txt`)
        .then(async (res) => {
          if (!res.ok) return null; // Skip days that don't have a .txt file
          return { day, text: await res.text() };
        })
        .catch(() => null)
    );
  }

  // Wait for all checks to finish and filter out missing days
  const results = await Promise.all(fetchPromises);
  const existingLetters = results.filter((item) => item !== null);

  // 2. Build the navbar links and sections in chronological order
  existingLetters.forEach(({ day, text }) => {
    // Create <li><a href="#18">18</a></li>
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = `#${day}`;
    a.textContent = day;
    li.appendChild(a);
    navLinksContainer.appendChild(li);

    // Format day with leading zero if needed (e.g., 5 -> "05")
    const formattedDay = String(day).padStart(2, "0");

    // Create <section id="18">...</section>
    const section = document.createElement("section");
    section.id = `${day}`;

    const h3 = document.createElement("h3");
    h3.className = "dateClass";
    h3.textContent = `${MONTH_NUM}-${formattedDay}-${YEAR}`;

    const contentDiv = document.createElement("div");
    contentDiv.className = "contentdiv"; // Changed from duplicate id to class

    const p = document.createElement("p");
    p.id = `c-${day}`;
    p.className = "content";
    p.textContent = text;

    contentDiv.appendChild(p);
    section.appendChild(h3);
    section.appendChild(contentDiv);
    mainContainer.appendChild(section);
  });

  // 3. Initialize your IntersectionObserver AFTER sections exist in the DOM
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
    }
  );

  sections.forEach((section) => observer.observe(section));
}

initNovemberLetters();
