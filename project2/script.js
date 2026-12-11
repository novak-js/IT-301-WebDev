// Services collection for the signed-in user
let collection = null;
let userUID = null;
const logoutButton = document.getElementById('logout');

// Service form inputs
const serviceName = document.getElementById('service_name');
const host = document.getElementById('host');
const ip = document.getElementById('ip');
const port = document.getElementById('port');
const type = document.getElementById('type');
const status = document.getElementById('status');
const notes = document.getElementById('notes');

// Service form and buttons
const serviceForm = document.getElementById('service_form');
const formTitle = document.getElementById('form_title');
const saveButton = document.getElementById('save_button');
const cancelButton = document.getElementById('cancel_button');

// Search form and service list
const searchForm = document.getElementById('search_form');
const searchFilter = document.getElementById('search_filter');
const search = document.getElementById('search');
const loadButton = document.getElementById('load_services');
const serviceList = document.getElementById('service_list');
const feedback = document.getElementById('feedback');
const formFeedback = document.getElementById('form_feedback');

// Temporarily store services and the document ID being edited
let services = [];
let editingId = null;
let loaded = false;

// Read the service form inputs
function readService() {
    return {
        service_name: serviceName.value.trim(),
        host: host.value.trim(),
        ip: ip.value.trim(),
        port: Number(port.value),
        type: type.value,
        status: status.value,
        notes: notes.value.trim()
    };
}

// Validate the service form inputs
function validateService(service) {
    if (service.service_name === "" || service.host === "" ||
        service.ip === "" || port.value === "" ||
        service.type === "" || service.status === "") {
        formFeedback.textContent = "Please complete all required fields.";
        return false;
    }

    // Check the four parts of the IPv4 address
    const octets = service.ip.split('.');
    if (octets.length !== 4) {
        formFeedback.textContent = "Please enter a valid IPv4 address.";
        return false;
    }

    for (const octet of octets) {
        if (!/^\d{1,3}$/.test(octet) || Number(octet) > 255 ||
            (octet.length > 1 && octet.startsWith('0'))) {
            formFeedback.textContent = "Please enter a valid IPv4 address.";
            return false;
        }
    }

    if (!Number.isInteger(service.port) || service.port < 1 || service.port > 65535) {
        formFeedback.textContent = "Please enter a valid port number (1-65535).";
        return false;
    }

    return true;
}

// Reset the form to Add Service mode
function resetForm() {
    serviceForm.reset();
    editingId = null;
    formTitle.textContent = "Add Service";
    saveButton.textContent = "Add Service";
    formFeedback.textContent = "";
    resizeNotes();
}

cancelButton.addEventListener('click', resetForm);

// Add or update a service in Firestore
serviceForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (collection === null || saveButton.disabled) {
        return;
    }

    formFeedback.textContent = "";
    const service = readService();
    if (!validateService(service)) {
        return;
    }

    saveButton.disabled = true;
    cancelButton.disabled = true;
    try {
        if (editingId === null) {
            await collection.add(service);
        } else {
            await collection.doc(editingId).update(service);
        }

        resetForm();
        formFeedback.textContent = "Your service was saved successfully.";
        await loadServices();
    } catch (error) {
        console.error("Firebase error:", error);
        formFeedback.textContent = "Could not save your service.";
    } finally {
        saveButton.disabled = false;
        cancelButton.disabled = false;
    }
});

// Retrieve all services from Firestore
async function loadServices() {
    if (collection === null) {
        return;
    }

    loadButton.disabled = true;
    try {
        const snapshot = await collection.get();
        services = [];

        for (const doc of snapshot.docs) {
            const service = doc.data();
            service.id = doc.id;
            services.push(service);
        }

        loaded = true;
        filterServices();
        updateSummary();
        feedback.textContent = "Services loaded successfully.";
    } catch (error) {
        console.error("Firebase error:", error);
        feedback.textContent = "Could not load services. The list may be out of date.";
    } finally {
        loadButton.disabled = false;
    }
}

loadButton.addEventListener('click', loadServices);

// Create an HTML element with text
function createElement(tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
}

