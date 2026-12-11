import { isApiRequest, type ApiResponse, type TogglePanel } from '../lib/messages';
import { callWebsite } from '../lib/website-api';
import { parseVideoId } from '../lib/youtube';
import { YOUTUBE_HOME } from '../lib/website';

// Toolbar icon: show or hide the panel on a YouTube page. Elsewhere, open YouTube.
chrome.action.onClicked.addListener((tab) => {
  if (tab.id === undefined) return;
  const tabId = tab.id;
  const message: TogglePanel = { type: 'toggle-panel' };
  chrome.tabs.sendMessage(tabId, message).catch(() => {
    // No content script in this tab. activeTab makes the URL visible on click:
    // a YouTube video tab opened before the extension was installed or updated
    // needs a reload to get the panel; any other tab gets YouTube opened.
    const action = tab.url && parseVideoId(tab.url) ? chrome.tabs.reload(tabId) : chrome.tabs.create({ url: YOUTUBE_HOME });
    action.catch((error: unknown) => console.error('TranscriptAI: toolbar action failed', error));
  });
});

// Website requests for the panel. Only this extension's own scripts can send
// messages here (no externally_connectable), and only the known routes run.
chrome.runtime.onMessage.addListener((message: unknown, sender, sendResponse: (response: ApiResponse) => void) => {
  if (sender.id !== chrome.runtime.id || !isApiRequest(message)) return false;
  callWebsite(message).then(sendResponse, (error: unknown) => {
    console.error('TranscriptAI: website request failed', error);
    sendResponse({ ok: false, status: 0, message: 'Something went wrong. Please try again.' });
  });
  return true; // The response is sent asynchronously.
});
