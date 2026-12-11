// Translate known callback outcomes; never display arbitrary text from the URL.
const feedback = new Map([
  ["WHOOP authorization was denied. Please try connecting again.", "WHOOP didn’t grant access. Select Connect WHOOP to try again."],
  ["Missing authorization code or state parameter", "The connection didn’t finish. Open WHOOP Dashboard and try again."],
  ["The connection request expired. Please connect again.", "The connection request expired. Sign in as the owner and try again in the same browser."],
  ["Failed to exchange authorization code for tokens", "WHOOP rejected the connection. Select Connect WHOOP to try again."],
]);

export function whoopAuthError(message: string | null): string {
  return (message && feedback.get(message)) || "WHOOP couldn’t save the connection. Try again.";
}
