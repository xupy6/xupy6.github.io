const blogList = document.getElementById("blogList");
const blogPost = document.getElementById("blogPost");
const blogCount = document.getElementById("blogCount");
const blogSidebarCount = document.getElementById("blogSidebarCount");
const blogSearch = document.getElementById("blogSearch");
const blogTagFilter = document.getElementById("blogTagFilter");

const blogApiUrl = "https://api.github.com/repos/xupy6/xupy6.github.io/contents/blogs?ref=main";
const localBlogIndexUrl = "./blogs/index.json";
let loadedPosts = [];
let filteredPosts = [];
let activeTag = "All";
let activePostName = "";

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderInlineMarkdown(value) {
  return escapeHtml(value)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
}

function parseFrontMatter(markdown) {
  if (!markdown.startsWith("---")) {
    return { meta: {}, body: markdown };
  }

  const end = markdown.indexOf("\n---", 3);
  if (end < 0) {
    return { meta: {}, body: markdown };
  }

  const rawMeta = markdown.slice(3, end).trim();
  const body = markdown.slice(end + 4).trim();
  const meta = {};

  rawMeta.split(/\r?\n/).forEach((line) => {
    const [key, ...rest] = line.split(":");
    if (!key || !rest.length) {
      return;
    }
    meta[key.trim()] = rest.join(":").trim().replace(/^["']|["']$/g, "");
  });

  return { meta, body };
}

function renderMarkdown(markdown) {
  const lines = markdown.split(/\r?\n/);
  const html = [];
  let inCode = false;
  let codeLines = [];
  let inList = false;

  function closeList() {
    if (inList) {
      html.push("</ul>");
      inList = false;
    }
  }

  lines.forEach((line) => {
    if (line.trim().startsWith("```")) {
      if (inCode) {
        html.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        codeLines = [];
        inCode = false;
      } else {
        closeList();
        inCode = true;
      }
      return;
    }

    if (inCode) {
      codeLines.push(line);
      return;
    }

    if (!line.trim()) {
      closeList();
      return;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      closeList();
      const level = heading[1].length + 1;
      html.push(`<h${level}>${renderInlineMarkdown(heading[2])}</h${level}>`);
      return;
    }

    const listItem = line.match(/^[-*]\s+(.+)$/);
    if (listItem) {
      if (!inList) {
        html.push("<ul>");
        inList = true;
      }
      html.push(`<li>${renderInlineMarkdown(listItem[1])}</li>`);
      return;
    }

    const quote = line.match(/^>\s+(.+)$/);
    if (quote) {
      closeList();
      html.push(`<blockquote>${renderInlineMarkdown(quote[1])}</blockquote>`);
      return;
    }

    closeList();
    html.push(`<p>${renderInlineMarkdown(line)}</p>`);
  });

  closeList();
  if (inCode) {
    html.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
  }

  return html.join("");
}

function normalizePost(file, markdown) {
  const { meta, body } = parseFrontMatter(markdown);
  const title = meta.title || file.name.replace(/\.md$/i, "").replace(/[-_]/g, " ");
  const date = meta.date || "";
  const tags = (meta.tags || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  return {
    name: file.name,
    title,
    date,
    tags,
    summary: meta.summary || body.replace(/[#>*`\-]/g, "").trim().slice(0, 90),
    body,
  };
}

function renderPostList(posts) {
  filteredPosts = posts;
  blogCount.textContent = `${posts.length} 篇`;
  if (blogSidebarCount) {
    blogSidebarCount.textContent = `${loadedPosts.length} posts`;
  }

  if (!posts.length) {
    blogList.innerHTML = loadedPosts.length
      ? `<div class="empty">没有匹配的笔记，换个关键词试试。</div>`
      : `<div class="empty">还没有文章。<br>之后在后台写下的第一篇，会出现在这里。</div>`;
    return;
  }

  blogList.innerHTML = posts
    .map(
      (post) => `
        <button class="card ${post.name === activePostName ? "active" : ""}" type="button" data-name="${escapeHtml(post.name)}">
          <span class="card-date">${escapeHtml(formatPostDate(post.date) || "Note")}</span>
          <h2>${escapeHtml(post.title)}</h2>
          <p>${escapeHtml(post.summary)}</p>
          <div class="card-tags">
            ${post.tags.slice(0, 3).map((tag) => `<i>${escapeHtml(tag)}</i>`).join("")}
          </div>
        </button>
      `,
    )
    .join("");

  blogList.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("click", () => openPostByName(card.dataset.name));
  });
}

function renderTagFilters(posts) {
  if (!blogTagFilter) {
    return;
  }

  const tags = ["All", ...Array.from(new Set(posts.flatMap((post) => post.tags))).sort((a, b) => a.localeCompare(b))];
  blogTagFilter.innerHTML = tags
    .map(
      (tag) => `
        <button class="${tag === activeTag ? "active" : ""}" type="button" data-tag="${escapeHtml(tag)}">
          ${escapeHtml(tag)}
        </button>
      `,
    )
    .join("");

  blogTagFilter.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      activeTag = button.dataset.tag || "All";
      applyFilters();
    });
  });
}

