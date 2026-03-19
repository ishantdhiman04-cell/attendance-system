// Data Storage
let students = JSON.parse(localStorage.getItem('students')) || [];
let attendance = JSON.parse(localStorage.getItem('attendance')) || {};
let sortByRoll = false;
let searchTerm = '';

// DOM Elements
const studentName = document.getElementById('studentName');
const rollNumber = document.getElementById('rollNumber');
const addBtn = document.getElementById('addBtn');
const studentsList = document.getElementById('studentsList');
const attendanceDate = document.getElementById('attendanceDate');
const clearDateBtn = document.getElementById('clearDateBtn');
const totalStudentsEl = document.getElementById('totalStudents');
const presentCountEl = document.getElementById('presentCount');
const absentCountEl = document.getElementById('absentCount');
const exportBtn = document.getElementById('exportBtn');
const resetBtn = document.getElementById('resetBtn');
const collegeLogoImg = document.getElementById('collegeLogo');
const logoUpload = document.getElementById('logoUpload');
const myNameInput = document.getElementById('myNameInput');
const studentRollInput = document.getElementById('studentRollInput');
const saveStudentInfoBtn = document.getElementById('saveStudentInfoBtn');
const studentInfoDisplay = document.getElementById('studentInfoDisplay');
const searchInput = document.getElementById('searchInput');
const sortBtn = document.getElementById('sortBtn');
const detailsModal = document.getElementById('detailsModal');
const closeModal = document.querySelector('.close');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setTodayDate();
    renderStudents();
    updateStats();
    loadLogo();
    setupLogoUpload();
    loadStudentInfo();
    setupStudentInfoSave();
    setupSearchAndSort();
    setupModal();
});

// Load saved logo
function loadLogo() {
    const savedLogo = localStorage.getItem('collegeLogo');
    if (savedLogo) {
        collegeLogoImg.src = savedLogo;
        collegeLogoImg.style.display = 'block';
    }
}

// Load student info (name and roll)
function loadStudentInfo() {
    const savedName = localStorage.getItem('studentName');
    const savedRoll = localStorage.getItem('studentRoll');
    if (savedName) myNameInput.value = savedName;
    if (savedRoll) studentRollInput.value = savedRoll;
    displayStudentInfo();
}

// Display student info
function displayStudentInfo() {
    const name = myNameInput.value.trim();
    const roll = studentRollInput.value.trim();
    
    if (name || roll) {
        const display = name && roll 
            ? `👤 ${name} | 📝 Roll: ${roll}`
            : name 
            ? `👤 ${name}`
            : `📝 Roll: ${roll}`;
        studentInfoDisplay.textContent = display;
    } else {
        studentInfoDisplay.textContent = '';
    }
}

// Setup student info save
function setupStudentInfoSave() {
    saveStudentInfoBtn.addEventListener('click', () => {
        const name = myNameInput.value.trim();
        const roll = studentRollInput.value.trim();
        
        if (name && roll) {
            localStorage.setItem('studentName', name);
            localStorage.setItem('studentRoll', roll);
            displayStudentInfo();
            alert('Your information saved successfully!');
        } else {
            alert('Please enter both name and roll number');
        }
    });
    
    [myNameInput, studentRollInput].forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') saveStudentInfoBtn.click();
        });
        input.addEventListener('change', displayStudentInfo);
    });
}

// Setup logo upload
function setupLogoUpload() {
    logoUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const logoData = event.target.result;
                localStorage.setItem('collegeLogo', logoData);
                collegeLogoImg.src = logoData;
                collegeLogoImg.style.display = 'block';
                alert('College logo uploaded successfully!');
            };
            reader.readAsDataURL(file);
        }
    });
}

// Setup search and sort
function setupSearchAndSort() {
    searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value.toLowerCase();
        renderStudents();
    });
    
    sortBtn.addEventListener('click', () => {
        sortByRoll = !sortByRoll;
        sortBtn.textContent = sortByRoll ? '↕️ Sorted by Roll ✓' : '↕️ Sort by Roll Number';
        renderStudents();
    });
}

