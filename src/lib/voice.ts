/**
 * Reads a text aloud with the voice of the reader's own device. Nothing is recorded, and nothing has to be downloaded.
 * It must stay that way: Apple, for one, doesn't allow recordings of its voices on a public site.
 */
export const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
// Browsers only start to load their voices when somebody asks. Without this, the first sentence would get another voice.
if (canSpeak) speechSynthesis.getVoices();

/** Good voices by name. Without one of them, the device chooses. */
const GOOD_VOICES = ["Samantha", "Microsoft Aria"];

/** About how long a text takes to say, with a short rest after it. Voices differ, so this is a little slow. */
export const speakingSeconds = (text: string) => text.split(/\s+/).filter(Boolean).length / 2.7 + 0.8;

/** Some browsers forget a text while they read it, and then never say that it is over. Here they can't. */
const kept = new Set<SpeechSynthesisUtterance>();

/** Says a text. `onEnd` hears whether it worked. Gives a function that stops the voice; then `onEnd` hears nothing. */
export function say(text: string, onEnd: (worked: boolean) => void): () => void {
  const words = new SpeechSynthesisUtterance(text);
  words.lang = "en-US";
  const voice = GOOD_VOICES.map((name) => speechSynthesis.getVoices().find((v) => v.name.startsWith(name) && v.lang.startsWith("en"))).find(Boolean);
  if (voice) words.voice = voice;

  const forget = () => {
    clearTimeout(tooLong);
    kept.delete(words);
    window.removeEventListener("pagehide", stop);
  };
  const end = (worked: boolean) => {
    if (!kept.has(words)) return;
    forget();
    onEnd(worked);
  };
  const stop = () => {
    if (!kept.has(words)) return;
    forget();
    speechSynthesis.cancel();
  };
  // The story must go on, even if the browser never says that the voice has finished.
  const tooLong = window.setTimeout(() => end(true), (speakingSeconds(text) * 2 + 2) * 1000);
  words.onend = () => end(true);
  words.onerror = () => end(false);
  window.addEventListener("pagehide", stop); // or it talks on over the next page
  kept.add(words);
  speechSynthesis.speak(words);
  return stop;
}
