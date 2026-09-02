type DocumentData = {
  id: number;
  name: string;
  type: string;
  description: string;
};
const Status = {
  SIGNING: "needs signing",
  PENDING: "pending",
  COMPLETED: "completed",
};

const profile: HTMLElement | null = document.querySelector(".profile");
const dropdown: HTMLElement | null =
  document.querySelector(".profile-dropdown");
const logout: HTMLElement | null = document.getElementById("logout");

const storedDocuments = localStorage.getItem("documents");
const check = document.getElementById("select-all") as HTMLInputElement;
const addDocument = document.getElementById(
  "add-document",
) as HTMLButtonElement;
const modal: HTMLDialogElement | null = document.getElementById(
  "document-modal",
) as HTMLDialogElement;
const closeModal = document.getElementById("close-modal") as HTMLButtonElement;
const documentForm = document.getElementById(
  "document-form",
) as HTMLFormElement;
const tableBody = document.getElementById(
  "table-body",
) as HTMLTableSectionElement;

let documents: DocumentData[] = storedDocuments
  ? JSON.parse(storedDocuments)
  : [];

logout?.addEventListener("click", () => {
  window.location.href = "./login.html";
});

profile?.addEventListener("click", () => {
  if (dropdown) {
    dropdown.style.display =
      dropdown.style.display === "block" ? "none" : "block";
  }
});

check.addEventListener("change", function () {
  const checkboxes = Array.from(
    document.querySelectorAll<HTMLInputElement>(".check-box"),
  );

  checkboxes.map((checkbox) => {
    checkbox.checked = this.checked;
    return checkbox;
  });
});

addDocument.addEventListener("click", () => {
  modal?.showModal();
});

closeModal.addEventListener("click", () => {
  modal?.close();
});

function createRow(doc: DocumentData): void {
  const row = document.createElement("tr");

  row.dataset.id = String(doc.id);

  row.innerHTML = `
    <td>
      <span class="cell-flex">
        <input class="check-box" type="checkbox" />
        <span class="icon-spacer"></span>
        <b class="document-title">${doc.name}</b>
      </span>
    </td>

    <td>
      <span class="status ${getStatusClass(doc.type)}">
        ${doc.type}
      </span>
      ${getPendingInfo(doc.type)}
    </td>

    <td class="modified-date">
      ${doc.description}
    </td>

    <td>
      <span class="action-buttons">
        <button class="btn">${getButtonText(doc.type)}</button>

        <img
          class="dots"
          src="./assets/vertical_dots.svg"
          alt="More options"
        />

        <div class="more-dropdown">
          <a href="#" class="edit-document">Edit</a>
          <a href="#" class="delete-document">Delete</a>
        </div>
      </span>
    </td>
  `;

  tableBody.appendChild(row);
}

function getStatusClass(status: string): string {
  const normalizedStatus = status?.trim().toLowerCase();

  if (normalizedStatus === Status.SIGNING) {
    return "sign";
  }

  if (normalizedStatus === Status.PENDING) {
    return "pending";
  }

  if (normalizedStatus === Status.COMPLETED) {
    return "complete";
  }

  return "";
}

function loadDocuments(): void {
  documents.forEach((doc) => {
    createRow(doc);
  });
}

loadDocuments();

documentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const nameInput = document.getElementById(
    "document-name",
  ) as HTMLInputElement;

  const name = nameInput.value.trim();

  if (name === "") {
    alert("Please type valid document name");
    return;
  }

  const typeInput = document.getElementById(
    "document-type",
  ) as HTMLSelectElement;

  const type = typeInput.value;

  const now = Date.now();

  const newDocument: DocumentData = {
    id: now,
    name: name,
    type: type,
    description: formatDateTime(now),
  };

  documents.push(newDocument);

  localStorage.setItem("documents", JSON.stringify(documents));

  createRow(newDocument);

  modal.close();
  documentForm.reset();
});

const deleteAll = document.getElementById(
  "delete-document",
) as HTMLButtonElement;

deleteAll.addEventListener("click", (): void => {
  const selectedDocuments =
    document.querySelectorAll<HTMLInputElement>(".check-box:checked");

  if (selectedDocuments.length === 0) {
    alert("Please select at least one document");
    return;
  }

  if (!confirm("Are you sure you want to delete the selected documents?")) {
    return;
  }

  const rows = Array.from(selectedDocuments).map((checkbox) => {
    const row = checkbox.closest("tr") as HTMLTableRowElement;
    const id = Number(row.dataset.id);

    if (Number.isNaN(id)) return null;

    documents = documents.filter((doc) => doc.id !== id);
    row.remove();

    return row;
  });

  localStorage.setItem("documents", JSON.stringify(documents));

  check.checked = false;
});

const editModal = document.getElementById("edit-modal") as HTMLDialogElement;
const editForm = document.getElementById("edit-form") as HTMLFormElement;
const closeEditModal = document.getElementById(
  "close-edit-modal",
) as HTMLButtonElement;

const editDocumentName = document.getElementById(
  "edit-document-name",
) as HTMLInputElement;
const editDocumentType = document.getElementById(
  "edit-document-type",
) as HTMLSelectElement;

let editingDocumentId: number | null = null;