// Setup modal
function setupModal() {
    closeModal.addEventListener('click', () => {
        detailsModal.style.display = 'none';
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === detailsModal) {
            detailsModal.style.display = 'none';
        }
    });
}

// Get filtered and sorted students
function getFilteredStudents() {
    let filtered = students.filter(s => 
        s.name.toLowerCase().includes(searchTerm) || 
        s.roll.toString().includes(searchTerm)
    );
    
    if (sortByRoll) {
        filtered.sort((a, b) => {
            const rollA = parseInt(a.roll) || 0;
            const rollB = parseInt(b.roll) || 0;
            return rollA - rollB;
        });
    }
    
    return filtered;
}

// Set today's date by default
function setTodayDate() {
    const today = new Date().toISOString().split('T')[0];
    attendanceDate.value = today;
}

// Add Student
addBtn.addEventListener('click', () => {
    const name = studentName.value.trim();
    const roll = rollNumber.value.trim();

    if (!name || !roll) {
        alert('Please enter both name and roll number');
        return;
    }

    if (students.some(s => s.roll === roll)) {
        alert('Roll number already exists');
        return;
    }

    const student = {
        id: Date.now(),
        name: name,
        roll: roll
    };

    students.push(student);
    saveData();
    renderStudents();
    updateStats();
    studentName.value = '';
    rollNumber.value = '';
    studentName.focus();
});

