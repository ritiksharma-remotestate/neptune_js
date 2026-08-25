const profile = document.querySelector(".profile");
const dropdown = document.querySelector(".profile-dropdown");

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

addDocument.addEventListener("click", function () {
  modal.showModal();
});

closeModal.addEventListener("click", function () {
  modal.close();
});


documentForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = document.getElementById("document-name").value;
  const type = document.getElementById("document-type").value;
  const description =
    document.getElementById("document-description").value;

  const row = document.createElement("tr");

  row.innerHTML = `
    <td>
      <span class="cell-flex">
        <input class="check-box" type="checkbox" />
        <span class="icon-spacer"></span>
        <b class="document-title">${name}</b>
      </span>
    </td>

    <td>
      <span class="status sign">${type}</span>
    </td>

    <td class="modified-date">
      <span>${description}</span>
    </td>

    <td>
      <span class="action-buttons">
        <button class="btn">Sign now</button>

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

  modal.close();
  documentForm.reset();
});


const deleteAll = document.getElementById("delete-document");

deleteAll.addEventListener("click", () => {
  const selectedDocuments = document.querySelectorAll(
    ".check-box:checked"
  );

  if (selectedDocuments.length === 0) {
    alert("Please select at least one document");
    return;
  }

  selectedDocuments.forEach((checkbox) => {
    checkbox.closest("tr").remove();
  });
});

tableBody.addEventListener("click", function (e) {

  if (e.target.matches(".dots")) {
    const row = e.target.closest("tr");
    const dropdown = row.querySelector(".more-dropdown");

    dropdown.style.display =
      dropdown.style.display === "block" ? "none" : "block";

    return;
  }


  if (e.target.matches(".delete-document")) {
    e.preventDefault();

    const row = e.target.closest("tr");

    if (confirm("Are you sure you want to delete this document?")) {
      row.remove();
    }

    return;
  }


  if (e.target.matches(".edit-document")) {
    e.preventDefault();

    const row = e.target.closest("tr");

    const documentName = row.querySelector(".document-title");
    const status = row.querySelector(".status");

    const newName = prompt(
      "Enter new document name:",
      documentName.textContent.trim()
    );

    if (newName !== null && newName.trim() !== "") {
      documentName.textContent = newName.trim();
    }

    const newStatus = prompt(
      "Enter status:",
      status.textContent.trim()
    );

    if (newStatus !== null && newStatus.trim() !== "") {

      const cleanStatus = newStatus.trim();

      status.textContent = cleanStatus;

      status.classList.remove(
        "sign",
        "pending",
        "complete"
      );

      if (cleanStatus === "Needs Signing") {
        status.classList.add("sign");
      } else if (cleanStatus === "Pending") {
        status.classList.add("pending");
      } else if (cleanStatus === "Completed") {
        status.classList.add("complete");
      }
    }
  }
});
