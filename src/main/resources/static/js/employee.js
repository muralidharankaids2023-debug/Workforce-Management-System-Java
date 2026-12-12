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


// EMPLOYEE DASHBOARD

async function loadDashboard() {

    try {

        const [leaves, holidays, timesheets, payslips] =
            await Promise.all([
                getData("/employee/leaves"),
                getData("/employee/holidays"),
                getData("/employee/timesheets"),
                getData("/employee/payslips")
            ]);

        document.getElementById("leave-count").textContent =
            leaves.length;

        document.getElementById("approved-leave-count").textContent =
            leaves.filter(
                leave => leave.status === "APPROVED"
            ).length;

        document.getElementById("holiday-count").textContent =
            holidays.length;

        const totalHours = timesheets
            .filter(timesheet => timesheet.status === "COMPLETED")
            .reduce((total, timesheet) => {

                return total + Number(timesheet.totalHours ?? 0);

            }, 0);

        document.getElementById("working-hours").textContent =
            totalHours.toFixed(2);

        document.getElementById("payslip-count").textContent =
            payslips.filter(
                payslip => payslip.status === "AVAILABLE"
            ).length;

        document.getElementById("error-message").textContent = "";

    } catch (error) {

        document.getElementById("error-message").textContent =
            "Unable to load dashboard data.";

        console.error(error);
    }
}


// SIDEBAR NAVIGATION