// Render Students
function renderStudents() {
    const filteredStudents = getFilteredStudents();
    
    if (students.length === 0) {
        studentsList.innerHTML = '<p class="empty-message">No students added yet. Add a student to get started!</p>';
        return;
    }
    
    if (filteredStudents.length === 0) {
        studentsList.innerHTML = '<p class="empty-message">No students match your search.</p>';
        return;
    }

    const date = attendanceDate.value;
    const attendanceKey = `attendance_${date}`;
    const dateAttendance = attendance[attendanceKey] || {};

    studentsList.innerHTML = filteredStudents.map(student => {
        const status = dateAttendance[student.id];
        let statusClass = 'status-unmarked';
        let statusText = 'Unmarked';

        if (status === 'present') {
            statusClass = 'status-present';
            statusText = '✓ Present';
        } else if (status === 'absent') {
            statusClass = 'status-absent';
            statusText = '✗ Absent';
        }

        return `
            <div class="student-item">
                <div class="student-info" onclick="showStudentDetails(${student.id})">
                    <div class="student-name">${student.name}</div>
                    <div class="student-roll">Roll #${student.roll}</div>
                </div>
                <div class="attendance-status">
                    <span class="status-badge ${statusClass}">${statusText}</span>
                    <button class="btn btn-success" onclick="markAttendance(${student.id}, 'present', '${date}')">Present</button>
                    <button class="btn btn-warning" onclick="markAttendance(${student.id}, 'absent', '${date}')">Absent</button>
                    <button class="btn btn-small" onclick="deleteStudent(${student.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

// Show student details in modal
function showStudentDetails(studentId) {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    // Calculate stats
    let totalPresent = 0, totalAbsent = 0;
    const history = [];
    
    Object.keys(attendance).forEach(key => {
        const status = attendance[key][studentId];
        if (status === 'present') totalPresent++;
        if (status === 'absent') totalAbsent++;
        
        if (status) {
            const date = key.replace('attendance_', '');
            history.push({ date, status });
        }
    });
    
    const total = totalPresent + totalAbsent;
    const percentage = total > 0 ? ((totalPresent / total) * 100).toFixed(2) : 0;
    
    // Populate modal
    document.getElementById('detailsStudentName').textContent = student.name;
    document.getElementById('detailsRoll').textContent = student.roll;
    document.getElementById('detailsPresent').textContent = totalPresent;
    document.getElementById('detailsAbsent').textContent = totalAbsent;
    document.getElementById('detailsPercentage').textContent = percentage + '%';
    
    // Show history
    const historyDiv = document.getElementById('detailsHistory');
    if (history.length > 0) {
        historyDiv.innerHTML = '<h3>Attendance History:</h3>' + history.reverse().map(h =>
            `<div class="attendance-record">
                <span>${new Date(h.date).toDateString()}</span>
                <span class="status-badge ${h.status === 'present' ? 'status-present' : 'status-absent'}">
                    ${h.status === 'present' ? '✓ Present' : '✗ Absent'}
                </span>
            </div>`
        ).join('');
    } else {
        historyDiv.innerHTML = '<p>No attendance records yet.</p>';
    }
    
    detailsModal.style.display = 'flex';
}

// Mark Attendance
function markAttendance(studentId, status, date) {
    const attendanceKey = `attendance_${date}`;
    
    if (!attendance[attendanceKey]) {
        attendance[attendanceKey] = {};
    }

    attendance[attendanceKey][studentId] = status;
    saveData();
    renderStudents();
    updateStats();
}

// Delete Student
function deleteStudent(studentId) {
    if (confirm('Are you sure you want to delete this student?')) {
        students = students.filter(s => s.id !== studentId);
        
        // Remove from all attendance records
        Object.keys(attendance).forEach(key => {
            delete attendance[key][studentId];
        });

        saveData();
        renderStudents();
        updateStats();
    }
}

// Update Statistics
function updateStats() {
    const date = attendanceDate.value;
    const attendanceKey = `attendance_${date}`;
    const dateAttendance = attendance[attendanceKey] || {};

    const present = Object.values(dateAttendance).filter(s => s === 'present').length;
    const absent = Object.values(dateAttendance).filter(s => s === 'absent').length;

    totalStudentsEl.textContent = students.length;
    presentCountEl.textContent = present;
    absentCountEl.textContent = absent;
}

// Clear Date
clearDateBtn.addEventListener('click', () => {
    attendanceDate.value = '';
});

// Handle Date Change
attendanceDate.addEventListener('change', () => {
    renderStudents();
    updateStats();
});

// Export Report
exportBtn.addEventListener('click', () => {
    const date = attendanceDate.value;
    if (!date) {
        alert('Please select a date first');
        return;
    }

    const attendanceKey = `attendance_${date}`;
    const dateAttendance = attendance[attendanceKey] || {};
    
    const studentName = localStorage.getItem('studentName') || 'Student';
    const studentRoll = localStorage.getItem('studentRoll') || 'N/A';

    let report = `ATTENDANCE REPORT\n`;
    report += `Project By: ${studentName} | Roll: ${studentRoll}\n`;
    report += `Date: ${new Date(date).toDateString()}\n`;
    report += `${'='.repeat(70)}\n\n`;
    report += `${'Roll'.padEnd(8)} | ${'Name'.padEnd(30)} | Status\n`;
    report += `${'-'.repeat(70)}\n`;

    students.forEach(student => {
        const status = dateAttendance[student.id];
        const statusText = status === 'present' ? 'PRESENT' : status === 'absent' ? 'ABSENT' : 'UNMARKED';
        report += `${student.roll.padEnd(8)} | ${student.name.padEnd(30)} | ${statusText}\n`;
    });

    report += `\n${'='.repeat(70)}\n`;
    const presentCount = Object.values(dateAttendance).filter(s => s === 'present').length;
    const absentCount = Object.values(dateAttendance).filter(s => s === 'absent').length;
    report += `Total Students: ${students.length}\n`;
    report += `Total Present: ${presentCount}\n`;
    report += `Total Absent: ${absentCount}\n`;
    report += `Attendance %: ${students.length > 0 ? ((presentCount / students.length) * 100).toFixed(2) : 0}%\n`;
    report += `Generated By: ${studentName} (${studentRoll})\n`;

    // Download as text file
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(report));
    element.setAttribute('download', `attendance_${date}_${studentRoll}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);

    alert('Report exported successfully!');
});

// Reset All
resetBtn.addEventListener('click', () => {
    if (confirm('WARNING: This will delete all students and attendance records. Are you sure?')) {
        students = [];
        attendance = {};
        saveData();
        renderStudents();
        updateStats();
        alert('All data has been reset!');
    }
});

// Save Data to LocalStorage
function saveData() {
    localStorage.setItem('students', JSON.stringify(students));
    localStorage.setItem('attendance', JSON.stringify(attendance));
}

// Allow Enter key to add student
studentName.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') rollNumber.focus();
});

rollNumber.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addBtn.click();
});