// Display services in the list
function displayServices(records) {
    serviceList.textContent = "";
    if (records.length === 0) {
        serviceList.appendChild(createElement('li', "No services found."));
        return;
    }

    for (const service of records) {
        const item = document.createElement('li');
        const name = createElement('h3', service.service_name);
        const details = createElement('p',
            `${service.host} | ${service.ip}:${service.port} | ${service.type} | ${service.status}`);
        const serviceNotes = createElement('p', "Notes: " + (service.notes || "None"));
        serviceNotes.className = "service_notes";
        serviceNotes.hidden = true;

        // Show or hide the notes
        const viewButton = createElement('button', "View");
        viewButton.setAttribute('aria-expanded', 'false');
        viewButton.addEventListener('click', function () {
            serviceNotes.hidden = !serviceNotes.hidden;
            if (serviceNotes.hidden) {
                viewButton.textContent = "View";
            } else {
                viewButton.textContent = "Hide";
            }
            viewButton.setAttribute('aria-expanded', String(!serviceNotes.hidden));
        });

        const editButton = createElement('button', "Edit");
        editButton.addEventListener('click', function () {
            editService(service);
        });

        const deleteButton = createElement('button', "Delete");
        deleteButton.addEventListener('click', function () {
            deleteService(service);
        });

        const buttons = document.createElement('div');
        buttons.className = "service_buttons";
        buttons.append(viewButton, editButton, deleteButton);
        item.append(name, details, serviceNotes, buttons);
        serviceList.appendChild(item);
    }
}

// Populate the form with the selected service
function editService(service) {
    if (saveButton.disabled) {
        return;
    }
    editingId = service.id;
    serviceName.value = service.service_name;
    host.value = service.host;
    ip.value = service.ip;
    port.value = service.port;
    type.value = service.type;
    status.value = service.status;
    notes.value = service.notes || "";

    formTitle.textContent = "Edit Service";
    saveButton.textContent = "Save Changes";
    formFeedback.textContent = "";
    resizeNotes();
    serviceName.focus();
}

// Delete the selected service from Firestore
async function deleteService(service) {
    if (collection === null || saveButton.disabled || !confirm("Delete " + service.service_name + "?")) {
        return;
    }

    try {
        await collection.doc(service.id).delete();
        if (editingId === service.id) {
            resetForm();
        }
        await loadServices();
    } catch (error) {
        console.error("Firebase error:", error);
        feedback.textContent = "Could not delete your service.";
    }
}

// Search by the selected field
function filterServices() {
    if (!loaded) {
        feedback.textContent = "Click Load Services before searching.";
        return;
    }

    const query = search.value.trim().toLowerCase();
    const results = [];
    for (const service of services) {
        const value = String(service[searchFilter.value]).toLowerCase();
        if (value.includes(query)) {
            results.push(service);
        }
    }
    displayServices(results);
}

searchForm.addEventListener('submit', function (event) {
    event.preventDefault();
    filterServices();
});

searchFilter.addEventListener('change', function () {
    search.placeholder = searchFilter.options[searchFilter.selectedIndex].text;
});

// Restore the list when the search input is cleared
search.addEventListener('input', function () {
    if (loaded && search.value.trim() === "") {
        filterServices();
    }
});

// Count all loaded services, even when the list is filtered
function updateSummary() {
    let online = 0;
    let offline = 0;

    for (const service of services) {
        if (service.status === "Online") {
            online++;
        } else if (service.status === "Offline") {
            offline++;
        }
    }

    document.getElementById('total_services').textContent = services.length;
    document.getElementById('online_services').textContent = online;
    document.getElementById('offline_services').textContent = offline;
}

// Expand the notes field as text is entered
function resizeNotes() {
    notes.style.height = "auto";
    notes.style.height = notes.scrollHeight + 2 + "px";
}

notes.addEventListener('input', resizeNotes);


// Check authentication before showing the service manager
// Wait for Firebase to restore the saved login session.
auth.onAuthStateChanged(function (user) {
    if (user === null) {
        collection = null;
        document.body.hidden = true;
        window.location.replace("login.html");
        return;
    }

    // Reload if another account signs in from a different tab.
    // This clears the previous user's form and displayed records.
    if (userUID !== null && userUID !== user.uid) {
        collection = null;
        document.body.hidden = true;
        window.location.reload();
        return;
    }

    userUID = user.uid;
    collection = db.collection('users').doc(user.uid).collection('services');
    document.body.hidden = false;
});

// Sign out of Firebase
logoutButton.addEventListener('click', async function () {
    try {
        await auth.signOut();
    } catch (error) {
        console.error("Firebase error:", error);
        feedback.textContent = "Could not log out.";
    }
});
