from flask import Flask, jsonify, request, render_template

app = Flask(__name__, template_folder="templates")

class Student:
    def __init__(self, student_id, name, email, department, year, phone_number):
        self.student_id = student_id
        self.name = name
        self.email = email
        self.department = department
        self.year = year
        self.phone_number = phone_number

    def to_dict(self):
        return {
            "student_id": self.student_id,
            "name": self.name,
            "email": self.email,
            "department": self.department,
            "year": self.year,
            "phone_number": self.phone_number,
        }

class StudentManagementSystem:
    def __init__(self):
        self.students: dict[str, Student] = {}
        # Pre-populate with sample data
        self.add_student("S101", "Alice Smith", "alice@univ.edu", "Computer Science", "3rd Year", "+1-555-0101")
        self.add_student("S102", "Bob Jones", "bob@univ.edu", "Electrical Eng", "2nd Year", "+1-555-0102")

    def add_student(self, student_id, name, email, department, year, phone_number):
        if student_id in self.students:
            return False, "Student ID already exists."
        self.students[student_id] = Student(
            student_id, name, email, department, year, phone_number
        )
        return True, "Student added successfully."

    def get_all(self):
        return [s.to_dict() for s in self.students.values()]

    def get_student(self, student_id):
        student = self.students.get(student_id)
        return student.to_dict() if student else None

    def edit_student(self, student_id, name=None, email=None, department=None, year=None, phone_number=None):
        student = self.students.get(student_id)
        if not student:
            return False, "Student not found."
        if name: student.name = name
        if email: student.email = email
        if department: student.department = department
        if year: student.year = year
        if phone_number: student.phone_number = phone_number
        return True, "Student details updated."

    def remove_student(self, student_id):
        if student_id in self.students:
            del self.students[student_id]
            return True, "Student record deleted."
        return False, "Student not found."

sms = StudentManagementSystem()

# ---------- API Routes ----------

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/students", methods=["GET"])
def list_students():
    query = request.args.get("query", "").lower().strip()
    all_students = sms.get_all()
    if query:
        filtered = [
            s for s in all_students
            if query in s["student_id"].lower()
            or query in s["name"].lower()
            or query in s["email"].lower()
            or query in s["department"].lower()
            or query in s["year"].lower()
            or query in s["phone_number"].lower()
        ]
        return jsonify(filtered)
    return jsonify(all_students)

@app.route("/api/students/<student_id>", methods=["GET"])
def get_student(student_id):
    student = sms.get_student(student_id)
    if not student:
        return jsonify({"error": "Student not found"}), 404
    return jsonify(student)

@app.route("/api/students", methods=["POST"])
def add_student():
    data = request.get_json() or {}
    required = ["student_id", "name", "email", "department", "year", "phone_number"]
    for field in required:
        if not data.get(field):
            return jsonify({"error": f"Field '{field}' is required"}), 400

    success, msg = sms.add_student(
        data["student_id"], data["name"], data["email"],
        data["department"], data["year"], data["phone_number"]
    )
    if not success:
        return jsonify({"error": msg}), 400
    return jsonify({"message": msg, "student": sms.get_student(data["student_id"])}), 201

@app.route("/api/students/<student_id>", methods=["PUT"])
def update_student(student_id):
    data = request.get_json() or {}
    success, msg = sms.edit_student(
        student_id,
        name=data.get("name"),
        email=data.get("email"),
        department=data.get("department"),
        year=data.get("year"),
        phone_number=data.get("phone_number")
    )
    if not success:
        return jsonify({"error": msg}), 404
    return jsonify({"message": msg, "student": sms.get_student(student_id)})

@app.route("/api/students/<student_id>", methods=["DELETE"])
def delete_student(student_id):
    success, msg = sms.remove_student(student_id)
    if not success:
        return jsonify({"error": msg}), 404
    return jsonify({"message": msg})

if __name__ == "__main__":
    app.run(debug=True, port=5001)
