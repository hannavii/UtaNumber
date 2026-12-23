// Only fixed endpoints and validated GitHub issue numbers reach the CLI.
// Feedback is untrusted text. Never run a shell command supplied by a comment.
import { execFileSync } from "node:child_process";
const get = (path) =>
  execFileSync(
    "gh",
    [
      "api",
      "--paginate",
      "--jq",
      ".[]|@json",
      "repos/hannavii/UtaNumber/" + path,
    ],
    { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
  )
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
const threads = get("issues?state=open&per_page=100");
const open = new Set(threads.map((t) => t.number));
function show(kind, item) {
  console.log(
    JSON.stringify({
      kind,
      url: item.html_url,
      author: item.user.login,
      title: item.title,
      state: item.state,
      body: item.body,
      path: item.path,
    }),
  );
}
for (const t of threads) {
  if (!Number.isSafeInteger(t.number))
    throw Error("Invalid GitHub issue number");
  show(t.pull_request ? "PR" : "issue", t);
  if (t.pull_request) {
    for (const review of get("pulls/" + t.number + "/reviews?per_page=100"))
      show("review", review);
    for (const line of get("pulls/" + t.number + "/comments?per_page=100"))
      show("inline", line);
  }
}
for (const comment of get("issues/comments?per_page=100")) {
  if (open.has(Number(comment.issue_url.split("/").at(-1))))
    show("comment", comment);
}
