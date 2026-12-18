class Student:
    def __init__(self, student_id, name, email, department, year, phone_number):
        self.student_id = student_id
        self.name = name
        self.email = email
        self.department = department
        self.year = year
        self.phone_number = phone_number


class StudentManagementSystem:
    def __init__(self):
        self.students: dict[str, Student] = {}

    # Create
    def add_student(self, student_id, name, email, department, year, phone_number):
        if student_id in self.students:
            print("❌ Student ID already exists.")
            return
        self.students[student_id] = Student(
            student_id, name, email, department, year, phone_number
        )
        print("✅ Student added successfully.")

    # Read (view all or search by ID)
    def view_students(self, student_id: str | None = None):
        if student_id:
            student = self.students.get(student_id)
            if not student:
                print("❌ Student not found.")
                return
            self._print_student(student)
        else:
            if not self.students:
                print("📭 No students in the system.")
                return
            for s in self.students.values():
                self._print_student(s)
                print("-" * 30)

    # Update
    def edit_student(
        self,
        student_id,
        name: str | None = None,
        email: str | None = None,
        department: str | None = None,
        year: str | None = None,
        phone_number: str | None = None,
    ):
        student = self.students.get(student_id)
        if not student:
            print("❌ Student not found.")
            return
        if name:
            student.name = name
        if email:
            student.email = email
        if department:
            student.department = department
        if year:
            student.year = year
        if phone_number:
            student.phone_number = phone_number
        print("✅ Student details updated.")

    # Delete
    def remove_student(self, student_id):
        if student_id in self.students:
            del self.students[student_id]
            print("✅ Student record deleted.")
        else:
            print("❌ Student not found.")

    @staticmethod
    def _print_student(s: Student):
        print(f"Student ID   : {s.student_id}")
        print(f"Name         : {s.name}")
        print(f"Email        : {s.email}")
        print(f"Department   : {s.department}")
        print(f"Year         : {s.year}")
        print(f"Phone Number : {s.phone_number}")


def main():
    sms = StudentManagementSystem()

    menu = """
=== Student Management System ===
1. Add Student
2. View All Students
3. Search Student by ID
4. Edit Student
5. Delete Student
6. Exit
Choose an option (1-6): """

    while True:
        choice = input(menu).strip()
        if choice == "1":
            sid = input("Student ID: ").strip()
            name = input("Name: ").strip()
            email = input("Email: ").strip()
            dept = input("Department: ").strip()
            year = input("Year: ").strip()
            phone = input("Phone Number: ").strip()
            sms.add_student(sid, name, email, dept, year, phone)

        elif choice == "2":
            sms.view_students()

        elif choice == "3":
            sid = input("Enter Student ID to search: ").strip()
            sms.view_students(sid)

        elif choice == "4":
            sid = input("Student ID to edit: ").strip()
            print("Leave a field blank to keep current value.")
            name = input("New Name: ").strip() or None
            email = input("New Email: ").strip() or None
            dept = input("New Department: ").strip() or None
            year = input("New Year: ").strip() or None
            phone = input("New Phone Number: ").strip() or None
            sms.edit_student(sid, name, email, dept, year, phone)

        elif choice == "5":
            sid = input("Student ID to delete: ").strip()
            sms.remove_student(sid)

        elif choice == "6":
            print("👋 Exiting. Goodbye!")
            break
        else:
            print("⚠️ Invalid choice. Please select 1-6.")


if __name__ == "__main__":
    main()