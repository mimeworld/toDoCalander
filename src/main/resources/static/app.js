const calendarGrid = document.querySelector("#calendarGrid");
const monthLabel = document.querySelector("#monthLabel");
const prevMonthButton = document.querySelector("#prevMonth");
const nextMonthButton = document.querySelector("#nextMonth");
const openMonthPickerButton = document.querySelector("#openMonthPicker");
const openAddEventButton = document.querySelector("#openAddEvent");
const openGroupManagerButton = document.querySelector("#openGroupManager");
const calendarTab = document.querySelector("#calendarTab");
const listTab = document.querySelector("#listTab");
const calendarView = document.querySelector("#calendarView");
const listView = document.querySelector("#listView");
const todoList = document.querySelector("#todoList");
const syncStatus = document.querySelector("#syncStatus");
const eventDialog = document.querySelector("#eventDialog");
const eventForm = document.querySelector("#eventForm");
const closeDialogButton = document.querySelector("#closeDialog");
const cancelDialogButton = document.querySelector("#cancelDialog");
const eventTitleInput = document.querySelector("#eventTitle");
const eventTitleHint = document.querySelector("#eventTitleHint");
const eventDateInput = document.querySelector("#eventDate");
const eventGroupInput = document.querySelector("#eventGroup");
const eventTimeInput = document.querySelector("#eventTime");
const eventDetailsInput = document.querySelector("#eventDetails");
const eventDialogTitle = eventDialog.querySelector("h3");
const eventSubmitButton = eventForm.querySelector('button[type="submit"]');
const groupDialog = document.querySelector("#groupDialog");
const groupForm = document.querySelector("#groupForm");
const groupList = document.querySelector("#groupList");
const groupNameInput = document.querySelector("#groupName");
const groupNameHint = document.querySelector("#groupNameHint");
const closeGroupDialogButton = document.querySelector("#closeGroupDialog");
const monthDialog = document.querySelector("#monthDialog");
const monthForm = document.querySelector("#monthForm");
const jumpYearInput = document.querySelector("#jumpYear");
const jumpMonthInput = document.querySelector("#jumpMonth");
const closeMonthDialogButton = document.querySelector("#closeMonthDialog");
const cancelMonthDialogButton = document.querySelector("#cancelMonthDialog");
const eventTooltip = document.querySelector("#eventTooltip");

const apiUrl = "/api/events";
const groupStorageKey = "monthly-planner-groups";
const maxEventNameLength = 50;
const maxGroupNameLength = 20;
const defaultGroups = [
  { id: "work", name: "업무", color: "#2563eb" },
  { id: "personal", name: "개인", color: "#0ea5e9" },
  { id: "family", name: "가족", color: "#14b8a6" },
  { id: "health", name: "건강", color: "#22c55e" },
  { id: "other", name: "기타", color: "#64748b" }
];

const formatter = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long"
});

let visibleDate = new Date();
let events = [];
let groups = loadGroups();
let editingEventId = null;

function loadGroups() {
  try {
    const savedGroups = JSON.parse(localStorage.getItem(groupStorageKey));
    if (Array.isArray(savedGroups) && savedGroups.length > 0) {
      return savedGroups;
    }
  } catch {
    return [...defaultGroups];
  }
  return [...defaultGroups];
}

function saveGroups() {
  localStorage.setItem(groupStorageKey, JSON.stringify(groups));
}

function getFallbackGroup() {
  return groups[0] || defaultGroups[0];
}

function getEventGroup(event) {
  return groups.find((group) => group.name === event.group) || getFallbackGroup();
}

function normalizeEvent(row) {
  return {
    id: row.id,
    title: row.name,
    date: row.plan_date,
    time: row.plan_time?.slice(0, 5) || "",
    group: row.group_name,
    details: row.description || ""
  };
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "요청을 처리하지 못했습니다.");
  }
  if (response.status === 204) return null;
  return response.json();
}

async function loadEvents() {
  try {
    syncStatus.textContent = "DB에서 일정을 불러오는 중입니다.";
    const rows = await requestJson(apiUrl);
    events = rows.map(normalizeEvent);
    syncStatus.textContent = "";
  } catch (error) {
    events = [];
    syncStatus.textContent = "서버 또는 MySQL 연결을 확인해주세요.";
  }
  renderAll();
}

