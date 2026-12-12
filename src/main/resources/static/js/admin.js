async function getData(url) {

    const response = await fetch(url);

    if (!response.ok || response.redirected) {
        throw new Error("Unable to load " + url);
    }

    return await response.json();
}

async function sendData(url, method, data) {

    const csrf = document.querySelector(
        'meta[name="_csrf"]').content;

    const csrfHeader = document.querySelector(
        'meta[name="_csrf_header"]').content;

    const headers = {
        "Content-Type": "application/json",
        [csrfHeader]: csrf
    };

    const response = await fetch(url, {
        method: method,
        headers: headers,
        body: data ? JSON.stringify(data) : undefined
    });

    if (!response.ok || response.redirected) {
        throw new Error("Operation failed: " + response.status);
    }

    if (response.status === 204) {
        return null;
    }

    const result = await response.text();

    return result ? JSON.parse(result) : null;
}


// ADMIN DASHBOARD

async function loadDashboard() {

    try {

        const [employees, leaves, holidays, timesheets, payslips] =
            await Promise.all([
                getData("/api/employees"),
                getData("/admin/leaves"),
                getData("/admin/holidays"),
                getData("/admin/timesheets"),
                getData("/admin/payslips")
            ]);

        document.getElementById("employee-count").textContent =
            employees.length;

        document.getElementById("leave-count").textContent =
            leaves.filter(l => l.status === "PENDING").length;

        document.getElementById("holiday-count").textContent =
            holidays.length;

        document.getElementById("timesheet-count").textContent =
            timesheets.length;

        document.getElementById("payslip-count").textContent =
            payslips.filter(p => p.status === "PENDING").length;

        document.getElementById("error-message").textContent = "";

    } catch (error) {

        document.getElementById("error-message").textContent =
            "Unable to load dashboard data.";

        console.error(error);
    }
}

function showSection(sectionId, button) {

    document.querySelectorAll(".section").forEach(section => {
        section.hidden = true;
    });

    document.getElementById(sectionId).hidden = false;

    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    button.classList.add("active");

    if (sectionId === "dashboard") {
        loadDashboard();
    }

    if (sectionId === "employees") {
        loadEmployees();
    }

    if (sectionId === "leaves") {
        loadLeaves();
    }

    if (sectionId === "holidays") {
        loadHolidays();
    }

    if (sectionId === "timesheets") {
        loadTimesheets();
    }

    if (sectionId === "payslips") {
        loadPayslips();
    }
}


// EMPLOYEE MANAGEMENT

async function loadEmployees() {

    try {

        const employees = await getData("/api/employees");

        const tbody = document.getElementById(
            "employee-table-body");

        tbody.replaceChildren();

        employees.forEach(employee => {

            const row = document.createElement("tr");

            const values = [
                employee.id,
                employee.name,
                employee.email,
                employee.phone,
                employee.department,
                employee.designation,
                employee.address
            ];

            values.forEach(value => {

                const td = document.createElement("td");

                td.textContent = value ?? "";

                row.appendChild(td);
            });

            const actions = document.createElement("td");

            const editButton = document.createElement("button");

            editButton.textContent = "Edit";
            editButton.className = "edit-btn";

            editButton.onclick = () =>
                editEmployee(employee.id);

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.onclick = () =>
                deleteEmployee(employee.id);

            actions.appendChild(editButton);
            actions.appendChild(deleteButton);

            row.appendChild(actions);
            tbody.appendChild(row);
        });

    } catch (error) {

        alert("Unable to load employees.");
        console.error(error);
    }
}

