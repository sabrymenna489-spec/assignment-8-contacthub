var fullName = document.getElementById("fullName");
var phoneNumber = document.getElementById("phoneNumber");
var emailAddress = document.getElementById("emailAddress");
var address = document.getElementById("address");
var group = document.getElementById("group");
var notes = document.getElementById("notes");
var isFavorite = document.getElementById("isFavorite");
var isEmergency = document.getElementById("isEmergency");
var imageInput = document.getElementById("photoInput");
var rowData = document.getElementById("rowData");
var favoriteList = document.getElementById("favoritesList");
var emergencyList = document.getElementById("emergencyList");
var searchInput = document.getElementById("searchInput")
var addBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");
var totalContacts = document.getElementById("totalContacts");
var favoritesCount = document.getElementById("favoritesCount");
var emergencyCount = document.getElementById("emergencyCount");
var contactsCount = document.getElementById("contactsCount");

var contacts = [];
var editingIndex = -1;
var searchTerm = "";


if (localStorage.getItem("contacts") !== null) {
    contacts = JSON.parse(localStorage.getItem("contacts"));
}

displayContacts();

function addContact() {

    var nameValid = validateName();
    var phoneValid = validatePhone();
    var emailValid = validateEmail();

    if (!nameValid || !phoneValid || !emailValid) {
        return;
    }

    var nameParts = fullName.value.trim().split(/\s+/);

    var initials = nameParts[0][0].toUpperCase();

    if (nameParts.length > 1) {
        initials += nameParts[1][0].toUpperCase();
    }

    var contact = {
        fullName: fullName.value.trim(),
        phoneNumber: phoneNumber.value.trim(),
        emailAddress: emailAddress.value.trim(),
        address: address.value,
        group: group.value,
        notes: notes.value,
        isFavorite: isFavorite.checked,
        isEmergency: isEmergency.checked,
        initials: initials,

        image: imageInput.files[0]
            ? `images/${imageInput.files[0].name}`
            : ""
    };

    contacts.push(contact);

    localStorage.setItem("contacts", JSON.stringify(contacts));

    clear();

    displayContacts();

    Swal.fire({
        title: "Good job!",
        text: "Contact added successfully!",
        icon: "success"
    });
}
function clear() {

    fullName.value = "";
    phoneNumber.value = "";
    emailAddress.value = "";
    address.value = "";
    group.value = "";
    notes.value = "";

    isFavorite.checked = false;
    isEmergency.checked = false;

    imageInput.value = "";

    fullName.classList.remove("is-valid", "is-invalid");
    phoneNumber.classList.remove("is-valid", "is-invalid");
    emailAddress.classList.remove("is-valid", "is-invalid");
}

