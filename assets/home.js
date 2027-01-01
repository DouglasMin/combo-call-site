// 소개 페이지: 로고 애니메이션과 음성 들어보기. 외부 요청과 저장은 없다.
"use strict";

const reel = document.getElementById("reel");
const playButton = document.getElementById("reel-play");
const soundButton = document.getElementById("reel-sound");
// 사용자가 멈췄으면 다시 보여도 저절로 재생하지 않는다.
let isStopped = matchMedia("(prefers-reduced-motion: reduce)").matches;

const play = () => reel.play().catch(() => {}); // 브라우저가 자동 재생을 막으면 포스터와 재생 버튼이 남는다.
const showPlay = () => { playButton.textContent = reel.paused ? "재생" : "멈춤"; };
const setMuted = (isMuted) => {
  reel.muted = isMuted;
  soundButton.textContent = isMuted ? "소리 켜기" : "소리 끄기";
  soundButton.setAttribute("aria-pressed", String(!isMuted));
};

reel.addEventListener("play", showPlay);
reel.addEventListener("pause", showPlay);
playButton.addEventListener("click", () => {
  isStopped = !reel.paused;
  if (isStopped) reel.pause(); else play();
});
soundButton.addEventListener("click", () => {
  const isOn = reel.muted;
  if (isOn) {
    stopCall();
    reel.currentTime = 0; // 소리는 구령의 처음부터 듣는다.
    isStopped = false;
  }
  setMuted(!isOn);
  if (isOn) play();
});
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) reel.pause();
  else if (!isStopped) play();
}, { threshold: 0.2 }).observe(reel);

// 음성 파일마다 동작이 시작되는 때(초). 앱의 음성 파일을 이어 붙여 만들었다.
const CALLS = {
  numbers: { text: "원, 투, 위빙, 쓰리, 파이브", marks: [0.05, 0.54, 0.94, 1.49, 1.94] },
  names: { text: "잽, 카운터, 위빙, 앞손 훅, 앞손 어퍼", marks: [0.05, 0.37, 0.93, 1.48, 2.11] },
  short: { text: "잽, 투, 위빙, 훅, 어퍼", marks: [0.05, 0.37, 0.77, 1.32, 1.67] },
  english: { text: "One, two, roll, three, five", marks: [0.05, 0.6, 1.1, 1.75, 2.33] },
};
const chips = [...document.querySelectorAll("#call li")];
const callText = document.getElementById("call-text");
const callButtons = [...document.querySelectorAll("[data-call]")];
const audio = new Audio();
audio.preload = "none";
let marks = [];
let frame = 0;

const highlight = (now) => chips.forEach((chip, index) => chip.classList.toggle("is-now", index === now));
function stopCall() {
  audio.pause();
  cancelAnimationFrame(frame);
  highlight(-1);
  callButtons.forEach((button) => button.setAttribute("aria-pressed", "false"));
}
function follow() {
  highlight(marks.findLastIndex((mark) => audio.currentTime >= mark));
  frame = requestAnimationFrame(follow);
}
audio.addEventListener("ended", stopCall);
callButtons.forEach((button) => {
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", async () => {
    const name = button.dataset.call;
    stopCall();
    setMuted(true); // 애니메이션 소리와 겹치지 않게 한다.
    marks = CALLS[name].marks;
    callText.textContent = CALLS[name].text;
    button.setAttribute("aria-pressed", "true");
    audio.src = `assets/media/call-${name}.m4a`;
    try {
      await audio.play();
      follow();
    } catch (error) {
      if (error.name === "AbortError") return; // 다른 방식을 바로 눌렀다.
      stopCall();
      callText.textContent = "소리를 재생하지 못했습니다. 다시 눌러 주세요.";
    }
  });
});