async function saveEmployee(event) {

    event.preventDefault();

    const id = document.getElementById("employee-id").value;

    const employee = {

        name: document.getElementById(
            "employee-name").value.trim(),

        email: document.getElementById(
            "employee-email").value.trim(),

        phone: document.getElementById(
            "employee-phone").value.trim(),

        department: document.getElementById(
            "employee-department").value.trim(),

        designation: document.getElementById(
            "employee-designation").value.trim(),

        address: document.getElementById(
            "employee-address").value.trim()
    };

    if (!employee.name || !employee.email) {

        alert("Name and email are required.");
        return;
    }

    try {

        if (id) {

            await sendData(
                "/api/employees/" + id,
                "PUT",
                employee
            );

            alert("Employee updated successfully.");

        } else {

            await sendData(
                "/api/employees",
                "POST",
                employee
            );

            alert("Employee added successfully.");
        }

        resetEmployeeForm();

        await loadEmployees();

    } catch (error) {

        alert("Unable to save employee. Check the details.");
        console.error(error);
    }
}

async function editEmployee(id) {

    try {

        const employee = await getData(
            "/api/employees/" + id);

        document.getElementById("employee-id").value =
            employee.id;

        document.getElementById("employee-name").value =
            employee.name ?? "";

        document.getElementById("employee-email").value =
            employee.email ?? "";

        document.getElementById("employee-phone").value =
            employee.phone ?? "";

        document.getElementById("employee-department").value =
            employee.department ?? "";

        document.getElementById("employee-designation").value =
            employee.designation ?? "";

        document.getElementById("employee-address").value =
            employee.address ?? "";

        document.getElementById("employee-form-title").textContent =
            "Edit Employee";

        document.getElementById("employee-form").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {

        alert("Unable to load employee.");
        console.error(error);
    }
}

async function deleteEmployee(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this employee?"
    );

    if (!confirmed) {
        return;
    }

    try {

        await sendData(
            "/api/employees/" + id,
            "DELETE"
        );

        alert("Employee deleted successfully.");

        resetEmployeeForm();

        await loadEmployees();

    } catch (error) {

        alert("Unable to delete employee. Linked records may exist.");
        console.error(error);
    }
}

function resetEmployeeForm() {

    document.getElementById("employee-form").reset();

    document.getElementById("employee-id").value = "";

    document.getElementById("employee-form-title").textContent =
        "Add Employee";
}


// LEAVE MANAGEMENT

async function loadLeaves() {

    try {

        const leaves = await getData("/admin/leaves");

        const tbody = document.getElementById("leave-table-body");

        tbody.replaceChildren();

        leaves.forEach(leave => {

            const row = document.createElement("tr");

            const values = [
                leave.id,
                leave.employee?.name,
                leave.leaveType,
                leave.startDate,
                leave.endDate,
                leave.reason,
                leave.status
            ];

            values.forEach(value => {

                const td = document.createElement("td");

                td.textContent = value ?? "";

                row.appendChild(td);
            });

            const actions = document.createElement("td");

            if (leave.status === "PENDING") {

                const approveButton = document.createElement("button");

                approveButton.textContent = "Approve";
                approveButton.className = "approve-btn";

                approveButton.onclick = () =>
                    updateLeaveStatus(leave.id, "approve");

                const rejectButton = document.createElement("button");

                rejectButton.textContent = "Reject";
                rejectButton.className = "reject-btn";

                rejectButton.onclick = () =>
                    updateLeaveStatus(leave.id, "reject");

                actions.appendChild(approveButton);
                actions.appendChild(rejectButton);

            } else {

                actions.textContent = "Reviewed";
            }

            row.appendChild(actions);
            tbody.appendChild(row);
        });

    } catch (error) {

        alert("Unable to load leave requests.");
        console.error(error);
    }
}

async function updateLeaveStatus(id, action) {

    const confirmed = confirm(
        "Are you sure you want to " + action + " this leave request?"
    );

    if (!confirmed) {
        return;
    }

    try {

        await sendData(
            "/admin/leaves/" + id + "/" + action,
            "PUT"
        );

        alert("Leave status updated successfully.");

        await loadLeaves();

    } catch (error) {

        alert("Unable to update leave status.");
        console.error(error);
    }
}


