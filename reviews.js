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

  const say = (text, kind) => { status.textContent = text; status.className = "status " + (kind || ""); };

  // Shows what is really saved, so a review on screen is always a saved one
  async function load() {
    const res = await fetch(REVIEW_API, { cache: "no-store" });
    const { reviews } = await res.json();
    list.replaceChildren(...reviews.slice(0, limit || reviews.length).map(reviewCard));
    note.hidden = reviews.length > 0;
    note.textContent = "No reviews yet. Yours could be the first one here.";
    return reviews;
  }
  load().catch(() => { note.textContent = "Reviews couldn't load right now. Try refreshing the page."; });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    const review = Object.fromEntries(new FormData(form));
    button.disabled = true;
    say("Posting your review...");
    try {
      // Sent as plain text because the script can't answer a JSON preflight request
      const res = await fetch(REVIEW_API, { method: "POST", body: JSON.stringify(review) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      const saved = await load();
      const mine = saved.findIndex(r => r.quote === data.review.quote && r.name === data.review.name);
      if (mine < 0) throw new Error("Your review didn't save. Please try again, or email us and we'll add it.");
      form.reset();
      say("Your review is up! It's under \"What families are saying.\"", "good");
      const card = list.children[mine];
      if (card) {
        card.classList.add("new");
        card.scrollIntoView({ block: "center" });
      }
    } catch (err) {
      const known = err instanceof Error && !(err instanceof TypeError) && !(err instanceof SyntaxError) && err.message;
      say(known || "That didn't go through. Check your internet and try again.", "bad");
    }
    button.disabled = false;
  });
}
