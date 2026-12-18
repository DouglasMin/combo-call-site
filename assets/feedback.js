// 의견 게시판. 방문자마다 무작위 ID를 브라우저에 두고(localStorage), 닉네임은 서버가 그 ID로 정한다.
// 글과 답글은 모두 textContent로만 넣는다(HTML로 해석하지 않는다).
(() => {
  "use strict";

  // 배포된 API 주소(serverless deploy 출력의 FeedbackApiUrl). 로컬 미리보기는 같은 주소의 /api를 쓴다.
  const PROD_API = "https://yuykt7670a.execute-api.ap-northeast-2.amazonaws.com";
  const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
  const API = isLocal ? `${location.origin}/api` : PROD_API;
  const VISITOR_KEY = "comboCallVisitor";
  const MAX_BODY = 500;
  const STATUS_LABEL = { planned: "반영 예정", done: "반영 완료" };

  const board = document.getElementById("board");
  if (!board) return;

  const form = document.getElementById("compose");
  const input = document.getElementById("post-body");
  const counter = document.getElementById("char-count");
  const submit = document.getElementById("post-submit");
  const status = document.getElementById("board-status");
  const myName = document.getElementById("my-nickname");
  const list = document.getElementById("posts");
  const sortButtons = [...board.querySelectorAll("[data-sort]")];

  let posts = [];
  let nickname = null;
  let sort = "new";

  const visitorId = (() => {
    const fresh = () => (crypto.randomUUID ? crypto.randomUUID() : null);
    try {
      let id = localStorage.getItem(VISITOR_KEY);
      if (!id) {
        id = fresh();
        if (id) localStorage.setItem(VISITOR_KEY, id);
      }
      return id;
    } catch {
      return fresh(); // 저장소를 못 쓰는 브라우저: 이 페이지에서만 같은 닉네임
    }
  })();

  const request = async (method, path, body) => {
    const headers = { "X-Visitor-Id": visitorId };
    if (body) headers["Content-Type"] = "application/json";
    const response = await fetch(`${API}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "잠시 후 다시 시도해 주세요.");
    return data;
  };

  const dateLabel = (iso) => {
    const date = new Date(iso);
    const minutes = (Date.now() - date.getTime()) / 60000;
    if (minutes < 1) return "방금";
    if (minutes < 60) return `${Math.floor(minutes)}분 전`;
    if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}시간 전`;
    return new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric" }).format(date);
  };

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const likeButton = (post) => {
    const button = el("button", "like");
    button.type = "button";
    button.setAttribute("aria-pressed", String(post.liked));
    button.setAttribute("aria-label", `공감 ${post.likeCount}개${post.liked ? ", 공감함" : ""}`);
    button.append(el("span", "like-icon", post.liked ? "♥" : "♡"), el("span", "like-count", String(post.likeCount)));
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        const result = await request(post.liked ? "DELETE" : "PUT", `/posts/${post.id}/like`);
        post.liked = result.liked;
        post.likeCount = result.likeCount;
        render();
        list.querySelector(`[data-id="${post.id}"] .like`)?.focus();
      } catch (error) {
        status.textContent = error.message;
        button.disabled = false;
      }
    });
    return button;
  };

  const item = (post) => {
    const li = el("li", "post");
    li.dataset.id = post.id;
    const head = el("div", "post-head");
    head.append(el("span", "post-author", post.nickname));
    if (nickname && post.nickname === nickname) head.append(el("span", "tag tag-mine", "내 글"));
    const time = el("time", "post-time", dateLabel(post.createdAt));
    time.dateTime = post.createdAt;
    head.append(time);
    if (STATUS_LABEL[post.status]) head.append(el("span", `tag tag-${post.status}`, STATUS_LABEL[post.status]));
    li.append(head, el("p", "post-body", post.body));
    if (post.reply) {
      const reply = el("div", "reply");
      reply.append(el("span", "tag tag-dev", "개발자"), el("p", "reply-body", post.reply.body));
      li.append(reply);
    }
    li.append(likeButton(post));
    return li;
  };

  const ordered = () =>
    [...posts].sort((a, b) =>
      sort === "likes" && b.likeCount !== a.likeCount ? b.likeCount - a.likeCount : b.createdAt.localeCompare(a.createdAt),
    );

  const render = () => {
    list.replaceChildren(...ordered().map(item));
    if (!posts.length) list.append(el("li", "post-empty", "아직 의견이 없습니다. 첫 의견을 남겨 주세요."));
  };

  const setSort = (value) => {
    sort = value;
    sortButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.sort === value)));
    render();
  };
  sortButtons.forEach((button) => button.addEventListener("click", () => setSort(button.dataset.sort)));

  const updateCounter = () => {
    const length = input.value.trim().length;
    counter.textContent = `${input.value.length}/${MAX_BODY}`;
    submit.disabled = length < 2;
  };
  input.addEventListener("input", updateCounter);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (text.length < 2) return;
    submit.disabled = true;
    status.textContent = "남기는 중…";
    try {
      const created = await request("POST", "/posts", { body: text });
      nickname = created.nickname;
      myName.textContent = nickname;
      posts.unshift(created);
      input.value = "";
      setSort("new");
      status.textContent = "남겼습니다. 고맙습니다!";
    } catch (error) {
      status.textContent = error.message;
    }
    updateCounter();
  });

  const load = async () => {
    if (!API || !visitorId) {
      board.classList.add("is-unavailable");
      status.textContent = !API ? "게시판을 준비하고 있습니다." : "이 브라우저에서는 게시판을 쓸 수 없습니다.";
      list.replaceChildren();
      return;
    }
    try {
      const data = await request("GET", "/posts");
      nickname = data.nickname;
      myName.textContent = nickname ?? "-";
      posts = data.posts;
      render();
    } catch (error) {
      list.replaceChildren(el("li", "post-empty", `의견을 불러오지 못했습니다. ${error.message}`));
    }
  };

  updateCounter();
  load();
})();