function prepareAddContact() {

    editingIndex = -1;

    clear();

    addBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");
}
function displayContacts() {

    var cartona = "";

    var displayList = contacts.filter(function(contact) {

        return contact.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            contact.phoneNumber.includes(searchTerm) ||
            (contact.emailAddress || "").toLowerCase().includes(searchTerm.toLowerCase());

    });

    for (var i = 0; i < displayList.length; i++) {

        var index = contacts.indexOf(displayList[i]);

        cartona += `
        <div class="col-md-6">

            <div class="contact-card">

                <div class="contact-header">

                    <div class="contact-avatar bg-danger">

                        ${displayList[i].image
                            ? `<img src="${displayList[i].image}" alt="Avatar" />`
                            : `<span class="avatar-initials">${displayList[i].initials}</span>`
                        }

                    </div>

                    <div class="contact-info">
                        <h4>${displayList[i].fullName}</h4>
                    </div>

                </div>

                <div class="contact-details">

                    <div class="contact-detail phone">
                        <i class="fas fa-phone"></i>
                        <span>${displayList[i].phoneNumber}</span>
                    </div>

                    <div class="contact-detail email">
                        <i class="fas fa-envelope"></i>
                        <span>${displayList[i].emailAddress || ""}</span>
                    </div>

                    <div class="contact-detail address">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>${displayList[i].address || ""}</span>
                    </div>

                </div>

                <div class="contact-tags">
                    <span class="tag ${displayList[i].group}">
                        ${displayList[i].group}
                    </span>
                </div>

                <div class="contact-actions">

                    <button
                        class="contact-action call"
                        title="Call"
                        onclick="window.location.href='tel:${displayList[i].phoneNumber}'">
                        <i class="fas fa-phone"></i>
                    </button>

                    <button
                        class="contact-action email"
                        title="Email"
                        onclick="window.location.href='mailto:${displayList[i].emailAddress || ""}'">
                        <i class="fas fa-envelope"></i>
                    </button>

                    <button
                        onclick="toggleFavorite(${index})"
                        class="contact-action favorite ${displayList[i].isFavorite ? "active" : ""}"
                        title="Favorite">

                        <i class="${displayList[i].isFavorite ? "fas" : "far"} fa-star"></i>

                    </button>

                    <button
                        onclick="toggleEmergency(${index})"
                        class="contact-action emergency ${displayList[i].isEmergency ? "active" : ""}"
                        title="Emergency">

                        <i class="${displayList[i].isEmergency ? "fas" : "far"} fa-heart"></i>

                    </button>

                    <button
                        onclick="editContact(${index})"
                        data-bs-toggle="modal"
                        data-bs-target="#addContactModal"
                        class="contact-action"
                        title="Edit">

                        <i class="fas fa-edit"></i>

                    </button>

                    <button
                        onclick="deleteContact(${index})"
                        class="contact-action delete"
                        title="Delete">

                        <i class="fas fa-trash"></i>

                    </button>

                </div>

            </div>

        </div>
        `;
    }

    if (displayList.length === 0) {
        cartona = `
            <div class="col-12">
                <p class=" text-center">
                    No contacts found
                </p>
            </div>
        `;
    }

    rowData.innerHTML = cartona;

    displayFavorites();
    displayEmergency();
    updateDashboardCounters();
}

function deleteContact(i) {

    Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {

        if (result.isConfirmed) {

            contacts.splice(i, 1);

            localStorage.setItem("contacts", JSON.stringify(contacts));

            displayContacts();

            Swal.fire({
                title: "Deleted!",
                text: "Contact has been deleted.",
                icon: "success"
            });

        }

    });

}

function displayFavorites() {

    var cartona = "";

    for (var i = 0; i < contacts.length; i++) {

        if (contacts[i].isFavorite == true) {

            cartona += `
                <div class="sidebar-contact-card">
                    <div class="sidebar-contact-avatar">
                        ${contacts[i].initials}
                    </div>

                    <div class="sidebar-contact-info">
                        <h5>${contacts[i].fullName}</h5>
                        <p>${contacts[i].phoneNumber}</p>
                    </div>

                    <button
                        class="sidebar-call-btn favorites-call"
                        onclick="window.location.href='tel:${contacts[i].phoneNumber}'">
                        <i class="fas fa-phone"></i>
                    </button>
                </div>
            `;
        }
    }

    favoriteList.innerHTML = cartona;
}

function displayEmergency() {

    var cartona = "";

    for (var i = 0; i < contacts.length; i++) {

        if (contacts[i].isEmergency == true) {

            cartona += `
                <div class="sidebar-contact-card">
                    <div class="sidebar-contact-avatar">
                        ${contacts[i].initials}
                    </div>

                    <div class="sidebar-contact-info">
                        <h5>${contacts[i].fullName}</h5>
                        <p>${contacts[i].phoneNumber}</p>
                    </div>

                    <button
                        class="sidebar-call-btn"
                        onclick="window.location.href='tel:${contacts[i].phoneNumber}'">
                        <i class="fas fa-phone"></i>
                    </button>
                </div>
            `;
        }
    }

    emergencyList.innerHTML = cartona;
}
function toggleFavorite(i) {

    contacts[i].isFavorite = !contacts[i].isFavorite;

    localStorage.setItem("contacts", JSON.stringify(contacts));

    displayContacts();
}
function toggleEmergency(i) {

    contacts[i].isEmergency = !contacts[i].isEmergency;

    localStorage.setItem("contacts", JSON.stringify(contacts));

    displayContacts();
}