function applyFilters() {
  const query = (blogSearch?.value || "").trim().toLowerCase();
  const posts = loadedPosts.filter((post) => {
    const tagMatched = activeTag === "All" || post.tags.includes(activeTag);
    const haystack = [post.title, post.summary, post.date, post.tags.join(" "), post.body].join(" ").toLowerCase();
    return tagMatched && (!query || haystack.includes(query));
  });

  renderTagFilters(loadedPosts);
  renderPostList(posts);
}

function openPostByName(name) {
  const index = loadedPosts.findIndex((post) => post.name === name);
  openPost(index >= 0 ? index : 0);
}

function openPost(index) {
  const post = loadedPosts[index];
  if (!post) {
    return;
  }

  activePostName = post.name;
  blogList.querySelectorAll(".card").forEach((card, cardIndex) => {
    card.classList.toggle("active", filteredPosts[cardIndex]?.name === post.name);
  });

  const minutes = Math.max(1, Math.round(post.body.replace(/\s/g, "").length / 350));

  blogPost.hidden = false;
  blogPost.innerHTML = `
    <button class="back" type="button" id="blogBack">← 返回列表</button>
    <header class="post-head">
      <p class="post-date">${escapeHtml(formatPostDate(post.date) || "Note")} · 约 ${minutes} 分钟</p>
      <h1>${escapeHtml(post.title)}</h1>
      ${post.summary ? `<p class="post-summary">${escapeHtml(post.summary)}</p>` : ""}
      <div class="post-tags">
        ${post.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
      </div>
    </header>
    <div class="post-body">${renderMarkdown(post.body)}</div>
  `;

  document.body.dataset.view = "post";
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });

  blogPost.querySelector("#blogBack")?.addEventListener("click", () => {
    document.body.dataset.view = "list";
    const url = new URL(window.location.href);
    url.searchParams.delete("post");
    window.history.replaceState({}, "", url);
    window.scrollTo({ top: 0, behavior: "auto" });
  });

  const url = new URL(window.location.href);
  url.searchParams.set("post", post.name);
  window.history.replaceState({}, "", url);
}

async function fetchMarkdown(file) {
  const source = file.download_url || file.path;
  const response = await fetch(source, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load ${file.name}`);
  }
  return response.text();
}

async function loadPostsFromIndex() {
  const response = await fetch(localBlogIndexUrl, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Local blog index unavailable");
  }

  const files = await response.json();
  const posts = await Promise.all(
    files.map(async (file) => normalizePost(file, await fetchMarkdown(file))),
  );

  return posts.sort((a, b) => (b.date || b.name).localeCompare(a.date || a.name));
}

async function loadPostsFromGithubApi() {
  const response = await fetch(blogApiUrl, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("GitHub API unavailable");
  }

  const files = (await response.json())
      .filter((file) => file.type === "file" && /\.md$/i.test(file.name) && file.name.toLowerCase() !== "readme.md")
      .sort((a, b) => b.name.localeCompare(a.name));

  const posts = await Promise.all(
    files.map(async (file) => normalizePost(file, await fetchMarkdown(file))),
  );

  return posts.sort((a, b) => (b.date || b.name).localeCompare(a.date || a.name));
}

async function loadBlogPosts() {
  try {
    try {
      loadedPosts = await loadPostsFromIndex();
    } catch {
      loadedPosts = await loadPostsFromGithubApi();
    }

    renderTagFilters(loadedPosts);
    renderPostList(loadedPosts);

    if (!loadedPosts.length) {
      document.querySelector(".list-tools")?.classList.add("is-empty");
    }
    blogSearch?.addEventListener("input", applyFilters);

    const selected = new URLSearchParams(window.location.search).get("post");
    if (selected) {
      const selectedIndex = loadedPosts.findIndex((post) => post.name === selected);
      if (selectedIndex >= 0) {
        openPost(selectedIndex);
      }
    }
  } catch (error) {
    blogCount.textContent = "Offline";
    if (blogSidebarCount) {
      blogSidebarCount.textContent = "Offline";
    }
    blogList.innerHTML = `<div class="empty">暂时没有读取到笔记。<br>错误：${escapeHtml(error.message)}</div>`;
  }
}

function formatPostDate(value) {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString("en", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

loadBlogPosts();
