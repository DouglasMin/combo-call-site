// 피드백 양식: 입력을 서버로 보내지 않고 메일 앱(mailto)으로 넘긴다.
// 인스타그램 안 브라우저처럼 mailto가 안 열리는 곳을 위해 복사용 글도 함께 보여 준다.
(() => {
  "use strict";

  const ADDRESS = "douglas0703iscool@gmail.com";
  const MAX_MESSAGE = 2000;
  const MAX_FIELD = 60;

  const form = document.getElementById("feedback-form");
  if (!form) return;

  const status = document.getElementById("form-status");
  const fallback = document.getElementById("fallback");
  const fallbackText = document.getElementById("fallback-text");
  const copyButton = document.getElementById("copy-button");
  const message = document.getElementById("message");

  const clean = (value, max) => String(value ?? "").trim().slice(0, max);

  const compose = () => {
    const data = new FormData(form);
    const kind = clean(data.get("kind"), 10) || "기타";
    const lines = [
      `종류: ${kind}`,
      `아이폰: ${clean(data.get("device"), MAX_FIELD) || "-"}`,
      `이어폰: ${clean(data.get("earphones"), MAX_FIELD) || "-"}`,
      "",
      clean(data.get("message"), MAX_MESSAGE),
    ];
    return { subject: `[COMBO CALL] ${kind}`, body: lines.join("\n") };
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!clean(message.value, MAX_MESSAGE)) {
      status.textContent = "내용을 적어 주세요.";
      message.focus();
      return;
    }
    const { subject, body } = compose();
    fallbackText.value = `받는 사람: ${ADDRESS}\n제목: ${subject}\n\n${body}`;
    fallback.classList.add("is-visible");
    status.textContent = "메일 앱을 여는 중입니다. 열리지 않으면 아래 내용을 복사해 보내 주세요.";
    window.location.href = `mailto:${ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  copyButton?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(fallbackText.value);
      status.textContent = "복사했습니다. 메일에 붙여 넣어 보내 주세요.";
    } catch {
      fallbackText.select();
      status.textContent = "자동 복사가 안 돼서 글을 선택해 두었습니다. 길게 눌러 복사해 주세요.";
    }
  });
})();
