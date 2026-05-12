// background.js – Tracks active time on target sites

const DEFAULT_SITES = [
  "youtube.com",
  "twitter.com",
  "x.com",
  "instagram.com",
  "facebook.com",
  "tiktok.com",
  "reddit.com",
  "linkedin.com"
];

let trackingInterval = null;
let activeTabId = null;
let activeTabUrl = null;

// Initialize storage defaults
chrome.runtime.onInstalled.addListener(async () => {
  const data = await chrome.storage.local.get(null);
  if (!data.settings) {
    await chrome.storage.local.set({
      settings: {
        usageLimit: 30,   // minutes
        breakTime: 5,     // minutes
        targetSites: DEFAULT_SITES
      },
      state: {
        elapsedSeconds: 0,
        isOnBreak: false,
        breakEndTime: null,
        overlayShownTabs: []
      }
    });
  }
});

// Check if URL matches target sites
function isTargetSite(url, targetSites) {
  if (!url) return false;
  try {
    const hostname = new URL(url).hostname.replace("www.", "");
    return targetSites.some(site => hostname.includes(site.replace("www.", "")));
  } catch {
    return false;
  }
}

// Start tracking interval
function startTracking() {
  if (trackingInterval) return;
  trackingInterval = setInterval(async () => {
    const data = await chrome.storage.local.get(["settings", "state"]);
    const { settings, state } = data;

    if (state.isOnBreak) {
      // Check if break is over
      if (Date.now() >= state.breakEndTime) {
        await chrome.storage.local.set({
          state: {
            ...state,
            isOnBreak: false,
            breakEndTime: null,
            elapsedSeconds: 0,
            overlayShownTabs: []
          }
        });
        // Notify content scripts to hide overlay
        notifyAllTabs({ action: "HIDE_OVERLAY" });
      } else {
        // Update break countdown for active tab
        const remaining = Math.ceil((state.breakEndTime - Date.now()) / 1000);
        notifyAllTabs({ action: "UPDATE_BREAK_COUNTDOWN", remaining });
      }
      return;
    }

    // Check if active tab is a target site
    if (!activeTabUrl || !isTargetSite(activeTabUrl, settings.targetSites)) {
      return;
    }

    const newElapsed = state.elapsedSeconds + 1;
    const limitSeconds = settings.usageLimit * 60;

    if (newElapsed >= limitSeconds) {
      // Time's up! Start break
      const breakEndTime = Date.now() + settings.breakTime * 60 * 1000;
      await chrome.storage.local.set({
        state: {
          ...state,
          elapsedSeconds: newElapsed,
          isOnBreak: true,
          breakEndTime,
          overlayShownTabs: []
        }
      });
      notifyAllTabs({ 
        action: "SHOW_OVERLAY", 
        breakSeconds: settings.breakTime * 60
      });
    } else {
      await chrome.storage.local.set({
        state: { ...state, elapsedSeconds: newElapsed }
      });
      // Send progress update
      notifyActiveTab({ 
        action: "TIMER_UPDATE", 
        elapsed: newElapsed, 
        limit: limitSeconds 
      });
    }
  }, 1000);
}

function stopTracking() {
  if (trackingInterval) {
    clearInterval(trackingInterval);
    trackingInterval = null;
  }
}

async function notifyAllTabs(message) {
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) {
    try {
      await chrome.tabs.sendMessage(tab.id, message);
    } catch {}
  }
}

async function notifyActiveTab(message) {
  if (!activeTabId) return;
  try {
    await chrome.tabs.sendMessage(activeTabId, message);
  } catch {}
}

// Tab activated
chrome.tabs.onActivated.addListener(async (info) => {
  const tab = await chrome.tabs.get(info.tabId);
  activeTabId = info.tabId;
  activeTabUrl = tab.url;

  const data = await chrome.storage.local.get(["settings", "state"]);
  const { settings, state } = data;

  if (state?.isOnBreak) {
    // Show overlay on newly focused tab if it's a target site
    if (isTargetSite(tab.url, settings.targetSites)) {
      const remaining = Math.ceil((state.breakEndTime - Date.now()) / 1000);
      try {
        await chrome.tabs.sendMessage(activeTabId, { 
          action: "SHOW_OVERLAY", 
          breakSeconds: remaining
        });
      } catch {}
    }
    return;
  }

  if (isTargetSite(tab.url, settings.targetSites)) {
    startTracking();
  } else {
    stopTracking();
  }
});

// Tab updated (navigation)
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete") return;
  if (tabId !== activeTabId) return;

  activeTabUrl = tab.url;
  const data = await chrome.storage.local.get(["settings", "state"]);
  const { settings, state } = data;

  if (state?.isOnBreak) {
    if (isTargetSite(tab.url, settings.targetSites)) {
      const remaining = Math.ceil((state.breakEndTime - Date.now()) / 1000);
      try {
        await chrome.tabs.sendMessage(tabId, { 
          action: "SHOW_OVERLAY", 
          breakSeconds: remaining
        });
      } catch {}
    }
    return;
  }

  if (isTargetSite(tab.url, settings.targetSites)) {
    startTracking();
  } else {
    stopTracking();
  }
});

// Window focus lost = stop tracking
chrome.windows.onFocusChanged.addListener((windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) {
    stopTracking();
  } else {
    // Resume if active tab is target site
    if (activeTabUrl) {
      chrome.storage.local.get(["settings"]).then(({ settings }) => {
        if (isTargetSite(activeTabUrl, settings?.targetSites || DEFAULT_SITES)) {
          startTracking();
        }
      });
    }
  }
});

// Message from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "GET_STATE") {
    chrome.storage.local.get(["settings", "state"]).then(sendResponse);
    return true;
  }
  if (message.action === "RESET_TIMER") {
    chrome.storage.local.get(["state"]).then(({ state }) => {
      chrome.storage.local.set({
        state: {
          ...state,
          elapsedSeconds: 0,
          isOnBreak: false,
          breakEndTime: null,
          overlayShownTabs: []
        }
      });
      notifyAllTabs({ action: "HIDE_OVERLAY" });
      sendResponse({ ok: true });
    });
    return true;
  }
  if (message.action === "SAVE_SETTINGS") {
    chrome.storage.local.set({ settings: message.settings }).then(() => {
      sendResponse({ ok: true });
    });
    return true;
  }
});

startTracking();
