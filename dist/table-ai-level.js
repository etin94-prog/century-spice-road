const tableAI = (() => {
  const levels = ["Easy", "Medium", "Hard", "Hell"];
  function attach(parent, id, label = "AI 난이도") {
    const key = "table-ai-v1:" + id,
      select = document.createElement("select"),
      field = document.createElement("label");
    field.append(label + " ", select);
    levels.forEach((l) => select.add(new Option(l, l)));
    let saved;
    try {
      saved = localStorage.getItem(key);
    } catch {}
    select.value = levels.includes(saved) ? saved : "Medium";
    select.onchange = () => {
      try {
        localStorage.setItem(key, select.value);
      } catch {}
    };
    const form = parent.querySelector(":scope > form[method=dialog]");
    parent.insertBefore(field, form);
    return select;
  }
  return { attach };
})();