// HOLIDAY MANAGEMENT

async function loadHolidays() {

    try {

        const holidays = await getData("/admin/holidays");

        const tbody = document.getElementById("holiday-table-body");

        tbody.replaceChildren();

        holidays.forEach(holiday => {

            const row = document.createElement("tr");

            const values = [
                holiday.id,
                holiday.name,
                holiday.date,
                holiday.description
            ];

            values.forEach(value => {

                const td = document.createElement("td");

                td.textContent = value ?? "";

                row.appendChild(td);
            });

            const actions = document.createElement("td");

            const editButton = document.createElement("button");

            editButton.textContent = "Edit";
            editButton.className = "edit-btn";

            editButton.onclick = () =>
                editHoliday(holiday);

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.onclick = () =>
                deleteHoliday(holiday.id);

            actions.appendChild(editButton);
            actions.appendChild(deleteButton);

            row.appendChild(actions);
            tbody.appendChild(row);
        });

    } catch (error) {

        alert("Unable to load holidays.");
        console.error(error);
    }
}

async function saveHoliday(event) {

    event.preventDefault();

    const id = document.getElementById("holiday-id").value;

    const holiday = {

        name: document.getElementById(
            "holiday-name").value.trim(),

        date: document.getElementById(
            "holiday-date").value,

        description: document.getElementById(
            "holiday-description").value.trim()
    };

    if (!holiday.name || !holiday.date) {

        alert("Holiday name and date are required.");
        return;
    }

    try {

        if (id) {

            await sendData(
                "/admin/holidays/" + id,
                "PUT",
                holiday
            );

            alert("Holiday updated successfully.");

        } else {

            await sendData(
                "/admin/holidays",
                "POST",
                holiday
            );

            alert("Holiday added successfully.");
        }

        resetHolidayForm();

        await loadHolidays();

    } catch (error) {

        alert("Unable to save holiday. Check for duplicate dates.");
        console.error(error);
    }
}

function editHoliday(holiday) {

    document.getElementById("holiday-id").value =
        holiday.id;

    document.getElementById("holiday-name").value =
        holiday.name ?? "";

    document.getElementById("holiday-date").value =
        holiday.date ?? "";

    document.getElementById("holiday-description").value =
        holiday.description ?? "";

    document.getElementById("holiday-form-title").textContent =
        "Edit Holiday";

    document.getElementById("holiday-form").scrollIntoView({
        behavior: "smooth"
    });
}

async function deleteHoliday(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this holiday?"
    );

    if (!confirmed) {
        return;
    }

    try {

        await sendData(
            "/admin/holidays/" + id,
            "DELETE"
        );

        alert("Holiday deleted successfully.");

        resetHolidayForm();

        await loadHolidays();

    } catch (error) {

        alert("Unable to delete holiday.");
        console.error(error);
    }
}

function resetHolidayForm() {

    document.getElementById("holiday-form").reset();

    document.getElementById("holiday-id").value = "";

    document.getElementById("holiday-form-title").textContent =
        "Add Holiday";
}


// TIMESHEET MANAGEMENT

async function loadTimesheets() {

    try {

        const timesheets = await getData("/admin/timesheets");

        const tbody = document.getElementById(
            "timesheet-table-body");

        tbody.replaceChildren();

        timesheets.forEach(timesheet => {

            const row = document.createElement("tr");

            const values = [
                timesheet.id,
                timesheet.employee?.name,
                timesheet.task,
                formatDateTime(timesheet.startTime),
                formatDateTime(timesheet.endTime),
                timesheet.totalHours != null
                    ? Number(timesheet.totalHours).toFixed(2) + " hrs"
                    : "--",
                timesheet.status
            ];

            values.forEach(value => {

                const td = document.createElement("td");

                td.textContent = value ?? "";

                row.appendChild(td);
            });

            tbody.appendChild(row);
        });

        if (timesheets.length === 0) {

            const row = document.createElement("tr");

            const td = document.createElement("td");

            td.colSpan = 7;

            td.textContent = "No timesheet records found.";

            row.appendChild(td);

            tbody.appendChild(row);
        }

    } catch (error) {

        alert("Unable to load timesheets.");
        console.error(error);
    }
}

