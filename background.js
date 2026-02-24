console.log("WhyTab background service worker loaded");

/* ----------------------------------
   TAB ACTIVITY LOGGING (Optional)
----------------------------------- */

chrome.tabs.onCreated.addListener((tab) => {
  console.log("Tab created:", tab.id);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete") {
    console.log("Tab loaded!");
    console.log("Tab ID:", tabId);
    console.log("URL:", tab.url);
    console.log("Title:", tab.title);
  }
});

/* ----------------------------------
   SETUP REMINDER ALARM
----------------------------------- */

chrome.runtime.onInstalled.addListener(() => {
  console.log("WhyTab installed — setting up alarm");

  chrome.alarms.create("checkForgottenTabs", {
    periodInMinutes: 60 // runs every hour
  });
});

/* ----------------------------------
   ALARM LISTENER
----------------------------------- */

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "checkForgottenTabs") {
    checkForForgottenTabs();
  }
});

/* ----------------------------------
   REMINDER LOGIC
----------------------------------- */

function checkForForgottenTabs() {
  chrome.storage.local.get(null, (data) => {
    const now = Date.now();
    const REMINDER_AFTER = 1 * 60 * 1000; // 1 min for testing

    let forgottenTabs = [];

    Object.values(data).forEach((tab) => {
      if (!tab || tab.done || tab.notified) return;

      const age = now - tab.createdAt;
      if (age > REMINDER_AFTER) {
        forgottenTabs.push(tab);
      }
    });

    // 🚫 Nothing forgotten
    if (forgottenTabs.length === 0) return;

    // 🔔 ONE notification only
    chrome.notifications.create("whytab-summary", {
      type: "basic",
      iconUrl: chrome.runtime.getURL("icon.png"),
      title: "WhyTab Reminder",
      message: `You have ${forgottenTabs.length} tabs you forgot why you opened.`,
    });

    // ✅ Mark all as notified
    forgottenTabs.forEach((tab) => {
      tab.notified = true;
      chrome.storage.local.set({ [tab.tabId]: tab });
    });

    console.log(
      `Batch reminder sent for ${forgottenTabs.length} tabs`
    );
  });
}
chrome.notifications.onClicked.addListener((notificationId) => {
  if (notificationId === "whytab-summary") {
    chrome.tabs.create({
      url: chrome.runtime.getURL("dashboard.html")
    });
  }
});
function categorizeTab(tab) {
  const text = (tab.title + " " + tab.reason + " " + tab.url).toLowerCase();

  if (text.includes("leetcode") || text.includes("hackerrank") || text.includes("study") || text.includes("exam"))
    return "Study";

  if (text.includes("youtube") || text.includes("netflix") || text.includes("movie"))
    return "Entertainment";

  if (text.includes("reddit") || text.includes("instagram") || text.includes("twitter"))
    return "Social";

  return "Other";
}
function generateDailySummary() {
  chrome.storage.local.get(null, (data) => {
    let summary = {
      Study: 0,
      Entertainment: 0,
      Social: 0,
      Other: 0
    };

    Object.values(data).forEach((tab) => {
      if (!tab || tab.done) return;

      const category = categorizeTab(tab);
      summary[category]++;
    });

    const total =
      summary.Study +
      summary.Entertainment +
      summary.Social +
      summary.Other;

    chrome.notifications.create("whytab-daily-summary", {
      type: "basic",
      iconUrl: chrome.runtime.getURL("icon.png"),
      title: "🧠 WhyTab Daily Insight",
      message: `Today: ${total} tabs | Study: ${summary.Study} | Entertainment: ${summary.Entertainment} | Social: ${summary.Social}`
    });

    console.log("Daily summary sent:", summary);
  });
}