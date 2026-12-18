// Calls your Flask API and returns { ok, status, data }. It never throws, so one place handles every error.
async function api(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  try {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, data: { error: "Cannot reach the server. Is it running?" } };
  }
}

// Picks a readable message from an error reply such as {"error": "..."} or {"errors": {"name": "..."}}.
function errorText(data) {
  if (data && typeof data.error === "string") return data.error;
  if (data && data.errors && typeof data.errors === "object") return Object.values(data.errors).join(" ");
  return "Something went wrong. Please try again.";
}

// Coffee Rating page (starter). Complete every TODO.
const list = document.getElementById("items");
const message = document.getElementById("message");
let items = [];

function render() {
  const sorted = [...items].sort(
    (a, b) => b.votes - a.votes || a.name.localeCompare(b.name)
  );

  list.replaceChildren();

  sorted.forEach((item, index) => {
    const li = document.createElement("li");

    if (index === 0 && item.votes > 0) {
      li.classList.add("leader");
    }

    const name = document.createElement("span");
    name.textContent = item.name;

    const votes = document.createElement("span");
    votes.textContent = `${item.votes} votes`;

    const button = document.createElement("button");
    button.textContent = "Vote";
    button.addEventListener("click", () => vote(item.id));

    li.append(name, votes, button);
    list.appendChild(li);
  });
}

async function loadItems() {
  const result = await api("GET", "/items");

  if (result.ok) {
    items = result.data;
    message.textContent = "";
    render();
  } else {
    message.textContent = errorText(result.data);
  }
}

async function vote(id) {
  const result = await api("POST", `/items/${id}/vote`);

  if (result.ok) {
    items = items.map(item =>
      item.id === id ? result.data : item
    );

    message.textContent = "";
    render();
  } else {
    message.textContent = errorText(result.data);
  }
}

loadItems();
