/* REVIEWS SHOWN ON THE WEBSITE
   New answers arrive in your Google Form. To show one here, copy this block
   between the square brackets, fill it in, and put a comma after each block:

   {
     quote: "What the family or student wrote",
     name: "First name or initials",
     program: "Model UN coaching",
     stars: 5
   },
*/
const REVIEWS = [
];

const REVIEW_FORM = "https://forms.gle/vAVYpY6kkzGXiDXc9";

/* Fills any element with id="reviewList". Newest should be listed first. */
function showReviews(limit) {
  const box = document.getElementById("reviewList");
  if (!REVIEWS.length) return;
  document.querySelectorAll("[data-no-reviews]").forEach(e => e.remove());
  REVIEWS.slice(0, limit || REVIEWS.length).forEach(r => {
    const card = document.createElement("figure");
    card.className = "review";
    if (r.stars) {
      const s = document.createElement("div");
      s.className = "stars";
      s.setAttribute("role", "img");
      s.setAttribute("aria-label", r.stars + " out of 5 stars");
      s.textContent = "★".repeat(r.stars) + "☆".repeat(5 - r.stars);
      card.append(s);
    }
    const q = document.createElement("blockquote");
    q.textContent = "“" + r.quote + "”";
    const n = document.createElement("figcaption");
    n.textContent = [r.name, r.program].filter(Boolean).join(", ");
    card.append(q, n);
    box.append(card);
  });
}
