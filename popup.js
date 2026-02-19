console.log("Popup JS loaded");

document.addEventListener("DOMContentLoaded", () => {

  const tabsList = document.getElementById("tabsList");

  // 1. Load and display saved tabs
  chrome.storage.local.get(null, (data) => {
    tabsList.innerHTML = "";

    Object.values(data).forEach((tab) => {
      const div = document.createElement("div");
      div.className = "tab-item";

      div.innerHTML = `
        <div class="title">${tab.title}</div>
        <div class="reason">${tab.reason}</div>
        <button class="open">Open</button>
        <button class="done"> Done</button>
      `;

      // OPEN button → open the saved URL
      div.querySelector(".open").addEventListener("click", () => {
        chrome.tabs.create({ url: tab.url });
      });

      // DONE button → delete from storage
      div.querySelector(".done").addEventListener("click", () => {
        chrome.storage.local.remove(String(tab.tabId), () => {
          div.remove();
        });
      });

      tabsList.appendChild(div);
    });
  });

  // 2. Current tab logic (save reason)
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    document.getElementById("title").innerText = tab.title;

    document.getElementById("save").addEventListener("click", () => {
      const reasonText = document.getElementById("reason").value;

      const tabData = {
        tabId: tab.id,
        url: tab.url,
        title: tab.title,
        reason: reasonText || "No reason given",
        createdAt: Date.now()
      };

      chrome.storage.local.set({ [tab.id]: tabData }, () => {
        console.log("Saved:", tabData);
        location.reload();
      });
    });
  });

});