async function createEvent(payload) {
  const saved = await requestJson(apiUrl, {
    method: "POST",
    body: JSON.stringify(payload)
  });
  events.push(normalizeEvent(saved));
}

async function updateEventGroup(event, groupName) {
  const saved = await requestJson(`${apiUrl}/${event.id}`, {
    method: "PUT",
    body: JSON.stringify({
      name: event.title,
      plan_date: event.date,
      plan_time: event.time,
      group_name: groupName,
      description: event.details
    })
  });
  return normalizeEvent(saved);
}

async function updateEvent(id, payload) {
  const saved = await requestJson(`${apiUrl}/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload)
  });
  const updated = normalizeEvent(saved);
  events = events.map((event) => (event.id === id ? updated : event));
  return updated;
}

async function removeEvent(id) {
  await requestJson(`${apiUrl}/${id}`, {
    method: "DELETE"
  });
  events = events.filter((event) => event.id !== id);
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateTime(event) {
  return `${event.date} ${event.time}`;
}

function renderAll() {
  renderGroupOptions();
  renderCalendar();
  renderTodoList();
}

function renderCalendar() {
  calendarGrid.innerHTML = "";
  monthLabel.textContent = formatter.format(visibleDate);

  const year = visibleDate.getFullYear();
  const month = visibleDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startDate = new Date(year, month, 1 - firstDay.getDay());
  const todayKey = toDateKey(new Date());

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);
    const dateKey = toDateKey(date);
    const dayEvents = events
      .filter((event) => event.date === dateKey)
      .sort((a, b) => a.time.localeCompare(b.time));

    const cell = document.createElement("article");
    cell.className = "day-cell";
    if (date.getMonth() !== month) cell.classList.add("is-muted");
    if (dateKey === todayKey) cell.classList.add("is-today");
    cell.dataset.date = dateKey;

    const dayNumber = document.createElement("span");
    dayNumber.className = "day-number";
    dayNumber.textContent = date.getDate();
    cell.append(dayNumber);

    const list = document.createElement("div");
    list.className = "event-list";
    dayEvents.forEach((event) => {
      list.append(createEventElement(event));
    });

    cell.append(list);
    calendarGrid.append(cell);
  }
}

function createEventElement(event) {
  const group = getEventGroup(event);
  const item = document.createElement("div");
  item.className = "event-item";
  item.style.setProperty("--event-color", group.color);

  const copy = document.createElement("div");
  copy.className = "event-copy";

  const time = document.createElement("span");
  time.className = "event-time";
  time.textContent = event.time;

  const title = document.createElement("span");
  title.className = "event-title";
  title.textContent = event.title;

  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-button";
  deleteButton.type = "button";
  deleteButton.textContent = "×";
  deleteButton.setAttribute("aria-label", `${event.title} 삭제`);
  deleteButton.addEventListener("click", async () => {
    await deleteEvent(event.id);
  });

  item.tabIndex = 0;
  item.setAttribute("role", "button");
  item.setAttribute("aria-label", `${event.title} 일정 수정`);
  item.addEventListener("click", (clickEvent) => {
    if (!clickEvent.target.closest("button")) openEditDialog(event);
  });
  item.addEventListener("keydown", (keyEvent) => {
    if (keyEvent.key === "Enter" || keyEvent.key === " ") {
      keyEvent.preventDefault();
      openEditDialog(event);
    }
  });

  item.addEventListener("mouseenter", () => showTooltip(event, item));
  item.addEventListener("mousemove", () => positionTooltip(item));
  item.addEventListener("mouseleave", hideTooltip);

  copy.append(time, title);
  item.append(copy, deleteButton);
  return item;
}

function renderTodoList() {
  todoList.innerHTML = "";
  const sortedEvents = [...events].sort((a, b) => {
    const dateCompare = a.date.localeCompare(b.date);
    if (dateCompare !== 0) return dateCompare;
    return a.time.localeCompare(b.time);
  });

  if (sortedEvents.length === 0) {
    const empty = document.createElement("p");
    empty.className = "todo-empty";
    empty.textContent = "등록된 일정이 없습니다.";
    todoList.append(empty);
    return;
  }

  sortedEvents.forEach((event) => {
    const group = getEventGroup(event);
    const item = document.createElement("article");
    item.className = "todo-item";
    item.style.setProperty("--event-color", group.color);

    const date = document.createElement("span");
    date.className = "todo-date";
    date.textContent = event.date;

    const time = document.createElement("span");
    time.className = "todo-time";
    time.textContent = event.time;

    const main = document.createElement("div");
    main.className = "todo-main";

    const titleRow = document.createElement("div");
    titleRow.className = "todo-title-row";

    const title = document.createElement("span");
    title.className = "todo-title";
    title.textContent = event.title;

    const groupBadge = document.createElement("span");
    groupBadge.className = "todo-group";
    groupBadge.textContent = group.name;

    const description = document.createElement("p");
    description.className = "todo-description";
    description.textContent = event.details || "상세정보 없음";

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `${event.title} 삭제`);
    deleteButton.addEventListener("click", async () => {
      await deleteEvent(event.id);
    });

    const editButton = document.createElement("button");
    editButton.className = "edit-button";
    editButton.type = "button";
    editButton.textContent = "✎";
    editButton.setAttribute("aria-label", `${event.title} 수정`);
    editButton.addEventListener("click", () => openEditDialog(event));

    const actions = document.createElement("div");
    actions.className = "todo-actions";
    actions.append(editButton, deleteButton);

    titleRow.append(title, groupBadge);
    main.append(titleRow, description);
    item.append(date, time, main, actions);
    todoList.append(item);
  });
}

function showTooltip(event, target) {
  const group = getEventGroup(event);
  eventTooltip.innerHTML = `
    <strong>${escapeHtml(event.title)}</strong>
    <dl>
      <dt>일시</dt>
      <dd>${escapeHtml(formatDateTime(event))}</dd>
      <dt>그룹</dt>
      <dd>${escapeHtml(group.name)}</dd>
      <dt>상세</dt>
      <dd>${escapeHtml(event.details || "상세정보 없음")}</dd>
    </dl>
  `;
  eventTooltip.classList.add("is-visible");
  positionTooltip(target);
}

function positionTooltip(target) {
  const rect = target.getBoundingClientRect();
  const tooltipRect = eventTooltip.getBoundingClientRect();
  let left = rect.left + rect.width / 2 - tooltipRect.width / 2;
  let top = rect.top - tooltipRect.height - 10;

  left = Math.max(12, Math.min(left, window.innerWidth - tooltipRect.width - 12));
  if (top < 12) top = rect.bottom + 10;

  eventTooltip.style.left = `${left}px`;
  eventTooltip.style.top = `${top}px`;
}

function hideTooltip() {
  eventTooltip.classList.remove("is-visible");
}

async function deleteEvent(id) {
  try {
    await removeEvent(id);
    hideTooltip();
    renderAll();
  } catch (error) {
    syncStatus.textContent = "일정을 삭제하지 못했습니다.";
  }
}

function openDialog(dateKey = toDateKey(new Date())) {
  editingEventId = null;
  eventForm.reset();
  renderGroupOptions();
  eventDateInput.value = dateKey;
  eventDialogTitle.textContent = "일정 추가";
  eventSubmitButton.textContent = "저장";
  eventDialog.showModal();
  document.querySelector("#eventTitle").focus();
}

function openEditDialog(event) {
  editingEventId = event.id;
  renderGroupOptions();
  eventTitleInput.value = event.title;
  eventDateInput.value = event.date;
  eventTimeInput.value = event.time;
  eventGroupInput.value = event.group;
  eventDetailsInput.value = event.details;
  eventDialogTitle.textContent = "일정 수정";
  eventSubmitButton.textContent = "수정 저장";
  eventDialog.showModal();
  eventTitleInput.focus();
}

function closeDialog() {
  eventDialog.close();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function createId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function updateLengthHint(input, hint, maxLength, label) {
  const currentLength = input.value.length;
  if (currentLength >= maxLength) {
    hint.textContent = `${label}은 ${maxLength}자 이내로 입력해야 합니다.`;
    hint.classList.add("is-warning");
    return;
  }
  hint.textContent = `${maxLength}자 이내로 입력해주세요.`;
  hint.classList.remove("is-warning");
}

function warnWhenLimitWouldBeExceeded(input, maxLength, label) {
  input.addEventListener("beforeinput", (event) => {
    if (!event.data) return;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    const nextLength = input.value.length - (end - start) + event.data.length;
    if (nextLength > maxLength) {
      event.preventDefault();
      alert(`${label}은 ${maxLength}자 이내로 입력해주세요.`);
    }
  });
}

function renderGroupOptions() {
  const selectedValue = eventGroupInput.value;
  eventGroupInput.innerHTML = "";
  groups.forEach((group) => {
    const option = document.createElement("option");
    option.value = group.name;
    option.textContent = group.name;
    eventGroupInput.append(option);
  });
  if (groups.some((group) => group.name === selectedValue)) {
    eventGroupInput.value = selectedValue;
  }
}

function renderGroupList() {
  groupList.innerHTML = "";
  groups.forEach((group) => {
    const item = document.createElement("div");
    item.className = "group-item";

    const swatch = document.createElement("span");
    swatch.className = "group-swatch";
    swatch.style.setProperty("--group-color", group.color);

    const nameInput = document.createElement("input");
    nameInput.className = "group-name-input";
    nameInput.type = "text";
    nameInput.value = group.name;
    nameInput.maxLength = maxGroupNameLength;
    nameInput.setAttribute("aria-label", `${group.name} 그룹 이름`);

    const colorInput = document.createElement("input");
    colorInput.className = "group-color-input";
    colorInput.type = "color";
    colorInput.value = group.color;
    colorInput.setAttribute("aria-label", `${group.name} 그룹 색상`);

    const saveButton = document.createElement("button");
    saveButton.className = "edit-button";
    saveButton.type = "button";
    saveButton.textContent = "저장";
    saveButton.setAttribute("aria-label", `${group.name} 그룹 변경 저장`);
    saveButton.addEventListener("click", async () => {
      await updateGroup(group.id, nameInput.value, colorInput.value);
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `${group.name} 그룹 삭제`);
    deleteButton.disabled = groups.length === 1;
    deleteButton.addEventListener("click", async () => {
      await deleteGroup(group.id);
    });

    item.append(swatch, nameInput, colorInput, saveButton, deleteButton);
    groupList.append(item);
  });
}

function openGroupDialog() {
  groupForm.reset();
  document.querySelector("#groupColor").value = "#2563eb";
  renderGroupList();
  groupDialog.showModal();
  document.querySelector("#groupName").focus();
}

function closeGroupDialog() {
  groupDialog.close();
}

function addGroup(name, color) {
  const trimmedName = name.trim();
  if (!trimmedName) return;
  if (trimmedName.length > maxGroupNameLength) {
    alert(`그룹 이름은 ${maxGroupNameLength}자 이내로 입력해주세요.`);
    return;
  }
  const hasDuplicate = groups.some(
    (group) => group.name.toLowerCase() === trimmedName.toLowerCase()
  );
  if (hasDuplicate) {
    alert("이미 있는 그룹 이름입니다.");
    return;
  }
  groups.push({
    id: createId(),
    name: trimmedName,
    color
  });
  saveGroups();
  renderGroupList();
  renderGroupOptions();
  groupForm.reset();
  document.querySelector("#groupColor").value = color;
  document.querySelector("#groupName").focus();
}

async function deleteGroup(id) {
  if (groups.length <= 1) return;
  const deletedGroup = groups.find((group) => group.id === id);
  const affectedEvents = events.filter((event) => event.group === deletedGroup?.name);
  if (affectedEvents.length > 0) {
    const confirmed = window.confirm(
      `"${deletedGroup.name}" 그룹에는 ${affectedEvents.length}개의 일정이 있습니다.\n` +
      "그룹을 삭제하면 해당 일정도 모두 삭제됩니다. 계속하시겠습니까?"
    );
    if (!confirmed) return;
  }
  try {
    for (const event of affectedEvents) {
      await removeEvent(event.id);
    }
    groups = groups.filter((group) => group.id !== id);
    saveGroups();
    renderGroupList();
    renderAll();
  } catch (error) {
    syncStatus.textContent = "그룹을 삭제했지만 일정 그룹 변경을 저장하지 못했습니다.";
  }
}

async function updateGroup(id, name, color) {
  const group = groups.find((item) => item.id === id);
  const trimmedName = name.trim();
  if (!group || !trimmedName) return;
  if (trimmedName.length > maxGroupNameLength) {
    alert(`그룹 이름은 ${maxGroupNameLength}자 이내로 입력해주세요.`);
    return;
  }
  const duplicate = groups.some(
    (item) => item.id !== id && item.name.toLowerCase() === trimmedName.toLowerCase()
  );
  if (duplicate) {
    alert("이미 있는 그룹 이름입니다.");
    return;
  }

  const affectedEvents = events.filter((event) => event.group === group.name);
  try {
    const updatedEvents = trimmedName === group.name
      ? []
      : await Promise.all(affectedEvents.map((event) => updateEventGroup(event, trimmedName)));
    if (updatedEvents.length > 0) {
      events = events.map((event) => updatedEvents.find((updated) => updated.id === event.id) || event);
    }
    group.name = trimmedName;
    group.color = color;
    saveGroups();
    renderGroupList();
    renderAll();
    syncStatus.textContent = "";
  } catch (error) {
    syncStatus.textContent = "그룹 이름 변경을 일정에 저장하지 못했습니다.";
  }
}

function openMonthDialog() {
  jumpYearInput.value = visibleDate.getFullYear();
  jumpMonthInput.value = String(visibleDate.getMonth());
  monthDialog.showModal();
  jumpYearInput.focus();
}

function closeMonthDialog() {
  monthDialog.close();
}

function switchView(view) {
  const isCalendar = view === "calendar";
  calendarView.hidden = !isCalendar;
  listView.hidden = isCalendar;
  calendarTab.classList.toggle("is-active", isCalendar);
  listTab.classList.toggle("is-active", !isCalendar);
}

prevMonthButton.addEventListener("click", () => {
  visibleDate = new Date(visibleDate.getFullYear(), visibleDate.getMonth() - 1, 1);
  renderCalendar();
});

nextMonthButton.addEventListener("click", () => {
  visibleDate = new Date(visibleDate.getFullYear(), visibleDate.getMonth() + 1, 1);
  renderCalendar();
});

calendarTab.addEventListener("click", () => switchView("calendar"));
listTab.addEventListener("click", () => switchView("list"));
openAddEventButton.addEventListener("click", () => openDialog());
openGroupManagerButton.addEventListener("click", openGroupDialog);
openMonthPickerButton.addEventListener("click", openMonthDialog);
closeDialogButton.addEventListener("click", closeDialog);
cancelDialogButton.addEventListener("click", closeDialog);
closeGroupDialogButton.addEventListener("click", closeGroupDialog);
closeMonthDialogButton.addEventListener("click", closeMonthDialog);
cancelMonthDialogButton.addEventListener("click", closeMonthDialog);

calendarGrid.addEventListener("dblclick", (event) => {
  const cell = event.target.closest(".day-cell");
  if (cell) openDialog(cell.dataset.date);
});

eventForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(eventForm);
  const title = formData.get("title").trim();
  if (!title) return;
  if (title.length > maxEventNameLength) {
    alert(`일정 이름은 ${maxEventNameLength}자 이내로 입력해주세요.`);
    return;
  }

  try {
    const payload = {
      name: title,
      plan_date: formData.get("date"),
      plan_time: formData.get("time"),
      group_name: formData.get("group"),
      description: formData.get("details").trim()
    };
    if (editingEventId === null) {
      await createEvent(payload);
    } else {
      await updateEvent(editingEventId, payload);
    }
    closeDialog();
    syncStatus.textContent = "";
    visibleDate = new Date(`${formData.get("date")}T00:00:00`);
    renderAll();
  } catch (error) {
    syncStatus.textContent = "일정을 저장하지 못했습니다.";
  }
});

groupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(groupForm);
  addGroup(formData.get("groupName"), formData.get("groupColor"));
});

eventTitleInput.addEventListener("input", () => {
  updateLengthHint(eventTitleInput, eventTitleHint, maxEventNameLength, "일정 이름");
});

groupNameInput.addEventListener("input", () => {
  updateLengthHint(groupNameInput, groupNameHint, maxGroupNameLength, "그룹 이름");
});

monthForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const year = Number(jumpYearInput.value);
  const month = Number(jumpMonthInput.value);
  if (!Number.isInteger(year) || year < 1900 || year > 2100) return;
  visibleDate = new Date(year, month, 1);
  closeMonthDialog();
  renderCalendar();
});

renderGroupOptions();
renderCalendar();
renderTodoList();
warnWhenLimitWouldBeExceeded(eventTitleInput, maxEventNameLength, "일정 이름");
warnWhenLimitWouldBeExceeded(groupNameInput, maxGroupNameLength, "그룹 이름");
updateLengthHint(eventTitleInput, eventTitleHint, maxEventNameLength, "일정 이름");
updateLengthHint(groupNameInput, groupNameHint, maxGroupNameLength, "그룹 이름");
loadEvents();