function showSection(sectionId, button) {

    document.querySelectorAll(".section").forEach(section => {

        section.hidden = true;
    });

    document.getElementById(sectionId).hidden = false;

    document.querySelectorAll(".nav-btn").forEach(btn => {

        btn.classList.remove("active");
    });

    button.classList.add("active");

    document.getElementById("error-message").textContent = "";

    if (sectionId === "dashboard") {
        loadDashboard();
    }

    if (sectionId === "profile") {
        loadProfile();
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


// MY PROFILE

async function loadProfile() {

    const container = document.getElementById("profile-content");

    try {

        const employee = await getData("/employee/me");

        container.replaceChildren();

        const heading = document.createElement("h2");

        heading.textContent = "Employee Information";

        container.appendChild(heading);

        const table = document.createElement("table");

        const details = [
            ["Employee ID", employee.id],
            ["Full Name", employee.name],
            ["Email Address", employee.email],
            ["Phone Number", employee.phone],
            ["Department", employee.department],
            ["Designation", employee.designation],
            ["Address", employee.address]
        ];

        details.forEach(([label, value]) => {

            const row = document.createElement("tr");

            const labelCell = document.createElement("th");

            labelCell.textContent = label;

            const valueCell = document.createElement("td");

            valueCell.textContent = value ?? "Not provided";

            row.appendChild(labelCell);
            row.appendChild(valueCell);

            table.appendChild(row);
        });

        container.appendChild(table);

        document.getElementById("welcome-message").textContent =
            "Welcome back, " + employee.name + "!";

    } catch (error) {

        container.textContent = "Unable to load employee profile.";

        console.error(error);
    }
}


// WELCOME MESSAGE

async function loadWelcomeMessage() {

    try {

        const employee = await getData("/employee/me");

        document.getElementById("welcome-message").textContent =
            "Welcome back, " + employee.name + "!";

    } catch (error) {

        console.error(error);
    }
}


// LEAVE MANAGEMENT

async function loadLeaves() {

    try {

        const leaves = await getData("/employee/leaves");

        const tbody = document.getElementById("leave-table-body");

        tbody.replaceChildren();

        leaves.forEach(leave => {

            const row = document.createElement("tr");

            const values = [
                leave.id,
                leave.leaveType,
                leave.startDate,
                leave.endDate,
                leave.reason,
                leave.status
            ];

            values.forEach((value, index) => {

                const td = document.createElement("td");

                td.textContent = value ?? "--";

                if (index === 5) {

                    td.style.fontWeight = "bold";

                    if (value === "APPROVED") {
                        td.style.color = "#16a34a";
                    }

                    if (value === "PENDING") {
                        td.style.color = "#ca8a04";
                    }

                    if (value === "REJECTED") {
                        td.style.color = "#dc2626";
                    }
                }

                row.appendChild(td);
            });

            tbody.appendChild(row);
        });

        if (leaves.length === 0) {

            const row = document.createElement("tr");

            const td = document.createElement("td");

            td.colSpan = 6;

            td.textContent = "No leave requests found.";

            row.appendChild(td);

            tbody.appendChild(row);
        }

    } catch (error) {

        alert("Unable to load leave history.");

        console.error(error);
    }
}


async function applyLeave(event) {

    event.preventDefault();

    const leave = {

        leaveType: document.getElementById(
            "leave-type").value,

        startDate: document.getElementById(
            "leave-start-date").value,

        endDate: document.getElementById(
            "leave-end-date").value,

        reason: document.getElementById(
            "leave-reason").value.trim()
    };

    if (!leave.leaveType ||
        !leave.startDate ||
        !leave.endDate ||
        !leave.reason) {

        alert("Please fill all required fields.");

        return;
    }

    if (leave.endDate < leave.startDate) {

        alert("End date cannot be before start date.");

        return;
    }

    const confirmed = confirm(
        "Are you sure you want to apply for leave?"
    );

    if (!confirmed) {
        return;
    }

    const submitButton = event.currentTarget.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;

    submitButton.textContent = "Submitting...";

    try {

        await sendData(
            "/employee/leaves",
            "POST",
            leave
        );

        alert("Leave applied successfully.");

        document.getElementById("leave-form").reset();

        await loadLeaves();

        await loadDashboard();

    } catch (error) {

        alert("Unable to apply for leave. Check your details.");

        console.error(error);

    } finally {

        submitButton.disabled = false;

        submitButton.textContent = "Apply Leave";
    }
}


// HOLIDAY MANAGEMENT

async function loadHolidays() {

    try {

        const holidays = await getData("/employee/holidays");

        const tbody = document.getElementById(
            "holiday-table-body"
        );

        tbody.replaceChildren();

        holidays.forEach(holiday => {

            const row = document.createElement("tr");

            const values = [
                holiday.id,
                holiday.name,
                formatHolidayDate(holiday.date),
                getHolidayDay(holiday.date),
                holiday.description
            ];

            values.forEach(value => {

                const td = document.createElement("td");

                td.textContent = value ?? "--";

                row.appendChild(td);
            });

            tbody.appendChild(row);
        });

        if (holidays.length === 0) {

            const row = document.createElement("tr");

            const td = document.createElement("td");

            td.colSpan = 5;

            td.textContent = "No holidays available.";

            row.appendChild(td);

            tbody.appendChild(row);
        }

    } catch (error) {

        alert("Unable to load holiday list.");

        console.error(error);
    }
}


function formatHolidayDate(value) {

    if (!value) {
        return "--";
    }

    const date = new Date(value + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


function getHolidayDay(value) {

    if (!value) {
        return "--";
    }

    const date = new Date(value + "T00:00:00");

    return date.toLocaleDateString("en-IN", {
        weekday: "long"
    });
}


// TIMESHEET MANAGEMENT

async function loadTimesheets() {

    const startButton = document.getElementById("start-task-btn");

    const message = document.getElementById("active-task-message");

    startButton.disabled = true;

    try {

        const timesheets = await getData("/employee/timesheets");

        const tbody = document.getElementById(
            "timesheet-table-body"
        );

        tbody.replaceChildren();

        const activeTask = timesheets.find(
            timesheet => timesheet.status === "IN_PROGRESS"
        );

        if (activeTask) {

            startButton.disabled = true;

            message.textContent =
                "Active task: " + activeTask.task +
                ". Complete this task before starting another.";

            message.style.color = "#ca8a04";

        } else {

            startButton.disabled = false;

            message.textContent = "No active task.";

            message.style.color = "#16a34a";
        }

        timesheets.forEach(timesheet => {

            const row = document.createElement("tr");

            const values = [
                timesheet.id,
                timesheet.task,
                formatDateTime(timesheet.startTime),
                formatDateTime(timesheet.endTime),
                timesheet.totalHours != null
                    ? Number(timesheet.totalHours).toFixed(2) + " hrs"
                    : "--",
                timesheet.status
            ];

            values.forEach((value, index) => {

                const td = document.createElement("td");

                td.textContent = value ?? "--";

                if (index === 5) {

                    td.style.fontWeight = "bold";

                    if (value === "IN_PROGRESS") {
                        td.style.color = "#ca8a04";
                    }

                    if (value === "COMPLETED") {
                        td.style.color = "#16a34a";
                    }
                }

                row.appendChild(td);
            });

            const actions = document.createElement("td");

            if (timesheet.status === "IN_PROGRESS") {

                const completeButton =
                    document.createElement("button");

                completeButton.textContent = "Complete Task";

                completeButton.className = "approve-btn";

                completeButton.onclick = () =>
                    completeTask(timesheet.id, completeButton);

                actions.appendChild(completeButton);

            } else {

                actions.textContent = "Completed";
            }

            row.appendChild(actions);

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

        message.textContent = "Unable to load timesheets.";

        message.style.color = "#dc2626";

        console.error(error);
    }
}


async function startTask(event) {

    event.preventDefault();

    const task = document.getElementById(
        "timesheet-task"
    ).value.trim();

    const startButton = document.getElementById(
        "start-task-btn"
    );

    if (!task) {

        alert("Please enter a task description.");

        return;
    }

    if (startButton.disabled) {
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to start this task?"
    );

    if (!confirmed) {
        return;
    }

    startButton.disabled = true;

    startButton.textContent = "Starting...";

    try {

        await sendData(
            "/employee/timesheets/start",
            "POST",
            { task: task }
        );

        alert("Task started successfully.");

        document.getElementById("timesheet-form").reset();

    } catch (error) {

        alert("Unable to start task. An active task may already exist.");

        console.error(error);

    } finally {

        startButton.textContent = "Start Task";

        await loadTimesheets();

        await loadDashboard();
    }
}


async function completeTask(id, completeButton) {

    const confirmed = confirm(
        "Are you sure you want to complete this task?"
    );

    if (!confirmed) {
        return;
    }

    completeButton.disabled = true;

    completeButton.textContent = "Completing...";

    try {

        await sendData(
            "/employee/timesheets/" + id + "/complete",
            "PUT"
        );

        alert("Task completed successfully.");

    } catch (error) {

        alert("Unable to complete task.");

        console.error(error);

    } finally {

        completeButton.disabled = false;

        completeButton.textContent = "Complete Task";

        await loadTimesheets();

        await loadDashboard();
    }
}


// PAYSLIP MANAGEMENT

async function loadPayslips() {

    try {

        const payslips = await getData("/employee/payslips");

        const tbody = document.getElementById(
            "payslip-table-body"
        );

        tbody.replaceChildren();

        payslips.forEach(payslip => {

            const row = document.createElement("tr");

            const values = [
                payslip.id,
                getMonthName(payslip.month),
                payslip.year,
                payslip.status
            ];

            values.forEach((value, index) => {

                const td = document.createElement("td");

                td.textContent = value ?? "--";

                if (index === 3) {

                    td.style.fontWeight = "bold";

                    if (value === "AVAILABLE") {
                        td.style.color = "#16a34a";
                    }

                    if (value === "PENDING") {
                        td.style.color = "#ca8a04";
                    }
                }

                row.appendChild(td);
            });

            const actions = document.createElement("td");

            if (payslip.status === "AVAILABLE") {

                const downloadLink =
                    document.createElement("a");

                downloadLink.textContent = "Download PDF";

                downloadLink.className = "primary-btn";

                downloadLink.style.textDecoration = "none";

                downloadLink.style.display = "inline-block";

                downloadLink.href =
                    "/employee/payslips/" +
                    encodeURIComponent(payslip.id) +
                    "/download";

                actions.appendChild(downloadLink);

            } else if (payslip.status === "PENDING") {

                actions.textContent = "Awaiting Admin Upload";

            } else {

                actions.textContent = "--";
            }

            row.appendChild(actions);

            tbody.appendChild(row);
        });

        if (payslips.length === 0) {

            const row = document.createElement("tr");

            const td = document.createElement("td");

            td.colSpan = 5;

            td.textContent = "No payslip requests found.";

            row.appendChild(td);

            tbody.appendChild(row);
        }

    } catch (error) {

        alert("Unable to load payslips.");

        console.error(error);
    }
}


async function requestPayslip(event) {

    event.preventDefault();

    const month = Number(
        document.getElementById("payslip-month").value
    );

    const year = Number(
        document.getElementById("payslip-year").value
    );

    const currentDate = new Date();

    const currentMonth = currentDate.getMonth() + 1;

    const currentYear = currentDate.getFullYear();

    const requestButton = document.getElementById(
        "request-payslip-btn"
    );

    if (requestButton.disabled) {
        return;
    }

    if (!Number.isInteger(month) ||
        month < 1 ||
        month > 12) {

        alert("Please select a valid month.");

        return;
    }

    if (!Number.isInteger(year) ||
        year < 2000 ||
        year > currentYear) {

        alert("Please enter a valid year.");

        return;
    }

    if (year === currentYear && month > currentMonth) {

        alert("You cannot request a payslip for a future month.");

        return;
    }

    const confirmed = confirm(
        "Request payslip for " +
        getMonthName(month) + " " + year + "?"
    );

    if (!confirmed) {
        return;
    }

    requestButton.disabled = true;

    requestButton.textContent = "Requesting...";

    try {

        await sendData(
            "/employee/payslips",
            "POST",
            {
                month: month,
                year: year
            }
        );

        alert("Payslip requested successfully.");

        document.getElementById("payslip-form").reset();

        document.getElementById("payslip-year").value =
            currentYear;

        await loadPayslips();

        await loadDashboard();

    } catch (error) {

        alert(
            "Unable to request payslip. " +
            "A request for this month may already exist."
        );

        console.error(error);

    } finally {

        requestButton.disabled = false;

        requestButton.textContent = "Request Payslip";
    }
}


function getMonthName(month) {

    const months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December"
    ];

    return months[Number(month) - 1] ?? "--";
}


// DATE AND TIME FORMATTING

function formatDateTime(value) {

    if (!value) {
        return "--";
    }

    return new Date(value).toLocaleString("en-IN");
}


// INITIALIZE DASHBOARD

document.addEventListener("DOMContentLoaded", () => {

    loadDashboard();

    loadWelcomeMessage();

    document.getElementById("leave-form")
        .addEventListener("submit", applyLeave);

    document.getElementById("timesheet-form")
        .addEventListener("submit", startTask);

    document.getElementById("payslip-form")
        .addEventListener("submit", requestPayslip);

    const yearInput = document.getElementById("payslip-year");

    const currentYear = new Date().getFullYear();

    yearInput.max = currentYear;

    yearInput.defaultValue = currentYear;

    yearInput.value = currentYear;

});