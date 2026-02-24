chrome.storage.local.get(null, (data) => {
  const list = document.getElementById("list");

  Object.values(data).forEach((tab) => {
    if (!tab || tab.done) return;

    const div = document.createElement("div");
    div.className = "tab";

    div.innerHTML = `
      <div class="title">${tab.title}</div>
      <div class="reason">Reason: ${tab.reason}</div>
      <button class="open">Open</button>
      <button class="done">Done</button>
    `;

    // Open tab
    div.querySelector(".open").onclick = () => {
      chrome.tabs.create({ url: tab.url });
    };

    // Mark done
    div.querySelector(".done").onclick = () => {
      tab.done = true;
      chrome.storage.local.set({ [tab.tabId]: tab }, () => {
        div.remove();
      });
    };

    list.appendChild(div);
  });
});