tableBody.addEventListener("click", (e): void => {
  if (!(e.target instanceof HTMLElement)) {
    return;
  }
  if (e.target.matches(".dots")) {
    const row = e.target.closest("tr") as HTMLTableRowElement;
    const dropdown = row.querySelector(".more-dropdown") as HTMLElement;

    const menus = Array.from(
      document.querySelectorAll<HTMLElement>(".more-dropdown"),
    );

    menus.map((menu) => {
      if (menu !== dropdown) {
        menu.style.display = "none";
      }

      return menu;
    });

    dropdown.style.display =
      dropdown.style.display === "block" ? "none" : "block";

    return;
  }

  if (e.target.matches(".delete-document")) {
    e.preventDefault();

    const row = e.target.closest("tr") as HTMLTableRowElement;
    const id = Number(row.dataset.id);
    if (Number.isNaN(id)) {
      return;
    }

    if (confirm("Are you sure you want to delete this document?")) {
      documents = documents.filter((doc) => doc.id !== id);

      localStorage.setItem("documents", JSON.stringify(documents));

      row.remove();
    }
    return;
  }

  if (e.target.matches(".edit-document")) {
    e.preventDefault();

    const row = e.target.closest("tr") as HTMLTableRowElement;

    const id = Number(row.dataset.id);

    if (Number.isNaN(id)) {
      return;
    }

    editingDocumentId = id;

    const doc = documents.find((doc) => doc.id === editingDocumentId);

    if (!doc) {
      return;
    }

    editDocumentName.value = doc.name;
    editDocumentType.value = doc.type;

    editModal.showModal();

    return;
  }
});

const searchInput = document.querySelector(".search-input") as HTMLInputElement;

searchInput.addEventListener("input", function (): void {
  const searchValue = searchInput.value.toLowerCase().trim();
  const rows = Array.from(
    tableBody.querySelectorAll<HTMLTableRowElement>("tr"),
  );

  const result = rows.map((row) => {
    const documentTitle = row.querySelector(".document-title") as HTMLElement;
    const documentName = documentTitle.textContent?.toLowerCase();

    if (documentName?.includes(searchValue)) {
      row.style.display = "";
    } else {
      row.style.display = "none";
    }

    return row;
  });
});

document.addEventListener("click", (e) => {
  if (!(e.target instanceof HTMLElement)) {
    return;
  }

  if (!e.target.matches(".dots") && !e.target.closest(".more-dropdown")) {
    const value = Array.from(
      document.querySelectorAll<HTMLElement>(".more-dropdown"),
    );

    const result = value.map((dropdown) => {
      dropdown.style.display = "none";
      return dropdown;
    });
  }
});

editForm.addEventListener("submit", (event): void => {
  event.preventDefault();

  const newName: string = editDocumentName.value.trim();
  const newType: string = editDocumentType.value;

  if (!newName || !newType) {
    return;
  }

  const doc = documents.find((document) => document.id === editingDocumentId);

  if (!doc) {
    return;
  }

  doc.name = newName;
  doc.type = newType;

  const modifiedTime = Date.now();
  doc.description = formatDateTime(modifiedTime);

  localStorage.setItem("documents", JSON.stringify(documents));

  const row = tableBody.querySelector(
    `tr[data-id="${editingDocumentId}"]`,
  ) as HTMLTableRowElement;

  if (row) {
    const documentName = row.querySelector(".document-title") as HTMLElement;
    const status = row.querySelector(".status") as HTMLElement;
    const button = row.querySelector(".btn") as HTMLElement;
    const description = row.querySelector(".modified-date") as HTMLElement;
    documentName.textContent = newName;

    status.textContent = newType;
    status.classList.remove("sign", "pending", "complete");
    status.classList.add(getStatusClass(newType));

    button.textContent = getButtonText(newType);
    description.innerHTML = doc.description;
    const existingPendingInfo = row.querySelector(
      ".pending-info",
    ) as HTMLElement | null;
    //  to add pending info====
    if (newType.trim().toLowerCase() === Status.PENDING) {
      if (!existingPendingInfo) {
        status.insertAdjacentHTML("afterend", getPendingInfo(newType));
      }
    } else {
      existingPendingInfo?.remove();
    }
  }

  editModal.close();

  editForm.reset();
  editingDocumentId = null;
});

closeEditModal.addEventListener("click", () => {
  editModal.close();
  editForm.reset();
  editingDocumentId = null;
});

function formatDateTime(timestamp: number): string {
  const date: Date = new Date(timestamp);

  const month: string = String(date.getMonth() + 1).padStart(2, "0");
  const day: string = String(date.getDate()).padStart(2, "0");
  const year: number = date.getFullYear();

  let hours: number = date.getHours();
  const minutes: string = String(date.getMinutes()).padStart(2, "0");

  const ampm: string = hours >= 12 ? "pm" : "am";

  hours = hours % 12;
  hours = hours || 12;

  return `
    <span>${month}/${day}/${year}</span>
    <span>${hours}:${minutes} ${ampm}</span>
  `;
}

function getButtonText(type: string): string {
  if (type === Status.SIGNING) {
    return "Sign now";
  }

  if (type === Status.PENDING) {
    return "Preview";
  }

  if (type === Status.COMPLETED) {
    return "Download PDF";
  }

  return "";
}

function getPendingInfo(type: string): string {
  if (type?.trim().toLowerCase() === Status.PENDING) {
    return `
      <p class="pending-info">
        Waiting for <i class="waiting-person">1 person</i>
      </p>
    `;
  }

  return "";
}

const navLinks = Array.from(
  document.querySelectorAll<HTMLElement>(".nav-bar a"),
);

const res = navLinks.map((link) => {
  link.addEventListener("click", function (e) {
    e.preventDefault();

    navLinks.map((item) => {
      item.classList.remove("active");
      return item;
    });

    this.classList.add("active");
  });

  return link;
});