function searchContacts(term) {

    searchTerm = term;

    displayContacts();
}

function editContact(i) {

    editingIndex = i;

    clear();

    fullName.value = contacts[i].fullName;
    phoneNumber.value = contacts[i].phoneNumber;
    emailAddress.value = contacts[i].emailAddress || "";
    address.value = contacts[i].address || "";
    group.value = contacts[i].group || "";
    notes.value = contacts[i].notes || "";

    isFavorite.checked = contacts[i].isFavorite;
    isEmergency.checked = contacts[i].isEmergency;

    addBtn.classList.add("d-none");
    updateBtn.classList.remove("d-none");
}




function update() {

    var nameValid = validateName();
    var phoneValid = validatePhone();
    var emailValid = validateEmail();

    if (!nameValid || !phoneValid || !emailValid) {
        return;
    }

    var nameParts = fullName.value.trim().split(/\s+/);

    var initials = nameParts[0][0].toUpperCase();

    if (nameParts.length > 1) {
        initials += nameParts[1][0].toUpperCase();
    }

    var contact = {
        fullName: fullName.value.trim(),
        phoneNumber: phoneNumber.value.trim(),
        emailAddress: emailAddress.value.trim(),
        address: address.value,
        group: group.value,
        notes: notes.value,
        isFavorite: isFavorite.checked,
        isEmergency: isEmergency.checked,
        initials: initials,

        image: imageInput.files[0]
            ? `images/${imageInput.files[0].name}`
            : contacts[editingIndex].image
    };

    contacts.splice(editingIndex, 1, contact);

    localStorage.setItem("contacts", JSON.stringify(contacts));

    displayContacts();

    clear();

    editingIndex = -1;

    addBtn.classList.remove("d-none");
    updateBtn.classList.add("d-none");

    Swal.fire({
        title: "Updated!",
        text: "Contact updated successfully!",
        icon: "success"
    });
}


// Validationnnnnn


function validateName() {

    var nameRegex = /^(?=.*[a-zA-Z\u0600-\u06FF])[a-zA-Z\u0600-\u06FF ]{2,50}$/;

    if (nameRegex.test(fullName.value.trim())) {

        fullName.classList.add("is-valid");
        fullName.classList.remove("is-invalid");

        return true;

    } else {

        fullName.classList.add("is-invalid");
        fullName.classList.remove("is-valid");

        return false;
    }
}

function validatePhone() {

    var phoneRegex = /^01[0125][0-9]{8}$/;

    if (phoneRegex.test(phoneNumber.value.trim())) {

        phoneNumber.classList.add("is-valid");
        phoneNumber.classList.remove("is-invalid");

        return true;

    } else {

        phoneNumber.classList.add("is-invalid");
        phoneNumber.classList.remove("is-valid");

        return false;
    }
}

function validateEmail() {

    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (emailAddress.value.trim() === "") {

        emailAddress.classList.remove("is-valid");
        emailAddress.classList.remove("is-invalid");

        return true;
    }

    if (emailRegex.test(emailAddress.value.trim())) {

        emailAddress.classList.add("is-valid");
        emailAddress.classList.remove("is-invalid");

        return true;

    } else {

        emailAddress.classList.add("is-invalid");
        emailAddress.classList.remove("is-valid");

        return false;
    }
}



function updateDashboardCounters() {

    totalContacts.innerHTML = contacts.length;

    favoritesCount.innerHTML = contacts.filter(function(contact) {
        return contact.isFavorite == true;
    }).length;

    emergencyCount.innerHTML = contacts.filter(function(contact) {
        return contact.isEmergency == true;
    }).length;

    contactsCount.innerHTML = contacts.length;
}
