# backend.py
from flask import Flask, jsonify, request, send_from_directory
from pathlib import Path

app = Flask(__name__, static_folder="static")

class Member:
    def __init__(self, id: int, name: str, email: str):
        self.id = id
        self.name = name
        self.email = email

members = [
    Member(1, "John Doe", "john@example.com"),
    Member(2, "Jane Doe", "jane@example.com"),
    Member(3, "Rohith", "rohith@example.com"),
Member(4, "Nisha", "nisha@example.com"),
]

def find_member(mid: int):
    return next((m for m in members if m.id == mid), None)

@app.route("/api/members", methods=["GET"])
def get_members():
    return jsonify([{"id": m.id, "name": m.name, "email": m.email} for m in members])

@app.route("/api/members", methods=["POST"])
def create_member():
    data = request.json
    new_id = max(m.id for m in members) + 1 if members else 1
    member = Member(new_id, data["name"], data["email"])
    members.append(member)
    return jsonify({"message": "created", "id": new_id}), 201

@app.route("/api/members/<int:mid>", methods=["PUT"])
def update_member(mid: int):
    member = find_member(mid)
    if not member:
        return jsonify({"error": "not found"}), 404
    data = request.json
    member.name = data.get("name", member.name)
    member.email = data.get("email", member.email)
    return jsonify({"message": "updated"})

@app.route("/api/members/<int:mid>", methods=["DELETE"])
def delete_member(mid: int):
    global members
    members = [m for m in members if m.id != mid]
    return jsonify({"message": "deleted"})

# serve frontend
@app.route("/", methods=["GET"])
def index():
    return send_from_directory(app.static_folder, "index.html")

if __name__ == "__main__":
    # delete members 2 and 3 on startup as the final step
    members = [m for m in members if m.id not in (2, 3)]
    app.run(debug=True)