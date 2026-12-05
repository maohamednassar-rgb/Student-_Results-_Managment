// ==========================================
// 1. Student Class - Encapsulation
// ==========================================

class Student {
    #grades;
    #attendance;

    constructor(name, grades, attendance) {
        if (typeof name !== "string" || !name.trim()) {
            throw new Error("من فضلك أدخل اسم الطالب");
        }

        this.name = name.trim();
        this.grades = grades;
        this.attendance = attendance;
    }

    // التحقق من الدرجات وحفظها في حقل خاص
    set grades(values) {
        if (!Array.isArray(values) || values.length !== 3) {
            throw new Error("يجب إدخال درجات المواد الثلاث");
        }

        const validatedGrades = values.map((value, index) => {
            if (value === "" || value === null || value === undefined) {
                throw new Error(`من فضلك أدخل درجة المادة رقم ${index + 1}`);
            }

            const grade = Number(value);

            if (!Number.isFinite(grade) || grade < 0 || grade > 100) {
                throw new Error(`درجة المادة رقم ${index + 1} يجب أن تكون من 0 إلى 100`);
            }

            return grade;
        });

        this.#grades = validatedGrades;
    }

    get grades() {
        // إرجاع نسخة حتى لا يمكن تعديل المصفوفة الخاصة من الخارج
        return [...this.#grades];
    }

    // التحقق من نسبة الحضور وحفظها في حقل خاص
    set attendance(value) {
        if (value === "" || value === null || value === undefined) {
            throw new Error("من فضلك أدخل نسبة الحضور");
        }

        const attendanceValue = Number(value);

        if (!Number.isFinite(attendanceValue) ||
            attendanceValue < 0 || attendanceValue > 100) {
            throw new Error("نسبة الحضور يجب أن تكون من 0 إلى 100");
        }

        this.#attendance = attendanceValue;
    }

    get attendance() {
        return this.#attendance;
    }

    // حساب المتوسط باستخدام reduce
    get average() {
        const total = this.#grades.reduce((sum, grade) => sum + grade, 0);
        return total / this.#grades.length;
    }

    // تحديد التقدير بالحروف
    get letterGrade() {
        const avg = this.average;

        if (avg >= 90) return "A";
        else if (avg >= 80) return "B";
        else if (avg >= 70) return "C";
        else if (avg >= 60) return "D";
        else if (avg >= 50) return "E";
        else return "F";
    }
}

// ==========================================
// 2. Array for storing students
// ==========================================

const studentsList = [];

// ==========================================
// 3. DOM Elements
// ==========================================

const studentNameInput = document.getElementById("studentName");
const grade1Input = document.getElementById("grade1");
const grade2Input = document.getElementById("grade2");
const grade3Input = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");

const addStudentButton = document.getElementById("addStudent");
const mercyButton = document.getElementById("mercyButton");

const studentsDisplay = document.getElementById("studentsList");
const errorMessage = document.getElementById("errorMessage");
const reportArea = document.getElementById("reportArea");

// منع تفسير اسم الطالب على أنه HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

// ==========================================
// 4. Display Students
// ==========================================

function displayStudents() {
    if (studentsList.length === 0) {
        studentsDisplay.innerHTML = `
            <p class="text-muted text-center mb-0">
                لم يتم إضافة أي طلاب حتى الآن
            </p>
        `;
        return;
    }

    studentsDisplay.innerHTML = studentsList.map((student, index) => `
        <div class="student-item">
            <h5>${index + 1} - ${escapeHTML(student.name)}</h5>
            <p class="mb-1">الدرجات: ${student.grades.join(" - ")}</p>
            <p class="mb-1">نسبة الحضور: ${student.attendance}%</p>
            <p class="mb-1">المتوسط: ${student.average.toFixed(2)}</p>
            <p class="mb-0">التقدير: ${student.letterGrade}</p>
        </div>
    `).join("");
}

// ==========================================
// 5. Add Student - Try / Catch
// ==========================================

addStudentButton.onclick = function () {
    try {
        errorMessage.classList.add("d-none");
        errorMessage.textContent = "";

        const name = studentNameInput.value;

        const grades = [
            grade1Input.value,
            grade2Input.value,
            grade3Input.value
        ];

        const attendance = attendanceInput.value;

        const newStudent = new Student(name, grades, attendance);

        studentsList.push(newStudent);

        displayStudents();

        // تفريغ الحقول بعد نجاح الإضافة
        studentNameInput.value = "";
        grade1Input.value = "";
        grade2Input.value = "";
        grade3Input.value = "";
        attendanceInput.value = "";

        reportArea.innerHTML = "";
    } catch (error) {
        errorMessage.textContent = error.message;
        errorMessage.classList.remove("d-none");
    }
};

// ==========================================
// 6. Mercy Committee - Filter / Map / Reduce
// ==========================================

mercyButton.onclick = function () {
    reportArea.innerHTML = "";

    // Filter: اختيار الطلاب الذين متوسطهم من 40 إلى 49
    const strugglingStudents = studentsList.filter(student =>
        student.average >= 40 && student.average <= 49
    );

    // Map: إضافة 5 درجات إلى متوسط كل طالب متعثر
    const updatedStudents = strugglingStudents.map(student => ({
        name: student.name,
        oldAverage: student.average,
        newAverage: student.average + 5
    }));

    // Reduce: جمع المتوسطات الجديدة
    const totalNewAverages = updatedStudents.reduce(
        (total, student) => total + student.newAverage,
        0
    );

    // منع القسمة على صفر
    const generalAverage = updatedStudents.length > 0
        ? totalNewAverages / updatedStudents.length
        : 0;

    if (updatedStudents.length === 0) {
        reportArea.innerHTML = `
            <div class="alert alert-info">
                لا يوجد طلاب متعثرون تنطبق عليهم شروط لجنة الرأفة.
            </div>
        `;
        return;
    }

    // عرض التقرير باستخدام Template Literals
    reportArea.innerHTML = `
        <div class="report-box">
            <h5>📊 التقرير النهائي للجنة الرأفة</h5>

            <p>
                <strong>عدد الطلاب المتعثرين:</strong>
                ${updatedStudents.length}
            </p>

            <p>
                <strong>المتوسط العام بعد الرأفة:</strong>
                ${generalAverage.toFixed(2)}
            </p>

            <hr>

            <h6>أسماء الطلاب ونتائجهم:</h6>

            ${updatedStudents.map((student, index) => `
                <div class="report-student">
                    <strong>${index + 1} - ${escapeHTML(student.name)}</strong>
                    <p class="mb-0">
                        المتوسط قبل الرأفة:
                        ${student.oldAverage.toFixed(2)}
                    </p>
                    <p class="mb-0 text-success">
                        المتوسط بعد الرأفة:
                        ${student.newAverage.toFixed(2)}
                    </p>
                </div>
            `).join("")}
        </div>
    `;
};
