/* Reviews: the box where people write one, and the list under it.
   Reviews are saved by the script at REVIEW_API. To remove a review,
   delete its row in the "EnrichYouth reviews" Google Sheet. */
const REVIEW_API = "https://script.google.com/macros/s/AKfycbxZjnPinDJ1wibm0Co6sdF-swRQTHoM5IhD8q8hIirLvTdTUinsJsIBXO6BgxJaYP1p/exec";

const PROGRAMS = ["How Money Works", "Model UN coaching", "FBLA coaching", "Something else"];

function reviewCard(r) {
  const card = document.createElement("figure");
  card.className = "review";
  const stars = Math.min(5, Math.max(1, Number(r.stars) || 5));
  const s = document.createElement("div");
  s.className = "stars";
  s.setAttribute("role", "img");
  s.setAttribute("aria-label", stars + " out of 5 stars");
  s.textContent = "★".repeat(stars) + "☆".repeat(5 - stars);
  const q = document.createElement("blockquote");
  q.textContent = r.quote;
  const n = document.createElement("figcaption");
  n.textContent = [r.name, r.program].filter(Boolean).join(", ");
  card.append(s, q, n);
  return card;
}

function setUpReviews(limit) {
  const list = document.getElementById("reviewList");
  const note = document.getElementById("reviewNote");
  const form = document.getElementById("reviewForm");
  const status = document.getElementById("reviewStatus");
  const button = form.querySelector("button");

  form.program.innerHTML = PROGRAMS.map(p => `<option>${p}</option>`).join("");

  fetch(REVIEW_API)
    .then(r => r.json())
    .then(data => {
      const reviews = data.reviews.slice(0, limit || data.reviews.length);
      if (reviews.length) note.remove();
      else note.textContent = "No reviews yet. Yours could be the first one here.";
      list.append(...reviews.map(reviewCard));
    })
    .catch(() => { note.textContent = "Reviews couldn't load right now. Try refreshing the page."; });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const review = Object.fromEntries(new FormData(form));
    button.disabled = true;
    status.textContent = "Posting...";
    try {
      // Sent as plain text because the script can't answer a JSON preflight request
      const res = await fetch(REVIEW_API, { method: "POST", body: JSON.stringify(review) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      note.remove();
      list.prepend(reviewCard(data.review));
      form.reset();
      status.textContent = "Thanks! Your review is up.";
      list.firstChild.scrollIntoView({ block: "center" });
    } catch (err) {
      const known = err instanceof Error && !(err instanceof TypeError) && !(err instanceof SyntaxError) && err.message;
      status.textContent = known || "That didn't go through. Check your internet and try again.";
    }
    button.disabled = false;
  });
}
