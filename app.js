/* Summer Review Kickstart — shared app logic
   Storage scheme (localStorage, same browser/device only):
     srk_v1_kidname_g{grade}            -> string, kid's name for that grade
     srk_v1_g{grade}_d{day}_{subject}   -> JSON { date, score, total }

   Optional cloud sync (Firebase Firestore, see firebase-config.js):
   if window.firebaseConfig is filled in with real project credentials, every saved
   result is also written to a shared "results" collection, keyed by
   g{grade}_d{day}_{subject}, so the parent dashboard can see scores from ANY
   device, not just the one it's opened on.
*/

const SUBJECTS = ["Language", "Math", "Science", "SocialStudies"];
const SUBJECT_LABEL = {
  Language: "Language",
  Math: "Mathematics",
  Science: "Science",
  SocialStudies: "Social Studies",
};

function qs(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function kidNameKey(grade) { return `srk_v1_kidname_g${grade}`; }
function resultKey(grade, day, subject) { return `srk_v1_g${grade}_d${day}_${subject}`; }

function getKidName(grade) {
  return localStorage.getItem(kidNameKey(grade)) || "";
}
function setKidName(grade, name) {
  localStorage.setItem(kidNameKey(grade), name);
}

/* ---------- Optional Firebase cloud sync ---------- */

let _fbDb = null;
let _fbChecked = false;

function getCloudDb() {
  if (_fbChecked) return _fbDb;
  _fbChecked = true;
  try {
    const cfg = window.firebaseConfig;
    const configured = cfg && cfg.apiKey && cfg.apiKey.indexOf("PASTE_") !== 0;
    if (configured && typeof firebase !== "undefined") {
      if (!firebase.apps.length) firebase.initializeApp(cfg);
      _fbDb = firebase.firestore();
    }
  } catch (e) {
    console.warn("Firebase did not initialize — running in local-only mode.", e);
    _fbDb = null;
  }
  return _fbDb;
}

function isCloudSyncEnabled() {
  return !!getCloudDb();
}

function saveResult(grade, day, subject, score, total, dayLabel) {
  const record = { date: new Date().toISOString().slice(0, 10), score, total };
  localStorage.setItem(resultKey(grade, day, subject), JSON.stringify(record));

  const db = getCloudDb();
  if (db) {
    const kid = getKidName(grade) || "(name not set)";
    db.collection("results").doc(`g${grade}_d${day}_${subject}`).set({
      grade: String(grade),
      day,
      dayLabel: dayLabel || `Day ${day}`,
      subject,
      kid,
      score,
      total,
      date: record.date,
      updatedAt: Date.now(),
    }).catch((e) => {
      console.warn("Cloud sync failed — result is still saved locally.", e);
    });
  }
}
function getResult(grade, day, subject) {
  const raw = localStorage.getItem(resultKey(grade, day, subject));
  return raw ? JSON.parse(raw) : null;
}

function dayFullyDone(grade, day, daysData) {
  const dayObj = daysData.find((d) => d.day === day);
  if (!dayObj) return false;
  return dayObj.subjects.every((s) => getResult(grade, day, s.subject));
}

/* ---------- Grade page rendering ---------- */

function initGradePage(grade, curriculum) {
  const day = parseInt(qs("day") || "1", 10);

  renderKidBanner(grade);
  renderDayPills(grade, curriculum, day);
  renderDay(grade, curriculum, day);
}

function renderKidBanner(grade) {
  const el = document.getElementById("kid-banner");
  const existing = getKidName(grade);
  if (existing) {
    el.innerHTML = `Student: <strong>${escapeHtml(existing)}</strong> &nbsp;
      <button class="secondary" id="change-name">Change name</button>`;
    document.getElementById("change-name").onclick = () => {
      const n = prompt("Student's name:", existing);
      if (n) { setKidName(grade, n); renderKidBanner(grade); }
    };
  } else {
    el.innerHTML = `<button id="set-name">Enter student name</button>`;
    document.getElementById("set-name").onclick = () => {
      const n = prompt("Student's name (used on the parent daily report):");
      if (n) { setKidName(grade, n); renderKidBanner(grade); }
    };
  }
}

function renderDayPills(grade, curriculum, activeDay) {
  const wrap = document.getElementById("day-row");
  wrap.innerHTML = "";
  curriculum.forEach((d) => {
    const a = document.createElement("a");
    a.href = `?grade=${grade}&day=${d.day}`;
    a.className = "day-pill" + (d.day === activeDay ? " active" : "");
    if (dayFullyDone(grade, d.day, curriculum)) a.className += " done";
    a.textContent = d.label || `Day ${d.day}`;
    wrap.appendChild(a);
  });
}

function renderDay(grade, curriculum, day) {
  const dayObj = curriculum.find((d) => d.day === day) || curriculum[0];
  const container = document.getElementById("day-content");
  container.innerHTML = "";

  const heading = document.createElement("h2");
  heading.textContent = dayObj.label || `Day ${dayObj.day}`;
  container.appendChild(heading);

  if (dayObj.reviewNote) {
    const note = document.createElement("div");
    note.className = "note";
    note.textContent = dayObj.reviewNote;
    container.appendChild(note);
  }

  dayObj.subjects.forEach((subj) => {
    container.appendChild(buildSubjectCard(grade, dayObj.day, subj, dayObj.label));
  });
}

function buildSubjectCard(grade, day, subj, dayLabel) {
  const card = document.createElement("div");
  card.className = "subject-card " + subj.subject;

  const tag = document.createElement("div");
  tag.className = "subject-tag";
  tag.textContent = SUBJECT_LABEL[subj.subject];
  card.appendChild(tag);

  const title = document.createElement("h3");
  title.textContent = subj.title;
  card.appendChild(title);

  const summary = document.createElement("p");
  summary.textContent = subj.summary;
  card.appendChild(summary);

  const link = document.createElement("a");
  link.href = subj.resourceUrl;
  link.target = "_blank";
  link.rel = "noopener";
  link.className = "resource-link";
  link.textContent = "▶ " + subj.resourceLabel;
  card.appendChild(link);
  card.appendChild(document.createElement("br"));

  const existing = getResult(grade, day, subj.subject);
  const quizHolder = document.createElement("div");
  card.appendChild(quizHolder);

  if (existing) {
    renderScoreBanner(quizHolder, existing.score, existing.total, true, grade, day, subj);
  } else {
    const btn = document.createElement("button");
    btn.textContent = "Take the quiz";
    btn.onclick = () => {
      btn.remove();
      quizHolder.appendChild(buildQuizForm(grade, day, subj, dayLabel));
    };
    quizHolder.appendChild(btn);
  }

  return card;
}

function buildQuizForm(grade, day, subj, dayLabel) {
  const form = document.createElement("form");

  subj.quiz.forEach((q, qi) => {
    const qDiv = document.createElement("div");
    qDiv.className = "quiz-q";
    const qt = document.createElement("div");
    qt.className = "qtext";
    qt.textContent = `${qi + 1}. ${q.q}`;
    qDiv.appendChild(qt);

    q.options.forEach((opt, oi) => {
      const label = document.createElement("label");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `q${qi}`;
      radio.value = oi;
      radio.required = true;
      label.appendChild(radio);
      label.append(" " + opt);
      qDiv.appendChild(label);
    });
    form.appendChild(qDiv);
  });

  const submitBtn = document.createElement("button");
  submitBtn.type = "submit";
  submitBtn.textContent = "Submit answers";
  form.appendChild(submitBtn);

  form.onsubmit = (e) => {
    e.preventDefault();
    let score = 0;
    subj.quiz.forEach((q, qi) => {
      const selected = form.querySelector(`input[name="q${qi}"]:checked`);
      const qDiv = form.querySelectorAll(".quiz-q")[qi];
      const labels = qDiv.querySelectorAll("label");
      labels.forEach((lab, oi) => {
        if (oi === q.answer) lab.classList.add("correct");
        else if (selected && parseInt(selected.value, 10) === oi) lab.classList.add("incorrect");
      });
      if (selected && parseInt(selected.value, 10) === q.answer) score++;
    });
    form.querySelectorAll("input").forEach((i) => (i.disabled = true));
    submitBtn.remove();
    saveResult(grade, day, subj.subject, score, subj.quiz.length, dayLabel);
    const banner = document.createElement("div");
    form.parentElement.appendChild(banner);
    renderScoreBanner(banner, score, subj.quiz.length, false, grade, day, subj);
    renderDayPills(grade, window.CURRICULUM, day);
  };

  return form;
}

function renderScoreBanner(container, score, total, alreadyDone, grade, day, subj) {
  const pct = Math.round((score / total) * 100);
  const div = document.createElement("div");
  div.className = "score-banner" + (pct < 70 ? " low" : "");
  div.textContent = `${alreadyDone ? "Completed — " : ""}Score: ${score}/${total} (${pct}%)`;
  if (alreadyDone) {
    const retry = document.createElement("button");
    retry.className = "secondary";
    retry.style.marginLeft = "12px";
    retry.textContent = "Retake quiz";
    retry.onclick = () => {
      container.innerHTML = "";
      container.appendChild(buildQuizForm(grade, day, subj));
    };
    div.appendChild(retry);
  }
  container.appendChild(div);
}

function escapeHtml(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}
