console.log("WhyTab background service worker loaded");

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
