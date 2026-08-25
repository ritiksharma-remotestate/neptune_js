const profile = document.querySelector(".profile");
const dropdown = document.querySelector(".profile-dropdown");

const logout = document.getElementById("logout");

logout.addEventListener("click", () => {
  window.location.href = "./login.html";
});

profile.addEventListener("click", () => {
  dropdown.style.display =
    dropdown.style.display === "block" ? "none" : "block";
});

const check = document.getElementById("select-all");

check.addEventListener("change", function () {
  document.querySelectorAll(".check-box").forEach((checkbox) => {
    checkbox.checked = this.checked;
  });
});

const addDocument = document.getElementById("add-document");
const modal = document.getElementById("document-modal");
const closeModal = document.getElementById("close-modal");
const documentForm = document.getElementById("document-form");
const tableBody = document.getElementById("table-body");

let documents = JSON.parse(localStorage.getItem("documents")) || [];

addDocument.addEventListener("click", () => {
  modal.showModal();
});

closeModal.addEventListener("click", () => {
  modal.close();
});

function createRow(doc) {
  const row = document.createElement("tr");

  row.dataset.id = doc.id;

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

function getStatusClass(status) {
  const normalizedStatus = status?.trim().toLowerCase();

  if (normalizedStatus === "needs signing") {
    return "sign";
  }

  if (normalizedStatus === "pending") {
    return "pending";
  }

  if (normalizedStatus === "completed") {
    return "complete";
  }

  return "";
}

function loadDocuments() {
  documents.forEach((document) => {
    createRow(document);
  });
}

loadDocuments();

documentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("document-name").value.trim();
  const type = document.getElementById("document-type").value;

  const now = Date.now();

  const newDocument = {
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

const deleteAll = document.getElementById("delete-document");

deleteAll.addEventListener("click", () => {
  const selectedDocuments = document.querySelectorAll(".check-box:checked");

  if (selectedDocuments.length === 0) {
    alert("Please select at least one document");
    return;
  }

  if (!confirm("Are you sure you want to delete the selected documents?")) {
    return;
  }

  selectedDocuments.forEach((checkbox) => {
    const row = checkbox.closest("tr");
    const id = Number(row.dataset.id);

    documents = documents.filter((doc) => doc.id !== id);

    row.remove();
  });

  localStorage.setItem("documents", JSON.stringify(documents));

  check.checked = false;
});

const editModal = document.getElementById("edit-modal");
const editForm = document.getElementById("edit-form");
const closeEditModal = document.getElementById("close-edit-modal");

const editDocumentName = document.getElementById("edit-document-name");
const editDocumentType = document.getElementById("edit-document-type");
const now = Date.now();
const editDocumentDescription = formatDateTime(now);
let editingDocumentId = null;

tableBody.addEventListener("click", (e) => {
  if (e.target.matches(".dots")) {
    const row = e.target.closest("tr");
    const dropdown = row.querySelector(".more-dropdown");

    document.querySelectorAll(".more-dropdown").forEach((menu) => {
      if (menu !== dropdown) {
        menu.style.display = "none";
      }
    });

    dropdown.style.display =
      dropdown.style.display === "block" ? "none" : "block";

    return;
  }

  if (e.target.matches(".delete-document")) {
    e.preventDefault();

    const row = e.target.closest("tr");
    const id = Number(row.dataset.id);

    if (confirm("Are you sure you want to delete this document?")) {
      documents = documents.filter((doc) => doc.id !== id);

      localStorage.setItem("documents", JSON.stringify(documents));

      row.remove();
    }

    return;
  }

  if (e.target.matches(".edit-document")) {
    e.preventDefault();

    const row = e.target.closest("tr");

    editingDocumentId = Number(row.dataset.id);

    const doc = documents.find((doc) => doc.id === editingDocumentId);

    if (!doc) {
      return;
    }

    editDocumentName.value = doc.name;
    editDocumentType.value = doc.type;
    editDocumentDescription.value = doc.description;

    editModal.showModal();

    return;
  }
});

const searchInput = document.querySelector(".search-input");

searchInput.addEventListener("input", function () {
  const searchValue = this.value.toLowerCase().trim();

  const rows = tableBody.querySelectorAll("tr");

  rows.forEach((row) => {
    const documentName = row
      .querySelector(".document-title")
      .textContent.toLowerCase();

    if (documentName.includes(searchValue)) {
      row.style.display = "";
    } else {
      row.style.display = "none";
    }
  });
});

document.addEventListener("click", (e) => {
  if (!e.target.matches(".dots") && !e.target.closest(".more-dropdown")) {
    document.querySelectorAll(".more-dropdown").forEach((dropdown) => {
      dropdown.style.display = "none";
    });
  }
});

editForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const newName = editDocumentName.value.trim();
  const newType = editDocumentType.value;
  const newDescription = editDocumentDescription.value.trim();

  if (!newName || !newType) {
    return;
  }

  const doc = documents.find((document) => document.id === editingDocumentId);

  if (!doc) {
    return;
  }

  doc.name = newName;
  doc.type = newType;
  doc.description = newDescription;

  localStorage.setItem("documents", JSON.stringify(documents));

  const row = tableBody.querySelector(`tr[data-id="${editingDocumentId}"]`);

  if (row) {
    const documentName = row.querySelector(".document-title");
    const status = row.querySelector(".status");
    const description = row.querySelector(".modified-date");
    const button = row.querySelector(".btn");

    documentName.textContent = newName;

    // Update status
    status.textContent = newType;
    status.classList.remove("sign", "pending", "complete");
    status.classList.add(getStatusClass(newType));

    // Update button
    button.textContent = getButtonText(newType);

    const existingPendingInfo = row.querySelector(".pending-info");

    if (newType === "Pending") {
      if (!existingPendingInfo) {
        status.insertAdjacentHTML("afterend", getPendingInfo(newType));
      }
    } else {
      existingPendingInfo?.remove();
    }

    description.innerHTML = newDescription;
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
function formatDateTime(timestamp) {
  const date = new Date(timestamp);

  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");

  const ampm = hours >= 12 ? "pm" : "am";

  hours = hours % 12;
  hours = hours || 12;

  return `
    <span>${month}/${day}/${year}</span>
    <span>${hours}:${minutes} ${ampm}</span>
  `;
}

function getButtonText(type) {
  if (type === "Needs Signing") {
    return "Sign now";
  }

  if (type === "Pending") {
    return "Preview";
  }

  if (type === "Completed") {
    return "Download PDF";
  }

  return "";
}
function getPendingInfo(type) {
  if (type?.trim().toLowerCase() === "pending") {
    return `
      <p class="pending-info">
        Waiting for <i class="waiting-person">1 person</i>
      </p>
    `;
  }

  return "";
}

const navLinks = document.querySelectorAll(".nav-bar a");

navLinks.forEach((link) => {
  link.addEventListener("click", function (e) {
    e.preventDefault();

    navLinks.forEach((item) => {
      item.classList.remove("active");
    });

    this.classList.add("active");
  });
});