function formatDateTime(value) {

    if (!value) {
        return "--";
    }

    return new Date(value).toLocaleString("en-IN");
}


// PAYSLIP MANAGEMENT

async function loadPayslips() {

    try {

        const payslips = await getData("/admin/payslips");

        const tbody = document.getElementById(
            "payslip-table-body");

        tbody.replaceChildren();

        const months = [
            "January", "February", "March",
            "April", "May", "June",
            "July", "August", "September",
            "October", "November", "December"
        ];

        payslips.forEach(payslip => {

            const row = document.createElement("tr");

            const values = [
                payslip.id,
                payslip.employeeId,
                payslip.employeeName,
                months[payslip.month - 1] ?? payslip.month,
                payslip.year,
                payslip.status
            ];

            values.forEach(value => {

                const td = document.createElement("td");

                td.textContent = value ?? "";

                row.appendChild(td);
            });

            const actions = document.createElement("td");

            if (payslip.status === "PENDING") {

                const fileInput = document.createElement("input");

                fileInput.type = "file";
                fileInput.accept = ".pdf,application/pdf";

                const uploadButton = document.createElement("button");

                uploadButton.textContent = "Upload PDF";
                uploadButton.className = "primary-btn";

                uploadButton.onclick = () =>
                    uploadPayslip(
                        payslip.id,
                        fileInput,
                        uploadButton
                    );

                actions.appendChild(fileInput);
                actions.appendChild(uploadButton);

            } else {

                actions.textContent = "Uploaded";
            }

            row.appendChild(actions);
            tbody.appendChild(row);
        });

        if (payslips.length === 0) {

            const row = document.createElement("tr");

            const td = document.createElement("td");

            td.colSpan = 7;

            td.textContent = "No payslip requests found.";

            row.appendChild(td);

            tbody.appendChild(row);
        }

    } catch (error) {

        alert("Unable to load payslip requests.");
        console.error(error);
    }
}

async function uploadPayslip(id, fileInput, uploadButton) {

    const file = fileInput.files[0];

    if (!file) {

        alert("Please select a PDF file.");
        return;
    }

    if (!file.name.toLowerCase().endsWith(".pdf")) {

        alert("Only PDF files are allowed.");
        return;
    }

    if (file.size > 5 * 1024 * 1024) {

        alert("PDF file size must not exceed 5 MB.");
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to upload this payslip?"
    );

    if (!confirmed) {
        return;
    }

    uploadButton.disabled = true;
    uploadButton.textContent = "Uploading...";

    try {

        const csrf = document.querySelector(
            'meta[name="_csrf"]').content;

        const csrfHeader = document.querySelector(
            'meta[name="_csrf_header"]').content;

        const formData = new FormData();

        formData.append("file", file);

        const response = await fetch(
            "/admin/payslips/" + id + "/upload",
            {
                method: "POST",
                headers: {
                    [csrfHeader]: csrf
                },
                body: formData
            }
        );

        if (!response.ok || response.redirected) {

            throw new Error(
                "Upload failed: " + response.status
            );
        }

        alert("Payslip uploaded successfully.");

        await loadPayslips();

    } catch (error) {

        alert("Unable to upload payslip.");
        console.error(error);

    } finally {

        uploadButton.disabled = false;
        uploadButton.textContent = "Upload PDF";
    }
}


// INITIALIZE DASHBOARD

document.addEventListener("DOMContentLoaded", () => {

    loadDashboard();

    document.getElementById("employee-form")
        .addEventListener("submit", saveEmployee);

    document.getElementById("holiday-form")
        .addEventListener("submit", saveHoliday);
});